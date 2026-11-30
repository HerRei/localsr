"""Install a showcase build into localsr/showcase/ and write the page around it.

usage: finish_page.py <vite dist-showcase dir> <site localsr/showcase dir>

The built bundle goes to assets/. index.html is written from the template below and the manifest in
<site>/media/manifest.json (title, description, the detail pair, the count in "Recorded runs").
The header, footer and head links between `chrome:` markers are filled by localsr/tools/apply_chrome.py,
which this script runs last. front.js (the phone first screen, the lazy load and the fallback) is
written by hand and kept in the site folder; media/ is not touched.
"""

import json
import re
import shutil
import subprocess
import sys
from html import escape
from pathlib import Path

dist, site = Path(sys.argv[1]), Path(sys.argv[2])
site.mkdir(parents=True, exist_ok=True)
shutil.rmtree(site / "assets", ignore_errors=True)
shutil.copytree(dist / "assets", site / "assets")

manifest = json.loads((site / "media" / "manifest.json").read_text())
js = next((site / "assets").glob("showcase-*.js")).name
css = next((site / "assets").glob("showcase-*.css")).name
runs = {r["id"]: r for r in manifest["runs"]}
has_edit = any(r["match"]["task"] == "edit" for r in manifest["runs"])
ref = runs.get("L-Q4") or manifest["runs"][0]
inputs = {i["id"]: i for i in manifest["inputs"]}
ref_label = next((s["label"] for s in reversed(ref["caption"]["stages"]) if s["kind"] == "upscale"), "")
quality = ref["caption"].get("quality") or ""
scale = ref["match"].get("output_scale", 4)
ref_text = " · ".join(x for x in (quality, ref_label, f"{scale}×") if x)
input_name = inputs[ref["input"]]["name"]
sentence = ("A showcase of the desktop app with recorded results: everything here was run by LocalSR on a Mac "
            "beforehand; nothing is processed in your browser.")
if has_edit:
    middle = "three upscalers on one night photo, a noise fix on an ISO 6400 photo and one prompt edit"
else:
    middle = "three upscalers on one night photo and a noise fix on an ISO 6400 photo"
description = f"A showcase of the LocalSR desktop app with recorded results: {middle}. Nothing is processed in your browser."

