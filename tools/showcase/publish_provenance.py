"""Write the public showcase/media/provenance.json from a recording session's provenance.

usage: publish_provenance.py <session provenance.json> <manifest.json> <output provenance.json> [--base <published provenance.json>]

With --base the session file holds only runs recorded later (the prompt edit): they are appended to the
runs of the published file, the method note gains the edit, and "not recorded" is written again.

The session file carries working notes (paths, tool names, who approved what). The public file keeps plain
facts only: the app and the machine, the models with SHA-256, the settings each run was sent with, real times,
the load note, what was filtered from the events and why, and what is not recorded.
"""
import json
import re
import sys
from pathlib import Path

argv = sys.argv[1:]
base = None
if "--base" in argv:
    at = argv.index("--base")
    base = json.loads(Path(argv[at + 1]).read_text())
    del argv[at:at + 2]
session = json.loads(Path(argv[0]).read_text())
manifest = json.loads(Path(argv[1]).read_text())
in_manifest = {r["id"]: r for r in manifest["runs"]}
machine = session["machine"]

DROP_SENTENCES = [r"\s*Fine for the showcase\.", r"\s*This is the visitor's exact attempt \([^)]*\)\.", r"\s*Left out of manifest\.json[^.]*\.[^.]*\."]


def plain(text):
    for pattern in DROP_SENTENCES:
        text = re.sub(pattern, "", text)
    return text.strip()


def kept(run):
    out = in_manifest[run["id"]]
    request = run["request_fields_as_sent"]
    if run["setup"]["task"] == "Edit":
        return {
            "id": run["id"],
            "photo": run["photo"],
            "setup": run["setup"],
            "model_files": run["model_files"],
            "settings": {k: request[k] for k in ("device", "max_dimension", "steps", "seed", "accepted_terms")},
            "result": {"file": out["output"]["file"], "name": out["output"]["name"], "width": out["output"]["width"], "height": out["output"]["height"], "sha256": out["output"]["sha256"], "png_sha256": run["output_png_sha256"]},
            "seconds": out["seconds"],
            "engine_seconds": round(run["worker_elapsed_seconds"], 3),
            "load_average_before": run["load_average_before"],
            "load_average_after": run["load_average_after"],
            "recorded_at": run["recorded_at"],
            "events": run["events_kept"],
            "check": plain(run.get("check", "")),
        }
    return {
        "id": run["id"],
        "photo": run["photo"],
        "setup": run["setup"],
        "model_files": run["model_files"],
        "settings": {k: request[k] for k in ("device", "tile_size", "halo", "precision", "neural_engine", "output_format", "output_scale")},
        "result": {"file": out["output"]["file"], "width": out["output"]["width"], "height": out["output"]["height"], "sha256": out["output"]["sha256"], "png_sha256": run["output_png_sha256"]},
        "seconds": out["seconds"],
        "engine_seconds": round(run["worker_elapsed_seconds"], 3),
        "load_average_before": run["load_average_before"],
        "recorded_at": run["recorded_at"],
        "events": run["events_kept"],
        "check": plain(run.get("check", "")),
    }


