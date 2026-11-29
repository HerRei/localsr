#!/usr/bin/env python3
"""Write the model library and the licence table of models/index.html from the app's catalogue.

The library is one row per model; each row opens into a sheet with the same facts in the same order.

Facts (size, memory, author, licence, hash) come from models/catalog.json, which tools/export_models.py copies
from the app's catalogues. What each model is for, what it is not for and where it runs comes from
models/notes.json. The script refuses to run when a catalogue entry has no note or a note has no entry,
so the page cannot silently drop a model.

Usage: python3 localsr/tools/build_models.py          rewrite the blocks between the models:library and models:licences markers
       python3 localsr/tools/build_models.py --check  fail if the page is not up to date
"""
import html
import json
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
PAGE = SITE / "models/index.html"
BLOCKS = ("library", "licences")
HELD = 'data-state="held" data-hold="In 0.7.0, not released yet" hidden'
TASKS = {("upscale", ""): "Upscale", ("restore", "noise"): "Noise fix", ("restore", "blur"): "Blur fix",
         ("deblock", "jpeg"): "JPEG artifacts fix", ("restore", "colour"): "Colour fix", ("background", ""): "Remove background",
         ("face_restore", ""): "Face pass"}
KIND_TASK = {"video": "Video", "interpolation": "Frame interpolation", "audio": "Clean up audio", "edit": "Edit with a prompt"}
TAGS = {"Quick": ("Quick", "k-tag k-tag-solid"), "Best": ("Best", "k-tag k-tag-solid"), "Labs": ("Labs", "k-tag"),
        "Experimental": ("Experimental", "k-tag")}


def esc(text):
    return html.escape(str(text), quote=True)


def size(nbytes):
    if nbytes >= 1e9:
        return f"{nbytes / 1e9:.2f} GB"
    return f"{nbytes / 1e6:.1f} MB"


def memory(entry):
    """Working memory as the catalogue states it."""
    vram = entry.get("vram_estimate_mb")
    if vram:
        return f"About {vram / 1000:g} GB"
    unified, card = entry.get("min_unified_memory_gb"), entry.get("min_vram_gb")
    if unified and card:
        return f"{unified} GB unified memory, or a {card} GB graphics card"
    return "–"


def rights(entry):
    allowed = entry.get("commercial_use_allowed")
    if allowed is None:
        return "Unresolved. No claim about commercial use is made."
    if not allowed:
        return "No commercial use."
    return "Commercial use allowed, with credit to the author." if entry.get("attribution_required") else "Commercial use allowed."


def clean_name(entry):
    return re.sub(r"\s+[—-]\s+Labs$", "", entry.get("display_name") or entry["name"])


def task_of(entry, note):
    if note.get("task"):
        return note["task"]
    if entry["kind"] != "image":
        return KIND_TASK[entry["kind"]]
    fix = (entry.get("fixes") or [""])[0]
    return TASKS[(entry["stage"], fix)]


def scale_of(entry, note):
    if note.get("scale"):
        return note["scale"]
    scale = entry.get("native_scale")
    return "Same size" if scale == 1 else f"{scale}×"


def scale_short(entry, note):
    return scale_of(entry, note).replace("Same size", "1×")


def tags(note):
    return "".join(f' <span class="{TAGS[t][1]}">{TAGS[t][0]}</span>' for t in note.get("tags", []))


def ledger(rows):
    return '<dl class="k-ledger">' + "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in rows if v and v != "–") + "</dl>"


def source_link(entry):
    url = entry.get("source_url")
    return f'<a href="{esc(url)}">{esc(re.sub(r"^https?://(www[.])?", "", url).rstrip("/"))}</a>' if url else ""


def licence_link(entry):
    return f'<a href="{esc(entry["license_url"])}">{esc(entry["license_name"])}</a>' if entry.get("license_url") else esc(entry["license_name"])


