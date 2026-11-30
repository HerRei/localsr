"""Install a folder of recordings into localsr/showcase/media/ and make the two detail pictures.

usage: ingest.py <folder with manifest.json, provenance.json, inputs, results and run files>
(a session provenance.json is turned into the public file; one that is already public is copied)

Copies the files, checks every SHA-256 in the manifest, and writes detail-input.webp and detail-output.webp:
the same 200 x 112 region of landskron.png, once enlarged four times with nearest-neighbour (as compare/ does)
and once cut from the result of the first Quick 4x run (else the first run). Needs Pillow.
Then run: tools/showcase/build.sh <checkout> and python3 localsr/tools/apply_chrome.py.
"""
import hashlib, json, shutil, sys
from pathlib import Path
from PIL import Image

src = Path(sys.argv[1]).resolve()
dest = Path(__file__).resolve().parents[2] / "localsr" / "showcase" / "media"
BOX = (330, 270, 530, 382)  # around the castle tower, 200 x 112 in the 800 x 450 input

manifest = json.loads((src / "manifest.json").read_text())
files = [src / "manifest.json"]
files += [src / i["file"] for i in manifest["inputs"]]
if (src / "engine-handshake-m1pro.json").exists():
    pass  # converted to src/showcase/snapshot-m1pro.json by hand, see README
for run in manifest["runs"]:
    files += [src / run["output"]["file"], src / run["events"]]
for path in files:
    if not path.exists():
        sys.exit(f"missing {path}")
for item in [(i["file"], i.get("sha256")) for i in manifest["inputs"]] + [(r["output"]["file"], r["output"].get("sha256")) for r in manifest["runs"]]:
    name, digest = item
    if digest and hashlib.sha256((src / name).read_bytes()).hexdigest() != digest:
        sys.exit(f"checksum differs: {name}")

if dest.exists():
    shutil.rmtree(dest)
dest.mkdir(parents=True)
for path in sorted(set(files)):
    shutil.copy2(path, dest / path.name)

if (src / "provenance.json").exists() and "left_out" in json.loads((src / "provenance.json").read_text()):
    shutil.copy2(src / "provenance.json", dest / "provenance.json")  # already the public file (make_media.py --base)
elif (src / "provenance.json").exists():
    import subprocess, sys as _sys
    subprocess.run([_sys.executable, str(Path(__file__).with_name("publish_provenance.py")), str(src / "provenance.json"), str(src / "manifest.json"), str(dest / "provenance.json")], check=True)

ref = next((r for r in manifest["runs"] if r["id"] == "L-Q4"), manifest["runs"][0])
photo = next(i for i in manifest["inputs"] if i["id"] == ref["input"])
scale = ref["match"].get("output_scale", 4)
before = Image.open(src / photo["file"]).convert("RGB").crop(BOX)
before.resize((before.width * scale, before.height * scale), Image.Resampling.NEAREST).save(dest / "detail-input.webp", lossless=True)
after = Image.open(src / ref["output"]["file"]).convert("RGB")
after.crop(tuple(v * scale for v in BOX)).save(dest / "detail-output.webp", lossless=True)
print(f"installed {len(manifest['runs'])} runs, detail pair from {ref['id']}", "(dev fixtures)" if manifest.get("dev") else "")
