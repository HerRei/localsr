#!/usr/bin/env python3
"""Make the smaller copies of large pictures that srcset offers to small screens and low-density displays.

For every picture in SPEC this writes WebP copies at the listed widths into an `r/` folder next to the
original (the cat input is the one exception: a lossless WebP of the same pixels), records each copy in the
provenance file of its folder, and adds `srcset` and `sizes` to the matching <img> tags. The original stays
the largest candidate and the `src` fallback, so browsers that can do without a smaller copy still get
exactly what they got before. Safe to run again: existing copies are kept and tags that already carry a
srcset are left alone. Use `--check` to see whether anything would change (for the release-day checks).

Needs ImageMagick (`magick`) and `cwebp`. Quality 85 matches the originals' file size per pixel.
Every `sizes` value was derived from the page's CSS and checked against the rendered width of each picture
at ten viewport widths (see the commit message); change it when the layout rules in pro.css change.
"""
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
QUALITY = "85"

# Tiles of the wall on the home page: width = aspect * clamp(240px, 26vw, 380px) above 600px, aspect * 216px below.
def tile(aspect):
    return f"(max-width: 600px) {round(216 * aspect)}px, calc({aspect:g} * clamp(240px, 26vw, 380px))"

WIDE = "(max-width: 860px) 100vw, (max-width: 1100px) 525px, (max-width: 1300px) 660px, 740px"   # home: the deer and the window
LAND = [600, 900, 1200]      # 1440 × 960 results
PORT = [360, 540, 720]       # 960 × 1280 results
HOME = "index.html"

SPEC = []
for name in ("waterfall", "cliffs", "malaga", "ridge", "oeschinensee", "bridge", "jungfrau"):
    SPEC.append(("assets/pro/wall-%s.webp" % name, LAND, [(HOME, tile(1.5))]))
for name in ("sagrada", "palau", "danxia", "balloon", "pavilion", "lanterns", "parliament", "pillars", "bonsai-cat", "chamois", "pagoda", "dome", "eiffel"):
    SPEC.append(("assets/pro/wall-%s.webp" % name, PORT, [(HOME, tile(0.75))]))
SPEC += [
    ("assets/pro/wall-deer.webp", [640, 960, 1520], [(HOME, WIDE)]),
    ("assets/pro/wall-deer-input.webp", [640, 960], [(HOME, WIDE)]),
    ("assets/pro/app-070-dark.webp", [720, 960, 1440, 1620], [(HOME, WIDE)]),
    ("assets/pro/app-070-dark-0.webp", [720, 960, 1440, 1620], [(HOME, WIDE)]),
    ("assets/pro/app-070-dark-1.webp", [720, 960, 1440, 1620], [(HOME, WIDE)]),
    ("compare/assets/longhair/localsr-best.webp", [512, 768], [(HOME, tile(4 / 3))]),
    ("assets/pro/noise-ceiling.webp", [738], [(HOME, tile(984 / 564))]),
    ("assets/pro/noise-ceiling-input.webp", [738], [(HOME, tile(984 / 564))]),
    ("assets/pro/night-batllo.webp", [360, 540, 720], [(HOME, tile(0.75))]),
    # on the download page the picture is wider than a phone's viewport, so only low-density desktops gain there
    ("assets/pro/wall-turbines.webp", LAND, [(HOME, tile(1.5)), ("download/index.html", "(max-width: 768px) 738px, 84vw")]),
    ("assets/models/bridge-strip.webp", [720, 1024, 1600], [("models/index.html", "100vw")]),
    ("assets/models/bridge-photo-s.webp", [720, 1024, 1600], [("models/index.html", "100vw")]),
    ("assets/models/bridge-photo-m.webp", [720, 1024, 1600], [("models/index.html", "100vw")]),
    ("assets/models/bridge-copy.webp", [720, 1024, 1600], [("models/index.html", "100vw")]),
    ("assets/models/bridge-hat-s.webp", [720, 1024, 1600], [("models/index.html", "100vw")]),
    ("assets/models/bridge-best.webp", [720, 1024, 1600], [("models/index.html", "100vw")]),
    ("assets/models/river-photo-s.webp", [720, 1024, 1440], [("models/index.html", "(max-width: 860px) 100vw, (max-width: 1100px) 560px, (max-width: 1300px) 700px, 710px")]),
    ("assets/phone/sign.webp", [480, 640, 810], [("phone/index.html", "(max-width: 860px) 345px, 405px")]),
    ("assets/phone/menu.webp", [480, 640, 810], [("phone/index.html", "(max-width: 860px) 345px, 405px")]),
    ("assets/phone/02_compare.webp", [330, 500], [(HOME, "132px"), ("phone/index.html", "(max-width: 860px) 212px, 250px")]),
    ("assets/phone/01_zoom.webp", [330, 500], [(HOME, "52vw")]),
    ("assets/phone/03_batch.webp", [330], [(HOME, "42vw")]),
]
# The cat's input is a 256 × 192 PNG of 103 KB; the same pixels as lossless WebP are 65 KB.
LOSSLESS = ("assets/examples/cat-input.png", "assets/pro/cat-input.webp", [(HOME, None)])