def text_block(note, extra=""):
    out = f'<p><strong>For.</strong> {esc(note["for"])}</p>'
    if note.get("not"):
        out += f'<p><strong>Not for.</strong> {esc(note["not"])}</p>'
    if note.get("speed"):
        out += f'<p><strong>Speed.</strong> {esc(note["speed"])}</p>'
    out += extra
    if note.get("more"):
        out += f'<p><a class="k-link" href="{esc(note["more"][0])}">{esc(note["more"][1])}</a></p>'
    return out


def row(note, name, summary_cells, body):
    held = f' data-feature="model-{note["slug"]}" {HELD}' if note.get("held") else ""
    cells = "".join(f'<span class="{c}">{v}</span>' for c, v in summary_cells)
    return (f'      <details class="mm-row" id="m-{note["slug"]}"{held}>\n'
            f'        <summary><span class="mm-name">{esc(name)}{tags(note)}</span>{cells}</summary>\n'
            f'        <div class="mm-sheet">{body}</div>\n'
            f"      </details>\n")


def single(entry, note):
    name = clean_name(entry)
    files = entry.get("files")
    if files and files > 1:
        pinned = f"{files} files, each pinned by size and SHA-256"
    else:
        pinned = f'{entry["size_bytes"]:,} bytes<code class="mm-hash">{entry["sha256"]}</code>'
    download = size(entry["size_bytes"]) + (f" in {files} files" if files and files > 1 else "")
    if entry.get("automated_download_allowed") is False:
        download += ", not downloaded by LocalSR"
    licence = f"{licence_link(entry)}<small>{rights(entry)}</small>"
    rows = [("Task", esc(task_of(entry, note))), ("Scale", esc(scale_of(entry, note))), ("Download", download),
            ("Memory", esc(note.get("memory") or memory(entry))), ("Runs on", esc(note.get("runs", ""))),
            ("Author", esc(entry["author"])), ("Source", "" if note.get("no_source") else source_link(entry)), ("Licence", licence),
            ("Pinned file", pinned)]
    cells = [("mm-sum", esc(note["sum"])), ("mm-by", esc(entry["author"])), ("mm-n", esc(scale_short(entry, note))),
             ("mm-n", size(entry["size_bytes"])), ("mm-lic", esc(note.get("licence_label") or entry["license_name"]))]
    return row(note, name, cells, f'<div class="mm-text">{text_block(note)}</div>{ledger(rows)}')


def family(entries, note):
    first = entries[0]
    sizes = "".join(
        f'<tr><th scope="row">{esc(e.get("quantization") or e["name"])}</th><td class="k-n">{size(e["size_bytes"])}</td>'
        f'<td class="k-n">{e["min_unified_memory_gb"]} GB</td><td class="k-n">{e["min_vram_gb"]} GB</td></tr>' for e in entries)
    table = ('<div class="k-table-wrap mm-sizes"><table class="k-table"><thead><tr><th scope="col">Size</th><th scope="col" class="k-n">Download</th>'
             '<th scope="col" class="k-n">Mac memory</th><th scope="col" class="k-n">Graphics card</th></tr></thead><tbody>' + sizes + "</tbody></table></div>")
    extra = f'<p>{esc(note["runs_extra"])}</p>' if note.get("runs_extra") else ""
    low, high = min(e["size_bytes"] for e in entries), max(e["size_bytes"] for e in entries)
    download = size(low) if low == high else f"{low / 1e9:.2f}–{high / 1e9:.2f} GB"
    licence = f"{licence_link(first)}<small>{rights(first)}{' ' + esc(note['licence_note']) if note.get('licence_note') else ''}</small>"
    rows = [("Task", "Edit with a prompt"), ("Scale", esc(note["scale"])), ("Download", f'{download}, {first["files"]} files per size'),
            ("Steps", f'{first["default_steps"]} per edit'), ("Author", esc(first["author"])), ("Source", source_link(first)), ("Licence", licence),
            ("Pinned file", f'{first["files"]} files per size, each pinned by size and SHA-256')]
    cells = [("mm-sum", esc(note["sum"])), ("mm-by", esc(first["author"])), ("mm-n", esc(note["scale"].replace("Same size", "1×"))),
             ("mm-n", download), ("mm-lic", esc(first["license_name"]))]
    return row(note, note["name"], cells, f'<div class="mm-text">{text_block(note, extra)}{table}</div>{ledger(rows)}')


