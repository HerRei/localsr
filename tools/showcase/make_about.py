"""Write the "Showcase" section of localsr/about-the-image/index.html from the manifest and provenance.json.

usage: make_about.py     (reads localsr/showcase/media/manifest.json and provenance.json; idempotent)
The section sits between <!-- showcase:start --> and <!-- showcase:end --> before "Reading the results".
"""
import json
import re
from html import escape
from pathlib import Path

site = Path(__file__).resolve().parents[2] / "localsr"
media = site / "showcase" / "media"
manifest = json.loads((media / "manifest.json").read_text())
prov = json.loads((media / "provenance.json").read_text()) if (media / "provenance.json").exists() else {}
runs = {r["id"]: r for r in prov.get("runs", [])}


def seconds(run):
    return f"{run['seconds']:.1f} s"


def caption(run):
    stages = run["caption"]["stages"]
    fixes = [f"{s.get('fix', '').capitalize()}: {s['label']}" for s in stages[:-1]]
    quality = {"Quick": "Quick", "Best": "Best"}.get(run["caption"].get("quality", ""), "Your pick")
    if run["match"]["task"] == "edit":
        return f"Edit · {stages[-1]['label']} · {run['output']['width']} × {run['output']['height']}"
    return f"{quality} · {' → '.join(fixes + [stages[-1]['label']]) if fixes else stages[-1]['label']} · {run['match']['output_scale']}×"


rows = []
for run in manifest["runs"]:
    photo = next(i["name"] for i in manifest["inputs"] if i["id"] == run["input"])
    rows.append(f"<tr><th scope=\"row\">{escape(caption(run))}</th><td data-label=\"Photo\">{escape(photo)}</td>"
                f"<td data-label=\"Output\">{run['output']['width']} × {run['output']['height']}</td><td data-label=\"Took\">{seconds(run)}</td></tr>")
edit = next((r for r in manifest["runs"] if r["match"]["task"] == "edit"), None)
edit_text = (f"<p><strong>The edit.</strong> One prompt, fixed: “{escape(edit['match']['prompt'])}” It ran on landskron.png at the size the app offers a 16&nbsp;GB Mac "
             f"({edit['output']['width']} × {edit['output']['height']}).</p>") if edit else "<p>A prompt edit is not recorded yet.</p>"
version = manifest["app_version"].lstrip("v")
checks = " ".join(escape(c) for c in prov.get("checks_general", []))
section = f"""<!-- showcase:start -->
      <section id="showcase" class="pd-section">
        <h2>The Showcase page</h2>
        <p>The <a href="../showcase/">Showcase</a> plays recorded runs of the desktop app, version {escape(version)}, made on {escape(manifest['recorded_on'])}. Nothing is processed in your browser. Every run used the app's defaults for a fresh install; only the photo, Quick or Best, the size and the fix differ.</p>
        <p><strong>The photos.</strong> <span class="pd-mono">landskron.png</span> is Landskron castle under a starry sky, a 800 × 450 copy of a crop of Hermes Reisner's own photograph, saved without compression (the same file as before). <span class="pd-mono">ceiling.png</span> is the painted ceiling of <a href="#ceiling">the ceiling example</a>: a 752 × 564 crop at 1:1 of a photo taken at ISO 6400, noisy enough to show what the Noise fix does.</p>
        <table class="pp-table k-tstack"><thead><tr><th scope="col">Run</th><th scope="col">Photo</th><th scope="col">Output</th><th scope="col">Took</th></tr></thead><tbody>{''.join(rows)}</tbody></table>
        {edit_text}
        <p><strong>What was changed in the recordings.</strong> Each run is the worker's own event stream. Log lines were dropped, the output path was replaced by a neutral folder name, and engine messages that read as work on your computer (reading a model, preparing the Neural Engine, time limits) were left out. Nothing was added: no tile pixels, no pauses. A run longer than 20 seconds plays faster and the status line gives the real time. Results are WebP at quality 90 copies of the PNG files, without sharpening or colour change. The times are wall times on a Mac that was busy with other work, so they are slower than an idle machine would be.</p>
        <p><strong>Checks.</strong> {checks or 'Each result was compared with its input at 1:1.'}</p>
        <p><a href="../showcase/media/provenance.json">The full record</a> lists model files, checksums, request fields and the checks of each run.</p>
      </section>
<!-- showcase:end -->
"""
page = site / "about-the-image" / "index.html"
text = page.read_text()
marked = re.compile(r"<!-- showcase:start -->.*?<!-- showcase:end -->\n", re.S)
if marked.search(text):
    text = marked.sub(lambda _m: section, text, count=1)
else:
    anchor = '      <section id="reading" class="pd-section">'
    assert anchor in text
    text = text.replace(anchor, section + "\n" + anchor, 1)
toc = '          <a href="#showcase">Showcase page</a>\n'
if toc not in text:
    text = text.replace('          <a href="#reading">Reading the results</a>', toc + '          <a href="#reading">Reading the results</a>', 1)
page.write_text(text)
print("about-the-image: showcase section written")
