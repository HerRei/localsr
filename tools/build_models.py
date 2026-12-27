#!/usr/bin/env python3
"""Write src/data/modelsLibrary.ts (the Models page's library rows and licence table) from the app's catalogue.

The library is one row per model (a model that comes in sizes is one row with a size table); each row opens
into a sheet with the same facts in the same order.

Facts (size, memory, author, licence, hash) come from tools/models/catalog.json, which
tools/models/export_models.py copies from the app's catalogues. What each model is for, what it is not for and
where it runs comes from tools/models/notes.json. The script refuses to run when a catalogue entry has no note
or a note has no entry, so the page cannot silently drop a model.

Usage: python3 tools/build_models.py          rewrite src/data/modelsLibrary.ts
       python3 tools/build_models.py --check  fail if src/data/modelsLibrary.ts is not up to date
"""
import html
import json
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
DATA = SITE / "tools/models"
TARGET = SITE / "src/data/modelsLibrary.ts"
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
    if entry.get("license_name") == "PolyForm-Shield-1.0.0":
        return "Commercial use of your processed photos and videos allowed; competing apps, plugins and hosted services may not use or redistribute the weights."
    if entry.get("license_name") == "FLUX Kommunity License v1.0":
        return "Commercial use of outputs allowed only for qualifying users below US$5 million annual gross revenue (non-commercial weight redistribution; explicit licence acceptance required before download)."
    allowed = entry.get("commercial_use_allowed")
    if allowed is None:
        return "Unresolved. No claim about commercial use is made."
    if not allowed:
        if entry.get("family") == "mage-flow-edit-turbo":
            return "No commercial use (Microsoft states the Mage models are released for research purposes only)."
        return "No commercial use."
    if entry.get("license_name") in ("Apache-2.0", "MIT AND Apache-2.0", "BSD-3-Clause"):
        return "Commercial use allowed; retain copyright and licence notices when redistributing the weights."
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
    cells = "".join(f'<span class="{c}">{v}</span>' for c, v in summary_cells)
    return {"slug": note["slug"], "name": name, "tags": note.get("tags", []), "runs": note.get("runs", ""),
            "summary": f'<span class="mm-name">{esc(name)}{tags(note)}</span>{cells}',
            "sheet": body}


def single(entry, note):
    name = clean_name(entry)
    files = entry.get("files")
    if files and files > 1:
        pinned = f"{files} files, each pinned by size and SHA-256"
    else:
        fname = f'<code>{esc(entry["filename"])}</code> · ' if entry.get("filename") else ""
        pinned = f'{fname}{entry["size_bytes"]:,} bytes<code class="mm-hash">{entry["sha256"]}</code>'
    download = size(entry["size_bytes"]) + (f" in {files} files" if files and files > 1 else "")
    if entry.get("automated_download_allowed") is False:
        download += ", not downloaded by LocalSR"
    licence = f"{licence_link(entry)}<small>{rights(entry)}{' ' + esc(note['licence_note']) if note.get('licence_note') else ''}</small>"
    rows = [("Task", esc(task_of(entry, note))), ("Scale", esc(scale_of(entry, note))), ("Download", download),
            ("Memory", esc(note.get("memory") or memory(entry))), ("Runs on", esc(note.get("runs", ""))),
            ("Author", esc(entry["author"])), ("Source", "" if note.get("no_source") else source_link(entry)), ("Licence", licence),
            ("Pinned file", pinned)]
    cells = [("mm-sum", esc(note["sum"])), ("mm-by", esc(note.get("author_short") or entry["author"])), ("mm-n", esc(scale_short(entry, note))),
             ("mm-n", size(entry["size_bytes"])), ("mm-lic", esc(note.get("licence_label") or entry["license_name"]))]
    return row(note, name, cells, f'<div class="mm-text">{text_block(note)}</div>{ledger(rows)}')


