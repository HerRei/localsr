"""Record showcase runs with the packaged LocalSR worker (stdlib only).

The job request is built the way the 0.6.4 desktop host builds it for a fresh install
(desktop/src-tauri/src/commands.rs build_job_message + image_pipeline_stages, UiSettings
defaults in types.rs, halo = the model's recommended_halo as App.svelte resolveRecipe /
selectPrimaryModel set it). Model facts (file, halo, sha) come from the 0.6.4 catalogue.

An edit run ("task": "edit" in recipes.json) is one edit_job_request, built the way start_edit_checked
(commands.rs) and startEdit (App.svelte) build it: the model's bundle folder, the editing program that
ships inside the engine folder (_internal/edit/sd-cli), steps = the model's default (the window sends
edit_steps || default_steps), seed = the UiSettings default 42, max_dimension = editSizeLimit (512 on a
16 GB Mac), output name {stem}_localsr_edit_{first 8 of the job id}.png.

usage: record_runs.py <worker> <rec_dir> <take> <run id>...
Writes <rec_dir>/raw/<id>/take<N>/{request.json,events.jsonl,result.png,meta.json,stderr.log}.
"""
import json, os, subprocess, sys, time, hashlib, shutil, platform, uuid

worker, rec, take = sys.argv[1], sys.argv[2], sys.argv[3]
ids = sys.argv[4:]
sys.path.insert(0, rec + "/src064/src")
from localsr.core.model_catalog import CATALOG_BY_ID  # noqa: E402

recipes = json.load(open(rec + "/tools/recipes.json"))
EDIT_CATALOG = {m["model_id"]: m for m in json.load(open(rec + "/src064/src/localsr/core/edit_catalog.json"))}
models_dir = rec + "/models"
OUT_DIR_NAME = "LocalSR Results"


def model_path(mid):
    return os.path.join(models_dir, CATALOG_BY_ID[mid].filename)


def build_request(recipe, job_id, image_path, output_path, scratch):
    """build_job_message for task 'upscale', one image, fresh-install settings."""
    primary = CATALOG_BY_ID[recipe["upscaler"]]
    stages = []
    if recipe["fix"]:
        fm = CATALOG_BY_ID[recipe["fix"]["model_id"]]
        stages.append({"kind": "deblock" if fm.stage == "deblock" or recipe["fix"]["fix"] == "jpeg" else "restore",
                       "role": "fix", "fix": recipe["fix"]["fix"], "model_id": fm.model_id, "model_path": model_path(fm.model_id)})
    stages.append({"kind": "upscale", "role": "primary", "fix": None,
                   "model_id": primary.model_id, "model_path": model_path(primary.model_id)})
    return {"type": "job_request", "data": {
        "job_id": job_id,
        "image_path": image_path,
        "model_path": model_path(primary.model_id),
        "output_path": output_path,
        "scratch_directory": scratch,
        "output_format": "png",          # UiSettings default
        "device": "mps",                 # first_run_device picks the Apple GPU
        "tile_size": 256,                # UiSettings default
        "halo": recipe.get("halo", primary.recommended_halo),  # resolveRecipe / selectPrimaryModel (probe: explicit)
        "precision": "fp32",             # UiSettings default
        "jpeg_quality": 98,
        "preserve_metadata": True,
        "safe_memory": False,
        "neural_engine": True,
        "preview_enabled": True,         # enable_live_preview default
        "preview_max_fps": 2.0,
        "preview_max_dimension": 320,
        "output_scale": min(recipe["scale"], primary.native_scale),
        "face_model_path": None,
        "face_fidelity": 0.7,
        "stages": stages,
        "allow_unverified_checkpoint": False,
        "approved_checkpoint_sha256": None,
    }}