left_out = [
    {"id": r["id"], "photo": r["photo"], "setup": r["setup"], "reason": "Quick with the Noise fix was recorded and not used: at 1:1 the result looked over-smoothed with invented edges."}
    for r in session["runs"]
    if r["id"] not in in_manifest and r.get("excluded_from_manifest")
]
public = {
    "app": "LocalSR " + manifest["app_version"] + " (macOS build; engine localsr.pytorch-spandrel " + manifest["app_version"] + ")",
    "machine": {"model": "MacBook Pro", "chip": machine["chip"], "memory_gb": machine["memory_gb"], "macos": f"{machine['macos']} ({machine['macos_build']})"},
    "recorded_on": manifest["recorded_on"],
    "method": {
        "requests": "Each run is one job sent to the engine of the macOS build, with the settings the app proposes on a fresh install (Apple GPU, tile size 256, fp32, Neural Engine on, PNG output) and the overlap the app sets for the chosen model. The settings of every run are listed below.",
        "models": "Downloaded with the app's own download, which checks each file against the SHA-256 pinned in the model catalogue. The file names and checksums are listed with each run.",
        "takes": "Each run was recorded more than once on the same files; the results were byte-identical. The recorded run is the second take, when the Core ML conversion for the model was already cached.",
        "timing": "Times are wall time from sending the job to its end. The Mac was in use for other work during the recordings, so these times are slower than an idle Mac would give (load average about 6 to 10). The load average before each run is listed.",
        "events": "The run files hold the engine's own events. Log lines were dropped and the output path was replaced by a neutral folder name. Nothing was added: no tile pixels and no pauses. At playback, engine messages that read as work on the viewer's computer (reading a model, preparing the Neural Engine, time limits) are not shown, and a run longer than 20 seconds plays faster, with the real time in the status line.",
        "result_encoding": "Results are WebP at quality 90 copies of the PNG the engine wrote, without sharpening or colour change. The input photos are lossless WebP copies of the PNG files.",
        "halo": "Run N models sends the larger of the current overlap and the model's. RealPLKSR from a Quick base therefore runs with an overlap of 32 and not the 16 of the Best preset; the result differs by at most 6/255 per channel and looks identical.",
        "not_recorded": "A prompt edit is not recorded yet. Video, Illustration, Blur, JPEG artifacts, Colour, faces, Same size and 3× are not recorded.",
    },
    "inputs": [{k: i[k] for k in ("id", "name", "file", "width", "height", "sha256")} for i in session["inputs"]],
    "runs": [kept(r) for r in session["runs"] if r["id"] in in_manifest],
    "left_out": left_out,
    "checks_general": [
        "Every result was compared with its input at 1:1 (the input enlarged with nearest-neighbour beside the result; the castle and star fields on landskron.png, the painted beams and the orange patch on ceiling.png) and as a whole picture: no colour shift, no tile seams, no repeated or invented objects in any run except where noted.",
        "The repeated recordings of every run produced byte-identical result files.",
    ],
}
if base:
    # later runs (the prompt edit) are appended to the published file; its text is kept except where the edit changes it
    edits = [kept(r) for r in session["runs"] if r["id"] in in_manifest]
    assert edits and all(e["id"] not in {b["id"] for b in base["runs"]} for e in edits), "nothing new to add"
    public = dict(base, runs=base["runs"] + edits)
    method = dict(base["method"])
    e = edits[0]
    method["edit"] = (
        f"The prompt edit is one job sent to the same engine with the settings the app proposes on a fresh install of an {manifest['recorded_on'].split(', ')[1]} Mac with {machine['memory_gb']} GB: "
        "FLUX.2 klein 4B in the Q4_0 size, the size the app picks for 16 GB, at 512 pixels on the longest edge, 4 steps, seed 42, on the Apple GPU. "
        "The editing program is the one that ships inside the app. The model files (diffusion model, text encoder, VAE) were downloaded with a script that follows the app's own download, from the addresses pinned in the app's catalogue, and checked against the SHA-256 and size listed with the run. "
        "The prompt is fixed on the page. The edit was recorded twice with the same result file; the second take is shown. "
        f"Its time of {e['seconds']} s includes loading the model files from disk (the first take took {session['runs'][-1]['other_takes']['1']} s) and was measured with a load average before the run of {e['load_average_before'][0]} / {e['load_average_before'][1]} / {e['load_average_before'][2]}; "
        "the Mac was busy with other work."
    )
    method["not_recorded"] = base["method"]["not_recorded"].replace("A prompt edit is not recorded yet. ", "")
    public["method"] = method
Path(argv[2]).write_text(json.dumps(public, indent=1, ensure_ascii=False) + "\n")
print("public provenance:", len(public["runs"]), "runs,", len(left_out), "left out")