PAGE = """<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" content="#141414" />
    <title>Showcase: LocalSR in your browser · LocalSR</title>
    <meta name="description" content="@@DESCRIPTION@@" />
    <link rel="canonical" href="https://localsr.com/showcase/" />
    <link rel="icon" type="image/png" href="../assets/favicon.png" />
    <link rel="stylesheet" href="../styles.css" />
    <script src="../count.js" defer></script>
  <!-- chrome:head:start -->
<!-- chrome:head:end -->
<link rel="stylesheet" href="../pages-help.css">
</head>
  <body class="pp-showcase">
    <a class="skip-link" href="#main">Skip to content</a>
    <!-- chrome:header:start -->
<!-- chrome:header:end -->
    <main id="main" class="pp-showcase-main">
      <h1 class="sr-only">LocalSR Showcase</h1>
      <div class="sc-line">
        <p class="sc-sentence">@@SENTENCE@@</p>
        <div class="sc-controls">
          <button type="button" class="sc-btn" id="sc-runs-btn" aria-expanded="false" aria-controls="sc-runs" data-count="showcase-runs" hidden>Recorded runs · <span data-runs-count>@@COUNT@@</span></button>
          <button type="button" class="sc-help" id="sc-about-btn" aria-label="About the showcase" aria-expanded="false" aria-controls="sc-about" data-count="showcase-about" hidden>?</button>
        </div>
      </div>
      <div id="app" data-bundle="./assets/@@JS@@" data-style="./assets/@@CSS@@">
        <div class="sc-front" id="sc-front">
          <figure class="sc-pair">
            <div class="sc-slider" style="--split:36%">
              <img class="sc-before" src="media/detail-input.webp" width="800" height="448" alt="Detail of the input, enlarged four times" />
              <img class="sc-after" src="media/detail-output.webp" width="800" height="448" alt="The same detail after @@REF_LABEL@@ at @@SCALE@@×" />
              <input class="sc-range" type="range" min="0" max="100" value="36" aria-label="Move the divider between the input and the result" />
              <span class="sc-line-handle" aria-hidden="true"></span>
            </div>
            <figcaption>Detail of @@INPUT@@: as it was, and after @@REF_TEXT@@.</figcaption>
          </figure>
          <p class="sc-loading" role="status">Loading LocalSR…</p>
          <p class="sc-fallback" hidden>The showcase needs JavaScript and a current browser. The pictures above are one of its recorded runs. <a href="../download/" data-count="showcase-front-download">Download LocalSR</a></p>
          <div class="sc-front-actions">
            <button type="button" class="sc-open" id="sc-open" data-count="showcase-open-window">Open the desktop window</button>
            <a class="sc-get" href="../download/" data-count="showcase-front-download">Get LocalSR</a>
          </div>
          <noscript><p class="sc-nojs">The showcase needs JavaScript and a current browser. The pictures above are one of its recorded runs. <a href="../download/" data-count="showcase-front-download">Download LocalSR</a></p></noscript>
        </div>
      </div>
      <div id="sc-runs" class="sc-box" popover="auto" role="dialog" aria-labelledby="sc-runs-title" hidden>
        <div class="sc-box-head"><h2 id="sc-runs-title" tabindex="-1">Recorded runs</h2><button type="button" class="sc-x" data-close aria-label="Close">Close</button></div>
        <ul class="sc-list" id="sc-runs-list"></ul>
        <p class="sc-fine">Or set the controls yourself. The button plays whenever the setup matches a recorded run.</p>
      </div>
      <div id="sc-about" class="sc-box" popover="auto" role="dialog" aria-labelledby="sc-about-title" hidden>
        <div class="sc-box-head"><h2 id="sc-about-title" tabindex="-1">About the showcase</h2><button type="button" class="sc-x" data-close aria-label="Close">Close</button></div>
        <p>This is the interface of LocalSR <span data-version>@@VERSION@@</span>, running in your browser without its engine.</p>
        <p>Each run was made by LocalSR on a <span data-mac>MacBook Pro (M1 Pro, 16 GB)</span> and is played back at the speed it had there. Runs longer than 20 seconds are played back faster, and the status line gives the real time.</p>
        <p>Your own photos and videos, model downloads and every setup that is not under Recorded runs need the desktop app.</p>
        <p data-release hidden></p>
        <p class="sc-actions"><a href="../about-the-image/#showcase">About the examples</a> <a href="../download/" data-count="showcase-note-download">Download LocalSR</a></p>
      </div>
      <div id="sc-note" class="sc-box sc-note" popover="auto" role="dialog" aria-label="Showcase note" tabindex="-1" hidden>
        <p id="sc-note-text"></p>
        <div class="sc-actions" id="sc-note-actions"><a href="../download/" data-count="showcase-note-download">Download LocalSR</a><button type="button" class="sc-x" data-close>Close</button></div>
      </div>
      <div class="sr-only" id="sc-live" aria-live="polite"></div>
    </main>
    <script src="../site.js" defer></script>
    <script src="./front.js"></script>
    <!-- chrome:footer:start -->
<!-- chrome:footer:end -->
</body>
</html>
"""

html = (PAGE.replace("@@DESCRIPTION@@", escape(description, quote=True)).replace("@@SENTENCE@@", escape(sentence))
        .replace("@@COUNT@@", str(len(manifest["runs"]))).replace("@@JS@@", js).replace("@@CSS@@", css)
        .replace("@@REF_LABEL@@", escape(ref_label)).replace("@@SCALE@@", str(scale))
        .replace("@@REF_TEXT@@", escape(ref_text)).replace("@@INPUT@@", escape(input_name))
        .replace("@@VERSION@@", escape(manifest["app_version"].lstrip("v"))))
assert "@@" not in html
(site / "index.html").write_text(html, encoding="utf-8")
print("installed", site, f"({js}, {css})")
chrome = Path(__file__).resolve().parents[2] / "localsr" / "tools" / "apply_chrome.py"
subprocess.run([sys.executable, str(chrome)], check=True)
