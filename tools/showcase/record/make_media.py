"""Turn recorded takes into the showcase media (needs Pillow; run with the release venv).

usage: make_media.py <rec_dir> [take=2] [--base <published media folder>]
Reads raw/<id>/take<N>/ and tools/recipes.json, writes out/ (media, manifest.json, provenance.json).
With --base, the runs already published in that folder (localsr/showcase/media/) are carried over
unchanged and only the runs that have a raw/ folder here are added: out/ is then the old media plus the
new runs, ready for ingest.py, and provenance.json is the published one with the new runs appended
(publish_provenance.py --base). An edit run ("task": "edit" in recipes.json) is written like an upscale
run; its manifest entry matches on model, photo, prompt and size.
Run files hold the worker's events as recorded: `log` lines dropped, the output path replaced,
nothing added. Frames of live_preview_frame are thinned only when a file passes 600 KB.
"""
import hashlib, json, os, platform, re, shutil, subprocess, sys
from PIL import Image

args = sys.argv[1:]
base_dir = None
if "--base" in args:
    i = args.index("--base")
    base_dir = os.path.abspath(args[i + 1])
    del args[i:i + 2]
rec = args[0]
take = args[1] if len(args) > 1 else "2"
sys.path.insert(0, rec + "/src064/src")
from localsr.core.model_catalog import CATALOG_BY_ID  # noqa: E402

EDIT_CATALOG = {m["model_id"]: m for m in json.load(open(rec + "/src064/src/localsr/core/edit_catalog.json"))}

out = rec + "/out"
os.makedirs(out, exist_ok=True)
recipes = json.load(open(rec + "/tools/recipes.json"))
checks = json.load(open(rec + "/tools/checks.json")) if os.path.exists(rec + "/tools/checks.json") else {}


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def label(mid):
    return CATALOG_BY_ID[mid].display_name if hasattr(CATALOG_BY_ID[mid], "display_name") else CATALOG_BY_ID[mid].name


def sh(*a):
    return subprocess.run(a, capture_output=True, text=True).stdout.strip()


mac = {
    "model": sh("sysctl", "-n", "hw.model"),
    "chip": sh("sysctl", "-n", "machdep.cpu.brand_string"),
    "memory_gb": int(sh("sysctl", "-n", "hw.memsize")) // 2**30,
    "macos": sh("sw_vers", "-productVersion"),
    "macos_build": sh("sw_vers", "-buildVersion"),
}
recorded_on = f"MacBook Pro, {mac['chip'].replace('Apple ', '')}, {mac['memory_gb']} GB, macOS {mac['macos']} ({mac['macos_build']})"

# Inputs -------------------------------------------------------------------------------------
inputs = []
prior = json.load(open(base_dir + "/manifest.json")) if base_dir else None
if prior:
    # the published folder is carried over file by file; its inputs and runs stay as they are
    for f in os.listdir(base_dir):
        if f not in ("manifest.json", "provenance.json") and not f.startswith("detail-"):
            shutil.copy2(f"{base_dir}/{f}", f"{out}/{f}")
    inputs = list(prior["inputs"])
for pid, p in ([] if prior else recipes["photos"].items()):
    src = rec + "/" + p["file"]
    im = Image.open(src).convert("RGB")
    dst = f"{out}/{pid}.webp"
    im.save(dst, lossless=True, quality=100, method=6)
    back = Image.open(dst).convert("RGB")
    assert list(back.getdata()) == list(im.getdata()), "lossless WebP differs from the PNG"
    inputs.append({"id": pid, "name": p["name"], "file": f"{pid}.webp", "width": im.width, "height": im.height,
                   "sha256": sha(dst), "source_png_sha256": sha(src)})