def build_edit_request(recipe, job_id, image_path, output_path, worker_path):
    """The edit_job_request start_edit_checked writes (data fields in the host's order)."""
    model = EDIT_CATALOG[recipe["edit_model_id"]]
    engine_root = os.path.dirname(worker_path)
    return {"type": "edit_job_request", "data": {
        "job_id": job_id,
        "image_path": image_path,
        "output_path": output_path,
        "model_id": model["model_id"],
        "bundle_dir": os.path.join(models_dir, model["family"]),   # model_root/<family>
        "runtime_path": os.path.join(engine_root, "_internal/edit/sd-cli"),
        "prompt": recipe["prompt"],
        "device": "mps",                                          # editDevice: the Apple GPU
        "max_dimension": recipe["max_dimension"],                 # min(edit_max_dimension 512, editSizeAllowed 512)
        "steps": recipe.get("steps") or model["default_steps"],   # settings.edit_steps (0) || editModel.default_steps
        "seed": recipe["seed"],                                   # UiSettings default 42
        "accepted_terms": False,                                  # terms_acceptance_required is false for FLUX.2 klein
    }}


for rid in ids:
    recipe = next(r for r in recipes["runs"] if r["id"] == rid)
    photo = recipes["photos"][recipe["photo"]]
    base = f"{rec}/raw/{rid}/take{take}"
    shutil.rmtree(base, ignore_errors=True)
    os.makedirs(base + "/out", exist_ok=True)
    os.makedirs(base + "/work", exist_ok=True)
    stem = os.path.splitext(photo["name"])[0]
    image = os.path.join(rec, photo["file"])
    if recipe.get("task") == "edit":
        job_id = str(uuid.uuid4())
        output = f"{base}/out/{stem}_localsr_edit_{job_id[:8]}.png"
        req = build_edit_request(recipe, job_id, image, output, worker)
    else:
        output = f"{base}/out/{stem}_upscaled_{recipe['scale']}x.png"   # output_ending(): "_upscaled_{scale}x.png"
        job_id = f"rec-{rid}-take{take}"
        req = build_request(recipe, job_id, image, output, base + "/work")
    json.dump(req, open(base + "/request.json", "w"), indent=1)
    env = dict(os.environ, PYTHONUNBUFFERED="1", LOCALSR_MODEL_DIR=models_dir,
               LOCALSR_COREML_CACHE=rec + "/work/coreml-cache", LOCALSR_WORK_DIR=base + "/work")
    load_before = os.getloadavg()
    stderr = open(base + "/stderr.log", "w")
    p = subprocess.Popen([worker], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=stderr, text=True, env=env)

    def send(msg):
        p.stdin.write(json.dumps(msg) + "\n"); p.stdin.flush()

    pre = []          # messages before the job (handshake, capabilities)
    events = open(base + "/events.jsonl", "w")
    start = None
    t0 = time.time()
    final = None
    for line in p.stdout:
        try:
            ev = json.loads(line)
        except ValueError:
            continue
        kind = ev.get("type")
        if start is None:
            pre.append(ev)
            if kind == "worker_ready":
                send({"type": "handshake_request", "data": {"client_name": "LocalSR", "client_version": "0.6.4-beta", "protocol_version": 1}})
            elif kind == "engine_info":
                send({"type": "capabilities_request", "data": {}})
            elif kind == "capabilities_info":
                start = time.time()
                send(req)
            continue
        events.write(json.dumps({"t": round(time.time() - start, 3), **ev}) + "\n")
        if kind in ("job_completed", "job_failed", "job_cancelled", "protocol_error"):
            final = kind
            wall = time.time() - start
            break
    events.close()
    try:
        send({"type": "shutdown", "data": {}}); p.stdin.close(); p.wait(timeout=60)
    except Exception:
        p.kill()
    meta = {"id": rid, "take": take, "final": final, "wall_seconds": round(wall, 3) if final else None,
            "load_before": load_before, "load_after": os.getloadavg(), "worker": worker,
            "pre_messages": pre, "output": output, "output_exists": os.path.exists(output),
            "recorded_at": time.strftime("%Y-%m-%d %H:%M:%S")}
    if os.path.exists(output):
        shutil.copy(output, base + "/result.png")
        meta["output_sha256"] = hashlib.sha256(open(output, "rb").read()).hexdigest()
    json.dump(meta, open(base + "/meta.json", "w"), indent=1)
    print(rid, "take", take, final, meta["wall_seconds"], "load", [round(x, 1) for x in meta["load_before"]], flush=True)
