#!/usr/bin/env python3
"""Copy the facts the Models page needs out of the app's catalogues into models/catalog.json.

Usage: python3 localsr/tools/export_models.py <path to a LocalSR app checkout>
Reads desktop/src-tauri/resources/model-catalog.json and src/localsr/core/edit_catalog.json there (read-only)
and writes localsr/models/catalog.json. Run tools/build_models.py afterwards.
"""
import json, subprocess, sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
KEEP = ("model_id", "name", "display_name", "architecture", "author", "license_name", "license_url", "source_url",
        "description", "role", "stage", "fixes", "content", "native_scale", "size_bytes", "sha256", "filename",
        "vram_estimate_mb", "support_tier", "commercial_use_allowed", "attribution_required",
        "automated_download_allowed", "preset_eligible", "min_unified_memory_gb", "min_vram_gb", "quantization", "family", "default_steps")


def trim(entry, kind):
    out = {key: entry[key] for key in KEEP if key in entry}
    out["kind"] = kind
    files = entry.get("files")
    if files:
        out["files"] = len(files)
        out["size_bytes"] = sum(f["size_bytes"] for f in files)
        if len(files) == 1:
            out["sha256"] = files[0]["sha256"]
    return out


def main():
    app = Path(sys.argv[1]).expanduser()
    cat = json.loads((app / "desktop/src-tauri/resources/model-catalog.json").read_text())
    edit = json.loads((app / "src/localsr/core/edit_catalog.json").read_text())
    edit = edit if isinstance(edit, list) else edit["models"]
    models = ([trim(m, "image") for m in cat["models"]] + [trim(m, "video") for m in cat["video_models"]]
              + [trim(m, "interpolation") for m in cat["interpolation_models"]] + [trim(m, "audio") for m in cat["audio_models"]]
              + [trim(m, "edit") for m in edit])
    head = subprocess.run(["git", "-C", str(app), "rev-parse", "--short=8", "HEAD"], capture_output=True, text=True).stdout.strip()
    branch = subprocess.run(["git", "-C", str(app), "rev-parse", "--abbrev-ref", "HEAD"], capture_output=True, text=True).stdout.strip()
    out = {"source": f"LocalSR app, {branch} at {head}: model-catalog.json (revision {cat.get('catalog_revision', '')[:8]}) and edit_catalog.json",
           "models": models}
    (SITE / "models/catalog.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(models)} entries written to models/catalog.json from {branch} at {head}")


if __name__ == "__main__":
    main()