# Runs ---------------------------------------------------------------------------------------
runs, prov_runs, excluded = (list(prior["runs"]) if prior else []), [], []
for r in recipes["runs"]:
    rid = r["id"]
    base = f"{rec}/raw/{rid}/take{take}"
    if not os.path.exists(base + "/meta.json"):
        continue
    meta = json.load(open(base + "/meta.json"))
    if meta["final"] != "job_completed":
        print("skip (failed):", rid, meta["final"]); continue
    req = json.load(open(base + "/request.json"))["data"]
    photo = recipes["photos"][r["photo"]]
    stem = f"{r['photo']}-{rid.split('-')[1].lower()}"
    edit = r.get("task") == "edit"
    if edit:
        stem = f"{r['photo']}-edit"
    out_name = os.path.basename(meta["output"])
    shown_path = f"LocalSR Results/{out_name}"

    # result picture
    png = Image.open(base + "/result.png").convert("RGB")
    exclude = r.get("exclude")
    odir = out + ("/excluded" if exclude else "")
    os.makedirs(odir, exist_ok=True)
    webp = f"{odir}/{stem}.webp"
    png.save(webp, quality=90, method=6)

    # events
    events = []
    for line in open(base + "/events.jsonl"):
        e = json.loads(line)
        if e["type"] == "log":
            continue
        events.append({"t": e["t"], "type": e["type"], "data": e["data"]})
    for e in events:
        if e["type"] == "job_completed":
            e["data"]["output_path"] = shown_path
    text = json.dumps(events, separators=(",", ":"))
    leaks = [m for m in re.findall(r"/(?:private|Users|var|tmp)/[^\"]*", text)]
    assert not leaks, (rid, leaks[:3])
    thinned = None
    if len(text.encode()) > 600_000:
        frames = [i for i, e in enumerate(events) if e["type"] == "live_preview_frame"]
        keep = 8
        while len(text.encode()) > 600_000 and keep > 1:
            # at most `keep` frames per second, first of each slot kept
            seen, kept_events = set(), []
            for e in events:
                if e["type"] == "live_preview_frame":
                    slot = int(e["t"] * keep)
                    if slot in seen:
                        continue
                    seen.add(slot)
                kept_events.append(e)
            events2 = kept_events
            text = json.dumps(events2, separators=(",", ":"))
            thinned = {"max_frames_per_second": keep, "frames_before": len(frames),
                       "frames_after": sum(1 for e in events2 if e["type"] == "live_preview_frame")}
            if len(text.encode()) <= 600_000:
                events = events2; break
            keep = keep // 2 if keep > 1 else 1
            events = events2
    run_file = f"{stem}.run.json"
    open(f"{odir}/{run_file}", "w").write(text)
    last = events[-1]
    assert last["type"] == "job_completed"
    seconds = round(last["t"], 2)

    pre = {m["type"]: m["data"] for m in meta["pre_messages"]}
    mps = next(d for d in pre["capabilities_info"]["devices"] if d["id"] == req["device"])
    if edit:
        em = EDIT_CATALOG[r["edit_model_id"]]
        stages = [{"kind": "edit", "model_id": em["model_id"], "label": em["name"]}]
        match = {"task": "edit", "model_id": em["model_id"], "prompt": req["prompt"],
                 "max_dimension": req["max_dimension"], "steps": req["steps"], "seed": req["seed"]}
        fixed = {}
        caption = {"quality": "", "stages": stages, "prompt": req["prompt"], "max_dimension": req["max_dimension"]}
        setup = {"task": "Edit", "model": em["model_id"], "prompt": req["prompt"]}
        model_files = [{"model_id": em["model_id"], "role": f["role"], "file": f["filename"], "sha256": f["sha256"],
                        "bytes": f["size_bytes"]} for f in em["files"]]
        hidden = ("job_id", "image_path", "output_path", "bundle_dir", "runtime_path")
        stages_as_sent = []
    else:
        primary = CATALOG_BY_ID[r["upscaler"]]
        stages = []
        if r["fix"]:
            fm = CATALOG_BY_ID[r["fix"]["model_id"]]
            stages.append({"kind": "restore", "fix": r["fix"]["fix"], "model_id": fm.model_id, "label": label(fm.model_id)})
        stages.append({"kind": "upscale", "model_id": primary.model_id, "label": label(primary.model_id)})
        match = {"task": "upscale", "model_id": primary.model_id, "output_scale": r["scale"],
                 "fix_stages": [{"fix": r["fix"]["fix"], "model_id": r["fix"]["model_id"]}] if r["fix"] else []}
        fixed = {"device": req["device"], "tile_size": req["tile_size"], "halo": req["halo"],
                 "precision": req["precision"], "neural_engine": req["neural_engine"],
                 "output_format": req["output_format"], "enable_face_model": False, "custom_model_path": ""}
        caption = {"quality": r["quality"], "stages": stages, "scale": r["scale"]}
        setup = {"quality": r["quality"], "scale": r["scale"], "fix": r["fix"], "upscaler": primary.model_id, "task": "Upscale"}
        model_files = [{"model_id": m, "file": CATALOG_BY_ID[m].filename, "sha256": CATALOG_BY_ID[m].sha256,
                        "bytes": CATALOG_BY_ID[m].size_bytes}
                       for m in ([r["fix"]["model_id"]] if r["fix"] else []) + [primary.model_id]]
        hidden = ("job_id", "image_path", "model_path", "output_path", "scratch_directory", "stages")
        stages_as_sent = [{k: v for k, v in s.items() if k != "model_path"} for s in req["stages"]]
    entry = {
        "id": rid,
        "input": r["photo"],
        "match": match,
        "fixed": fixed,
        "caption": caption,
        "output": {"file": f"{stem}.webp", "name": out_name, "width": png.width, "height": png.height, "sha256": sha(webp)},
        "events": run_file,
        "seconds": seconds,
        "device_label": mps["name"],
        "worker": f"{pre['engine_info']['engine_id']} {pre['engine_info']['engine_version']}",
    }
    if exclude:
        entry["output"]["file"] = "excluded/" + entry["output"]["file"]
        entry["events"] = "excluded/" + entry["events"]
    (excluded if exclude else runs).append(entry)
    prov_runs.append({"excluded_from_manifest": exclude or None,
        "id": rid, "photo": photo["name"], "setup": setup,
        "model_files": model_files,
        "request_fields_as_sent": {k: v for k, v in req.items() if k not in hidden},
        "stages_as_sent": stages_as_sent,
        "output_png_sha256": meta["output_sha256"], "output_webp_sha256": sha(webp),
        "run_file_bytes": len(text.encode()), "run_file_thinned": thinned,
        "events_kept": len(events), "event_counts": {t: sum(1 for e in events if e["type"] == t) for t in sorted({e["type"] for e in events})},
        "wall_seconds_take": meta["wall_seconds"], "worker_elapsed_seconds": last["data"].get("elapsed_seconds"),
        "worker_inference_seconds": last["data"].get("inference_seconds"),
        "load_average_before": [round(x, 2) for x in meta["load_before"]], "load_average_after": [round(x, 2) for x in meta["load_after"]],
        "recorded_at": meta["recorded_at"], "take_kept": take,
        "other_takes": {t: json.load(open(f"{rec}/raw/{rid}/take{t}/meta.json"))["wall_seconds"]
                        for t in ("0", "1", "2", "3") if t != take and os.path.exists(f"{rec}/raw/{rid}/take{t}/meta.json")},
        "check": checks.get(rid, "not checked"),
    })

