#!/usr/bin/env python3
"""Copy the facts the Models page needs out of the app's catalogues into tools/models/catalog.json.

Usage: python3 tools/models/export_models.py <path to a LocalSR app checkout>
Reads desktop/src-tauri/resources/model-catalog.json (models, photo_models, step_downloads, video_models,
interpolation_models, audio_models) and src/localsr/core/edit_catalog.json there (read-only) and writes
tools/models/catalog.json. Run tools/build_models.py afterwards.
"""
import json, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KEEP = ("model_id", "name", "display_name", "architecture", "author", "license_name", "license_url", "licenses",
        "source_url", "description", "role", "stage", "fixes", "content", "native_scale", "scales", "size_bytes",
        "sha256", "filename", "vram_estimate_mb", "peak_vram_bytes", "peak_memory_bytes", "support_tier",
        "availability", "commercial_use_allowed", "attribution_required", "automated_download_allowed",
        "preset_eligible", "quality_tier", "speed_tier", "speed_factor", "memory_factor", "min_unified_memory_gb",
        "min_vram_gb", "quantization", "family", "default_steps", "variant", "gpu_only")


def trim(entry, kind):
    out = {key: entry[key] for key in KEEP if key in entry}
    out["kind"] = kind
    if entry.get("kind"):  # edit catalogue: "speed_addon" or "step_model"
        out["edit_kind"] = entry["kind"]
    files = entry.get("files")
    if files:
        out["files"] = len(files)
        out["size_bytes"] = sum(f["size_bytes"] for f in files)
        if len(files) == 1:
            out["sha256"] = files[0]["sha256"]
    return out


def git(app, *args):
    return subprocess.run(["git", "-C", str(app), *args], capture_output=True, text=True).stdout.strip()


def main():
    app = Path(sys.argv[1]).expanduser()
    cat = json.loads((app / "desktop/src-tauri/resources/model-catalog.json").read_text())
    edit = json.loads((app / "src/localsr/core/edit_catalog.json").read_text())
    edit = edit if isinstance(edit, list) else edit["models"]
    models = ([trim(m, "image") for m in cat["models"]] + [trim(m, "image") for m in cat.get("photo_models", [])]
              + [trim(m, "helper") for m in cat.get("step_downloads", [])]
              + [trim(m, "video") for m in cat["video_models"]] + [trim(m, "interpolation") for m in cat["interpolation_models"]]
              + [trim(m, "audio") for m in cat["audio_models"]] + [trim(m, "edit") for m in edit])
    head, branch = git(app, "rev-parse", "--short=8", "HEAD"), git(app, "rev-parse", "--abbrev-ref", "HEAD")
    out = {"source": f"LocalSR app, {branch} at {head}: model-catalog.json (revision {cat.get('catalog_revision', '')[:8]}) and edit_catalog.json",
           "models": models}
    (HERE / "catalog.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(models)} entries written to tools/models/catalog.json from {branch} at {head}")


if __name__ == "__main__":
    main()
