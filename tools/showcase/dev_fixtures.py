"""Test fixtures: a manifest and media for the showcase page that are NOT recordings.

usage: dev_fixtures.py <dest media dir> <folder with landskron.png and ceiling.png> <a recorded run file for its events> [--no-edit]

The pictures are plain resizes of the two example photos and the events are one real run file
re-labelled, so the page, its tests and its screenshots can be built before the real runs exist. The
manifest carries "dev": true; validate_site.py refuses to pass while that flag is set, so these files
cannot be published by accident. Needs Pillow.
"""
import hashlib, json, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SCRATCH = Path(sys.argv[2])

S = ("localsr_quick_x4_v1", "LocalSR Photo S")
M = ("localsr_best_x4_v1", "LocalSR Photo M")
B = ("realplksr_nomoswebphoto_x4", "RealPLKSR ×4 NomosWebPhoto")
N = ("nafnet_sidd_width64", "NAFNet SIDD Width64")
FLUX = ("flux2_klein_4b_q4_0", "FLUX.2 klein 4B · Q4_0")
FIXED = {"device": "mps", "tile_size": 0, "halo": 0, "precision": "fp16", "neural_engine": True, "output_format": "png", "enable_face_model": False, "custom_model_path": ""}
PROMPT = "Cover the hill, the trees and the castle roofs with snow. Keep the castle and the stars as they are."


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def run(rid, photo, quality, upscaler, scale, fix=None, seconds=5.1):
    stages = ([{"kind": "restore", "model_id": fix[0], "label": fix[1], "fix": "noise"}] if fix else []) + [
        {"kind": "upscale", "model_id": upscaler[0], "label": upscaler[1]}]
    return {
        "id": rid, "input": photo,
        "match": {"task": "upscale", "model_id": upscaler[0], "output_scale": scale,
                  "fix_stages": [{"fix": "noise", "model_id": fix[0]}] if fix else []},
        "fixed": dict(FIXED), "caption": {"quality": quality, "stages": stages, "scale": scale},
        "seconds": seconds, "device_label": "MacBook Pro, M1 Pro, 16 GB", "worker": "macos-arm64-mps-dev",
    }


def main():
    dest = Path(sys.argv[1]); dest.mkdir(parents=True, exist_ok=True)
    with_edit = "--no-edit" not in sys.argv
    inputs = []
    for iid, name in (("landskron", "landskron.png"), ("ceiling", "ceiling.png")):
        img = Image.open(SCRATCH / name).convert("RGB")
        img.save(dest / f"{iid}.webp", lossless=True)
        inputs.append({"id": iid, "name": name, "file": f"{iid}.webp", "width": img.width, "height": img.height, "sha256": sha(dest / f"{iid}.webp")})
    size = {i["id"]: (i["width"], i["height"]) for i in inputs}
    runs = [
        run("L-Q4", "landskron", "Quick", S, 4, seconds=3.1), run("L-B4", "landskron", "Best", B, 4, seconds=5.08),
        run("L-M4", "landskron", "Your pick", M, 4, seconds=4.2), run("L-B2", "landskron", "Best", B, 2, seconds=2.4),
        run("C-B4", "ceiling", "Best", B, 4, seconds=6.0), run("C-B4N", "ceiling", "Best", B, 4, fix=N, seconds=42.0),
        run("C-B2N", "ceiling", "Best", B, 2, fix=N, seconds=30.0),
    ]
    old_events = json.loads(Path(sys.argv[3]).read_text())
    scale_t = max(e["t"] for e in old_events) or 1.0
    for r in runs:
        w, h = size[r["input"]]; sc = r["match"]["output_scale"]
        out = Image.open(SCRATCH / f"{r['input']}.png").convert("RGB").resize((w * sc, h * sc), Image.Resampling.BICUBIC)
        fn = f"{r['id'].lower()}.webp"; out.save(dest / fn, quality=90)
        r["output"] = {"file": fn, "name": f"{r['input']}_{r['id'].lower()}.png", "width": w * sc, "height": h * sc, "sha256": sha(dest / fn)}
        evs = []
        for e in old_events:
            d = dict(e["data"]); d.pop("jpeg_base64", None) if e["type"] == "tile_update" else None
            if e["type"] == "tile_update": d["jpeg_base64"] = ""
            evs.append({"t": round(e["t"] * r["seconds"] / scale_t, 3), "type": e["type"], "data": d})
        (dest / f"{r['id'].lower()}.run.json").write_text(json.dumps(evs, separators=(",", ":")))
        r["events"] = f"{r['id'].lower()}.run.json"
    if with_edit:
        w, h = size["landskron"]; ew, eh = 512, 288
        out = Image.open(SCRATCH / "landskron.png").convert("RGB").resize((ew, eh)); out.save(dest / "e-l.webp", quality=90)
        evs = [{"t": 0.0, "type": "job_started", "data": {"job_id": "x"}},
               {"t": 0.05, "type": "stage_started", "data": {"job_id": "x", "stage_index": 0, "stage_count": 1, "stage_kind": "edit", "model_id": FLUX[0]}}]
        for i in range(1, 5):
            evs.append({"t": 1.5 * i, "type": "progress", "data": {"job_id": "x", "completed_tiles": i, "total_tiles": 4, "percentage": 25.0 * i, "unit": "steps", "elapsed_seconds": 1.5 * i, "estimated_remaining_seconds": 1.5 * (4 - i)}})
        evs.append({"t": 6.5, "type": "job_completed", "data": {"job_id": "x", "elapsed_seconds": 6.5}})
        (dest / "e-l.run.json").write_text(json.dumps(evs))
        runs.append({"id": "E-L", "input": "landskron",
                     "match": {"task": "edit", "model_id": FLUX[0], "prompt": PROMPT, "max_dimension": 512, "steps": 4, "seed": 42},
                     "fixed": {}, "caption": {"quality": "", "stages": [{"kind": "edit", "model_id": FLUX[0], "label": FLUX[1]}], "prompt": PROMPT, "max_dimension": 512},
                     "output": {"file": "e-l.webp", "name": "landskron_edit.png", "width": ew, "height": eh, "sha256": sha(dest / "e-l.webp")},
                     "events": "e-l.run.json", "seconds": 6.5, "device_label": "MacBook Pro, M1 Pro, 16 GB", "worker": "macos-arm64-mps-dev"})
    manifest = {"dev": True, "app_version": "0.6.4-beta", "recorded_on": "MacBook Pro, M1 Pro, 16 GB", "inputs": inputs, "runs": runs}
    (dest / "manifest.json").write_text(json.dumps(manifest, indent=1))
    print("wrote", len(runs), "dev runs to", dest)


main()