manifest = {"app_version": "0.6.4-beta", "recorded_on": prior["recorded_on"] if prior else recorded_on, "inputs": [{k: v for k, v in i.items() if k != "source_png_sha256"} for i in inputs], "runs": runs}
json.dump(manifest, open(out + "/manifest.json", "w"), indent=2, ensure_ascii=False)
json.dump({**manifest, "runs": runs + excluded}, open(out + "/manifest.with-excluded.json", "w"), indent=2, ensure_ascii=False)

if not prior:
    handshake = json.load(open(f"{rec}/raw/{prov_runs[0]['id']}/take{take}/meta.json"))["pre_messages"]
    json.dump({m["type"]: m["data"] for m in handshake if m["type"] in ("engine_info", "capabilities_info")},
              open(out + "/engine-handshake-m1pro.json", "w"), indent=2)

provenance = {
    "app": "LocalSR 0.6.4-beta (signed macOS build, packaged engine localsr-worker from build/release-0.6.4-beta/LocalSR.app)",
    "machine": mac, "recorded_on": recorded_on,
    "method": json.load(open(rec + "/tools/method.json")) if os.path.exists(rec + "/tools/method.json") else {},
    "inputs": inputs, "runs": prov_runs, "checks_general": checks.get("_general", []),
}
if prior:
    # the published provenance plus the new runs: publish_provenance.py reads the session file of the new runs only
    json.dump(provenance, open(out + "/provenance.session.json", "w"), indent=2, ensure_ascii=False)
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "publish_provenance.py"),
                    out + "/provenance.session.json", out + "/manifest.json", out + "/provenance.json",
                    "--base", base_dir + "/provenance.json"], check=True)
    os.remove(out + "/provenance.session.json")
else:
    json.dump(provenance, open(out + "/provenance.json", "w"), indent=2, ensure_ascii=False)
print(len(runs), "runs written;", len(excluded), "excluded")
