"""Turn recorded takes into the showcase media (needs Pillow; run with the release venv).

usage: make_media.py <rec_dir> [take=2]
Reads raw/<id>/take<N>/ and tools/recipes.json, writes out/ (media, manifest.json, provenance.json).
Run files hold the worker's events as recorded: `log` lines dropped, the output path replaced,
nothing added. Frames of live_preview_frame are thinned only when a file passes 600 KB.
"""
import hashlib, json, os, platform, re, subprocess, sys
from PIL import Image

rec = sys.argv[1]
take = sys.argv[2] if len(sys.argv) > 2 else "2"
sys.path.insert(0, rec + "/src064/src")
from localsr.core.model_catalog import CATALOG_BY_ID  # noqa: E402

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
for pid, p in recipes["photos"].items():
    src = rec + "/" + p["file"]
    im = Image.open(src).convert("RGB")
    dst = f"{out}/{pid}.webp"
    im.save(dst, lossless=True, quality=100, method=6)
    back = Image.open(dst).convert("RGB")
    assert list(back.getdata()) == list(im.getdata()), "lossless WebP differs from the PNG"
    inputs.append({"id": pid, "name": p["name"], "file": f"{pid}.webp", "width": im.width, "height": im.height,
                   "sha256": sha(dst), "source_png_sha256": sha(src)})

# Runs ---------------------------------------------------------------------------------------
runs, prov_runs, excluded = [], [], []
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
    primary = CATALOG_BY_ID[r["upscaler"]]
    stages = []
    if r["fix"]:
        fm = CATALOG_BY_ID[r["fix"]["model_id"]]
        stages.append({"kind": "restore", "fix": r["fix"]["fix"], "model_id": fm.model_id, "label": label(fm.model_id)})
    stages.append({"kind": "upscale", "model_id": primary.model_id, "label": label(primary.model_id)})
    entry = {
        "id": rid,
        "input": r["photo"],
        "match": {"task": "upscale", "model_id": primary.model_id, "output_scale": r["scale"],
                  "fix_stages": [{"fix": r["fix"]["fix"], "model_id": r["fix"]["model_id"]}] if r["fix"] else []},
        "fixed": {"device": req["device"], "tile_size": req["tile_size"], "halo": req["halo"],
                  "precision": req["precision"], "neural_engine": req["neural_engine"],
                  "output_format": req["output_format"], "enable_face_model": False, "custom_model_path": ""},
        "caption": {"quality": r["quality"], "stages": stages, "scale": r["scale"]},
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
        "id": rid, "photo": photo["name"], "setup": {"quality": r["quality"], "scale": r["scale"],
            "fix": r["fix"], "upscaler": primary.model_id, "task": "Upscale"},
        "model_files": [{"model_id": m, "file": CATALOG_BY_ID[m].filename, "sha256": CATALOG_BY_ID[m].sha256,
                         "bytes": CATALOG_BY_ID[m].size_bytes}
                        for m in ([r["fix"]["model_id"]] if r["fix"] else []) + [primary.model_id]],
        "request_fields_as_sent": {k: v for k, v in req.items() if k not in ("job_id", "image_path", "model_path", "output_path", "scratch_directory", "stages")},
        "stages_as_sent": [{k: v for k, v in s.items() if k != "model_path"} for s in req["stages"]],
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

manifest = {"app_version": "0.6.4-beta", "recorded_on": recorded_on, "inputs": [{k: v for k, v in i.items() if k != "source_png_sha256"} for i in inputs], "runs": runs}
json.dump(manifest, open(out + "/manifest.json", "w"), indent=2, ensure_ascii=False)
json.dump({**manifest, "runs": runs + excluded}, open(out + "/manifest.with-excluded.json", "w"), indent=2, ensure_ascii=False)

handshake = json.load(open(f"{rec}/raw/{prov_runs[0]['id']}/take{take}/meta.json"))["pre_messages"]
json.dump({m["type"]: m["data"] for m in handshake if m["type"] in ("engine_info", "capabilities_info")},
          open(out + "/engine-handshake-m1pro.json", "w"), indent=2)

provenance = {
    "app": "LocalSR 0.6.4-beta (signed macOS build, packaged engine localsr-worker from build/release-0.6.4-beta/LocalSR.app)",
    "machine": mac, "recorded_on": recorded_on,
    "method": json.load(open(rec + "/tools/method.json")) if os.path.exists(rec + "/tools/method.json") else {},
    "inputs": inputs, "runs": prov_runs, "checks_general": checks.get("_general", []),
}
json.dump(provenance, open(out + "/provenance.json", "w"), indent=2, ensure_ascii=False)
print(len(runs), "runs written;", len(excluded), "excluded")