WORDS = {2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight"}


def family(entries, note):
    addons = [e for e in entries if e.get("edit_kind") in ("speed_addon", "task_addon")]
    entries = [e for e in entries if e.get("edit_kind") not in ("speed_addon", "task_addon")]
    first = entries[0]
    labels = note.get("size_labels", {})

    def label(e):
        return labels.get(e["model_id"]) or e.get("quantization") or e["name"]

    def gb(value):
        return f"{value} GB" if value else "–"

    sizes = "".join(
        f'<tr><th scope="row">{esc(label(e))}</th><td class="k-n">{size(e["size_bytes"])}</td>'
        f'<td class="k-n">{gb(e.get("min_unified_memory_gb"))}</td><td class="k-n">{gb(e.get("min_vram_gb"))}</td></tr>' for e in entries)
    table = ('<div class="k-table-wrap mm-sizes"><table class="k-table"><thead><tr><th scope="col">Size</th><th scope="col" class="k-n">Download</th>'
             '<th scope="col" class="k-n">Mac memory</th><th scope="col" class="k-n">Graphics card</th></tr></thead><tbody>' + sizes + "</tbody></table></div>")
    extra = f'<p>{esc(note["runs_extra"])}</p>' if note.get("runs_extra") else ""
    low, high = min(e["size_bytes"] for e in entries), max(e["size_bytes"] for e in entries)
    download = size(low) if low == high else f"{low / 1e9:.2f}–{high / 1e9:.2f} GB"
    licence = f"{licence_link(first)}<small>{rights(first)}{' ' + esc(note['licence_note']) if note.get('licence_note') else ''}</small>"
    files = first.get("files")
    rows = [("Task", esc(note.get("task", "Edit with a prompt"))), ("Scale", esc(note["scale"])),
            ("Download", f'{download}, {files} files per size' if files else download)]
    if note.get("steps"):
        rows.append(("Steps", esc(note["steps"])))
    elif first.get("default_steps"):
        rows.append(("Steps", f'{first["default_steps"]} per edit'))
    for add in addons:
        alabel = note.get("task_addon_label", "Expand add-on") if add.get("edit_kind") == "task_addon" else note.get("addon_label", "Add-on")
        atext = note.get("task_addon_text") or add.get("description") or add["name"] if add.get("edit_kind") == "task_addon" else note["addon_text"]
        rows.append((esc(alabel), f'{esc(atext)}, {size(add["size_bytes"])}, {esc(add["license_name"])}'))
    if note.get("runs"):
        rows.append(("Runs on", esc(note["runs"])))
    rows += [("Author", esc(note.get("author") or first["author"])), ("Source", source_link(first)), ("Licence", licence),
             ("Pinned file", f'{files} files per size, each pinned by size and SHA-256' if files else "")]
    cells = [("mm-sum", esc(note["sum"])), ("mm-by", esc(note.get("author_short") or note.get("author") or first["author"])),
             ("mm-n", esc(note.get("scale_short") or note["scale"].replace("Same size", "1×"))), ("mm-n", download),
             ("mm-lic", esc(note.get("licence_label") or first["license_name"]))]
    text = text_block(note, extra).replace("{n_sizes}", WORDS.get(len(entries), str(len(entries))))
    return row(note, note["name"], cells, f'<div class="mm-text">{text}{table}</div>{ledger(rows)}')


def licences(catalog, notes):
    """One row per licence and credit rule, with every model under it."""
    shipped = [m for m in catalog["models"] if m.get("availability") != "coming_soon"]
    by_id = {m["model_id"]: m for m in shipped}
    single_ids = {n["id"] for g in notes["groups"] for n in g["models"] if "id" in n}
    by_family = {}
    for m in reversed(shipped):
        if m.get("edit_kind") not in ("speed_addon", "task_addon") and m["model_id"] not in single_ids:
            by_family.setdefault(m.get("family"), m)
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
        comm = (
            "No claim is made"
            if unresolved
            else "Allowed for your outputs (not in competing apps or services)"
            if licence == "PolyForm-Shield-1.0.0"
            else "Below US$5M annual revenue only (licence acceptance required)"
            if licence == "FLUX Kommunity License v1.0"
            else "Allowed"
            if allowed
            else "Not allowed (Microsoft research-only notice)"
            if licence == "MIT" and any("mage-flow" in n for n in value["names"])
            else "Not allowed"
        )
        credit_label = (
            "–"
            if unresolved
            else "Notices on weight redistribution (not on outputs)"
            if licence in ("Apache-2.0", "MIT AND Apache-2.0", "BSD-3-Clause", "PolyForm-Shield-1.0.0") and credit
            else "Required"
            if credit
            else "Not required"
        )
        out.append(
            f'<tr><th scope="row">{esc(licence)}</th><td data-label="Models">{", ".join(value["names"])}</td>'
            f'<td data-label="Commercial use">{comm}</td>'
            f'<td data-label="Credit to the author">{credit_label}</td></tr>')
    return "\n          ".join(out)


def plain(markup):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", markup))).strip().lower()


def build():
    catalog = json.loads((DATA / "catalog.json").read_text())
    notes = json.loads((DATA / "notes.json").read_text())
    shipped = [m for m in catalog["models"] if m.get("availability") != "coming_soon"]
    by_id = {m["model_id"]: m for m in shipped}
    single_ids = {n["id"] for g in notes["groups"] for n in g["models"] if "id" in n}
    by_family = {}
    for m in shipped:
        if m.get("family") and m["model_id"] not in single_ids:
            by_family.setdefault(m["family"], []).append(m)
    used, groups = set(), []
    for group in notes["groups"]:
        rows = []
        for note in group["models"]:
            if "family" in note:
                entries = by_family[note["family"]]
                used.update(e["model_id"] for e in entries)
                built = family(entries, note)
            else:
                used.add(note["id"])
                built = single(by_id[note["id"]], note)
            sheet = built["sheet"]
            tags_ = built["tags"]
            rows.append({"id": f'm-{built["slug"]}', "group": group["id"], "held": bool(note.get("held")),
                         "ane": bool(re.search(r"Mac: (can run on the )?Neural Engine", built["runs"])),
                         "preset": any(t in ("Quick", "Best") for t in tags_), "labs": any(t in ("Labs", "Experimental") for t in tags_),
                         "search": plain(built["summary"] + " " + sheet), "summaryHtml": built["summary"], "sheetHtml": sheet})
        groups.append({"id": group["id"], "title": group["title"], "desc": group["sub"], "held": bool(group.get("held")), "rows": rows})
    missing = sorted(set(by_id) - used - set(notes.get("not_listed", [])))
    if missing:
        sys.exit("tools/models/notes.json has no note for: " + ", ".join(missing))
    unknown = sorted(set(notes.get("not_listed", [])) - set(by_id))
    if unknown:
        sys.exit("tools/models/notes.json not_listed names entries the catalogue lacks: " + ", ".join(unknown))
    return groups, licences(catalog, notes), len(used)


HEADER = """export interface ModelRowData {
  id: string;
  group: string;
  held: boolean;
  ane: boolean;
  preset: boolean;
  labs: boolean;
  search: string;
  summaryHtml: string;
  sheetHtml: string;
}

export interface ModelGroupData {
  id: string;
  title: string;
  desc: string;
  held: boolean;
  rows: ModelRowData[];
}

"""


def main():
    groups, licence_rows, count = build()
    new = (HEADER + "export const MODEL_GROUPS: ModelGroupData[] = " + json.dumps(groups, ensure_ascii=False, indent=2) + ";\n\n"
           + "export const LICENCE_ROWS_HTML: string = " + json.dumps(licence_rows, ensure_ascii=False) + ";\n")
    public_models = SITE / "public/models"
    if "--check" in sys.argv[1:]:
        if not TARGET.exists() or TARGET.read_text() != new:
            sys.exit("src/data/modelsLibrary.ts is not up to date: run python3 tools/build_models.py")
        for name in ("catalog.json", "notes.json"):
            src_txt = (DATA / name).read_text()
            pub_path = public_models / name
            if not pub_path.exists() or pub_path.read_text() != src_txt:
                sys.exit(f"public/models/{name} is not up to date: run python3 tools/build_models.py")
        print(f"Model library, public JSON, and licence table match the catalogue ({count} catalogue entries)")
        return
    TARGET.write_text(new)
    public_models.mkdir(parents=True, exist_ok=True)
    for name in ("catalog.json", "notes.json"):
        (public_models / name).write_text((DATA / name).read_text())
    print(f"Model library, public JSON, and licence table written: {count} catalogue entries")


if __name__ == "__main__":
    main()