def licences(catalog, notes):
    """One row per licence and credit rule, with every released model under it."""
    by_id = {m["model_id"]: m for m in catalog["models"]}
    by_family = {m["family"]: m for m in reversed(catalog["models"]) if m["kind"] == "edit"}
    rows = {}
    for group in notes["groups"]:
        if group.get("held"):
            continue
        for note in group["models"]:
            entry = by_family[note["family"]] if "family" in note else by_id[note["id"]]
            name = note["name"] if "family" in note else clean_name(entry)
            key = (note.get("licence_label") or entry["license_name"], entry.get("commercial_use_allowed"), bool(entry.get("attribution_required")))
            rows.setdefault(key, {"url": entry.get("license_url"), "names": []})["names"].append(f'<a href="#m-{note["slug"]}">{esc(name)}</a>')
    out = []
    for (licence, allowed, credit), value in rows.items():
        unresolved = allowed is None
        out.append(
            f'          <tr><th scope="row">{esc(licence)}</th><td data-label="Models">{", ".join(value["names"])}</td>'
            f'<td data-label="Commercial use">{"No claim is made" if unresolved else "Allowed" if allowed else "Not allowed"}</td>'
            f'<td data-label="Credit to the author">{"–" if unresolved else "Required" if credit else "Not required"}</td></tr>\n')
    return "".join(out)


def build():
    catalog = json.loads((SITE / "models/catalog.json").read_text())
    notes = json.loads((SITE / "models/notes.json").read_text())
    by_id = {m["model_id"]: m for m in catalog["models"]}
    by_family = {}
    for m in catalog["models"]:
        if m["kind"] == "edit":
            by_family.setdefault(m["family"], []).append(m)
    used, out = set(), []
    for group in notes["groups"]:
        held = f' data-feature="models-{group["id"]}" {HELD}' if group.get("held") else ""
        out.append(f'    <div class="mm-group" id="{group["id"]}"{held}>\n'
                   f'      <div class="mm-group-head"><h3 class="k-h3">{esc(group["title"])}</h3><p>{esc(group["sub"])}</p></div>\n'
                   '      <div class="mm-cols" aria-hidden="true"><span>Model</span><span>For</span><span>Author</span><span class="mm-n">Scale</span><span class="mm-n">Download</span><span>Licence</span></div>\n')
        for note in group["models"]:
            if "family" in note:
                entries = by_family[note["family"]]
                used.update(e["model_id"] for e in entries)
                out.append(family(entries, note))
            else:
                used.add(note["id"])
                out.append(single(by_id[note["id"]], note))
        out.append("    </div>\n")
    missing = sorted(set(by_id) - used)
    if missing:
        sys.exit("models/notes.json has no note for: " + ", ".join(missing))
    return {"library": "".join(out), "licences": licences(catalog, notes)}, len(used)


def main():
    blocks, count = build()
    text = new = PAGE.read_text()
    for name in BLOCKS:
        start, end = f"<!-- models:{name}:start -->", f"<!-- models:{name}:end -->"
        if start not in new or end not in new:
            sys.exit(f"models/index.html lacks the models:{name} markers")
        indent = re.search(r"([ \t]*)" + re.escape(end), new).group(1)
        new = re.sub(re.escape(start) + r".*?" + re.escape(end), lambda _m: start + "\n" + blocks[name] + indent + end, new, count=1, flags=re.S)
    if "--check" in sys.argv[1:]:
        if new != text:
            sys.exit("models/index.html is not up to date: run python3 localsr/tools/build_models.py")
        print(f"Model library and licence table match the catalogue ({count} entries)")
        return
    PAGE.write_text(new)
    print(f"Model library and licence table written: {count} catalogue entries")


if __name__ == "__main__":
    main()