# Where the provenance of a folder lives, and the entry a copy inherits from.
CATS = {"photo": "Ingo W. Dühring, Unsplash License", "task": "Upscale ×4, Best", "model": "RealPLKSR ×4 NomosWebPhoto (Philip Hofmann, CC BY 4.0)",
        "run": "PyTorch fp32 through spandrel as in the app, AMD Radeon RX 9060 XT under Linux; median 0.1 s for 256 × 192 → 1024 × 768 with the model loaded (models/which)"}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(*cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def size(path):
    out = subprocess.run(["magick", "identify", "-format", "%w %h", str(path) + "[0]"], check=True, capture_output=True, text=True).stdout.split()
    return int(out[0]), int(out[1])


def make(original, width, target):
    with tempfile.TemporaryDirectory() as tmp:
        png = Path(tmp) / "x.png"
        run("magick", str(original), "-filter", "Lanczos", "-resize", f"{width}x", str(png))
        run("cwebp", "-quiet", "-q", QUALITY, "-m", "6", str(png), "-o", str(target))


def provenance_file(original):
    parts = original.relative_to(SITE).parts
    if parts[:2] == ("assets", "models"):
        return SITE / "assets/models/provenance.json", SITE / "assets/models"
    if parts[:2] == ("assets", "phone"):
        return SITE / "assets/phone/provenance.json", SITE / "assets/phone"
    return SITE / "assets/pro/provenance.json", SITE / "assets/pro"


def main():
    check = "--check" in sys.argv[1:]
    changes = []
    docs = {}

    def doc(path):
        if path not in docs:
            docs[path] = json.loads(path.read_text()) if path.exists() else {
                "note": "Smaller copies of the phone page's pictures for srcset (tools/make_variants.py). The pictures themselves have no entries of their own; each copy is a plain resize of its original.",
                "images": []}
        return docs[path]

    def record(original, copy, derived, extra=None):
        file, base = provenance_file(copy)
        data = doc(file)
        entries = {e["file"]: e for e in data["images"]}
        key = copy.relative_to(base).as_posix()
        width, height = size(copy)
        parent = entries.get(original.relative_to(base).as_posix()) if original.is_relative_to(base) else None
        entry = {"file": key, "role": (parent or {}).get("role", "copy"), "sha256": sha(copy), "pixels": [width, height]}
        for field in ("subject", "photo", "source", "task", "model", "run"):
            if parent and parent.get(field):
                entry[field] = parent[field]
        entry.update(extra or {})
        entry["derived"] = derived
        entry["variant_of"] = original.relative_to(SITE).as_posix()
        if entries.get(key) != entry:
            entries[key] = entry
            data["images"] = list(entries.values())
            changes.append(f"provenance {key}")

    html_edits = {}
    for rel, widths, uses in SPEC:
        original = SITE / rel
        ow, oh = size(original)
        copies = []
        for w in widths:
            assert w < ow, (rel, w)
            target = original.parent / "r" / f"{original.stem}-{w}.webp" if not rel.startswith("compare/") else SITE / "assets/pro/r" / f"{original.stem.replace('localsr-best', 'cat-best')}-{w}.webp"
            if not target.exists():
                changes.append(f"copy {target.relative_to(SITE)}")
                if not check:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    make(original, w, target)
            if target.exists():
                th = round(oh * w / ow)
                if rel.startswith("compare/"):
                    record(original, target, f"Resized copy of {rel} ({ow} × {oh}) at {w} × {th} for the home page's srcset: Lanczos, WebP quality {QUALITY}; no other change. The provenance of the original applies.",
                           {**CATS, "role": "result", "subject": "A long-haired cat, reduced to 256 × 192 with no damage added",
                            "source": "compare/assets/longhair/localsr-best.webp (assets/examples/provenance.json, entry cat)"})
                else:
                    record(original, target, f"Resized copy of {rel.split('/', 2)[-1]} ({ow} × {oh}) at {w} × {th} for the page's srcset: Lanczos, WebP quality {QUALITY}; no other change. The provenance of the original applies.")
            copies.append((target, w))
        for page, sizes in uses:
            html_edits.setdefault(page, []).append((rel, original, copies, sizes))

    # the lossless copy of the cat input
    src, dst, uses = LOSSLESS[0], LOSSLESS[1], LOSSLESS[2]
    if not (SITE / dst).exists():
        changes.append(f"copy {dst}")
        if not check:
            run("cwebp", "-quiet", "-lossless", "-z", "9", str(SITE / src), "-o", str(SITE / dst))
    if (SITE / dst).exists():
        cat = json.loads((SITE / "assets/examples/provenance.json").read_text())
        record(SITE / src, SITE / dst, "The same pixels as assets/examples/cat-input.png (256 × 192), as lossless WebP (cwebp -lossless -z 9) because it is 65 KB instead of 103 KB; compared pixel by pixel: no difference.",
               {"role": "input", "photo": CATS["photo"], "source": "assets/examples/cat-input.png (assets/examples/provenance.json, entry cat)",
                "subject": "A long-haired cat, reduced to 256 × 192 with no damage added"})

    # the img tags
    for page, edits in html_edits.items():
        path = SITE / page
        text = path.read_text()
        up = "../" * page.count("/")
        for rel, original, copies, sizes in edits:
            tag = re.compile(r'<img\b[^>]*?\bsrc="%s%s"[^>]*>' % (re.escape(up), re.escape(rel)))
            for m in tag.finditer(text):
                if "srcset=" in m.group(0):
                    continue
                if not all(c.exists() for c, _ in copies):
                    continue
                ow, _ = size(original)
                srcset = ", ".join([f"{up}{c.relative_to(SITE).as_posix()} {w}w" for c, w in copies] + [f"{up}{rel} {ow}w"])
                new = m.group(0).replace(f'src="{up}{rel}"', f'src="{up}{rel}" srcset="{srcset}" sizes="{sizes}"', 1)
                text = text.replace(m.group(0), new, 1)
                changes.append(f"{page}: srcset on {rel}")
        if LOSSLESS[2][0][0] == page and (SITE / LOSSLESS[1]).exists():
            old = f'src="{up}{LOSSLESS[0]}"'
            if old in text:
                text = text.replace(old, f'src="{up}{LOSSLESS[1]}"')
                changes.append(f"{page}: {LOSSLESS[0]} -> {LOSSLESS[1]}")
        if not check:
            path.write_text(text)
    if not check:
        for file, data in docs.items():
            file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
    print("\n".join(changes) if changes else "up to date")
    if check and changes:
        sys.exit(1)


if __name__ == "__main__":
    main()
