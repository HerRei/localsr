#!/usr/bin/env python3
"""Validate the static site's documents, destinations, downloads, and asset provenance."""

from collections import Counter
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = []
        self.refs = []
        self.h1_count = 0
        self.images = []
        self.buttons = []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if tag == "h1":
            self.h1_count += 1
        for attribute in ("href", "src", "data-before", "data-after"):
            if attribute in attrs:
                self.refs.append(attrs[attribute])
        # Comparison selects name the image each choice loads.
        if tag == "option" and attrs.get("value", "").endswith((".webp", ".png", ".jpg")):
            self.refs.append(attrs["value"])
        if tag == "img":
            self.images.append(attrs)
        if tag == "button":
            self.buttons.append(attrs)


class FeatureScan(HTMLParser):
    """Blocks marked data-feature, their state, and the pictures inside them."""

    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}

    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.features = []
        self.feed(text)

    def owner(self):
        for _, feature in reversed(self.stack):
            if feature is not None:
                return feature
        return None

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        feature = None
        if "data-feature" in attrs:
            feature = {"name": attrs["data-feature"], "state": attrs.get("data-state", ""), "hidden": "hidden" in attrs, "images": []}
            self.features.append(feature)
        inside = feature or self.owner()
        if tag == "img" and inside is not None:
            inside["images"].append(attrs.get("src", ""))
        if tag not in self.VOID:
            self.stack.append((tag, feature))

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index][0] == tag:
                del self.stack[index:]
                break


RUN_FIELDS = ("id", "input", "match", "fixed", "apply", "caption", "output", "events", "seconds", "device_label", "worker")


def check_showcase(site, check):
    """The Showcase page: every manifest file exists and matches its checksum, every run is complete."""
    folder = site / "showcase" / "media"
    manifest = json.loads((folder / "manifest.json").read_text())
    check(not manifest.get("dev"), "showcase/media/manifest.json is a development fixture (dev: true), not a recording")
    inputs = {i["id"]: i for i in manifest["inputs"]}
    for item in list(manifest["inputs"]) + [r["output"] for r in manifest["runs"]]:
        file = folder / item["file"]
        check(file.is_file() and hashlib.sha256(file.read_bytes()).hexdigest() == item["sha256"], f"Showcase file missing or changed: {item['file']}")
    provenance = folder / "provenance.json"
    check(provenance.is_file(), "showcase/media/provenance.json is missing")
    prov_runs = {r["id"]: r for r in json.loads(provenance.read_text()).get("runs", [])} if provenance.is_file() else {}
    for run in manifest["runs"]:
        check(all(field in run for field in RUN_FIELDS), f"Showcase run {run.get('id')} lacks fields of the manifest format")
        check(run["input"] in inputs, f"Showcase run {run['id']}: unknown input")
        events = folder / run["events"]
        if events.is_file():
            data = json.loads(events.read_text())
            check(bool(data) and data[-1]["type"] == "job_completed", f"Showcase run {run['id']}: events do not end in job_completed")
            check(not any("/Users/" in json.dumps(e["data"]) for e in data), f"Showcase run {run['id']}: a local path in the events")
        else:
            check(False, f"Showcase run file missing: {run['events']}")
        if prov_runs:
            check(run["id"] in prov_runs, f"Showcase run {run['id']} is not in provenance.json")
    page = (site / "showcase" / "index.html").read_text()
    bundle = next((site / "showcase" / "assets").glob("showcase-*.js"), None)
    check(bundle is not None and manifest["app_version"] in bundle.read_text(), "Showcase: the manifest's app_version is not the built bundle's")
    check("../count.js" in page, "Showcase page does not load count.js")
    check(f"Recorded runs · <span data-runs-count>{len(manifest['runs'])}</span>" in page, "Showcase page: the run count in the line differs from the manifest (rebuild with finish_page.py)")
    stub = (site / "demo" / "index.html").read_text()
    check('rel="canonical" href="https://localsr.com/showcase/"' in stub and "url=https://localsr.com/showcase/" in stub, "demo/ must redirect to showcase/")
    for needle in ("Guided tour", "/Users/", "missing from this build", "Loading the Best model"):
        check(needle not in page, f"Showcase page contains forbidden text: {needle}")
    release = json.loads((site / "release.json").read_text())["version"].lstrip("v")
    if tuple(map(int, re.findall(r"\d+", release)[:3])) > tuple(map(int, re.findall(r"\d+", manifest["app_version"])[:3])):
        print(f"warning: the showcase runs are from {manifest['app_version']}, the release is {release} (the ? note says so)")


def main():
    publish = "--publish" in sys.argv[1:]
    site = Path(__file__).resolve().parents[1]
    repository = site.parent
    documents = {path.resolve(): Document(path) for path in site.rglob("*.html")}
    failures = []

    def check(condition, message):
        if not condition:
            failures.append(message)

    counter = site / "count.js"
    check(counter.is_file(), "Missing visit counter script count.js")
    for path, doc in documents.items():
        check(
            any(counter == (path.parent / urlsplit(ref).path).resolve() for ref in doc.refs if ref.endswith("count.js")),
            f"{path}: missing visit counter script count.js",
        )
        check(doc.h1_count == 1, f"{path.name}: expected one main heading")
        check(all(count == 1 for count in Counter(doc.ids).values()), f"{path}: duplicate IDs")
        check(all("alt" in image and image.get("width") and image.get("height") for image in doc.images), f"{path}: missing image alternatives/dimensions")
        check(all(button.get("type") == "button" for button in doc.buttons), f"{path}: untyped buttons")
        check('<html lang="en">' in path.read_text(), f"{path}: missing language")
        for reference in doc.refs:
            url = urlsplit(reference)
            if url.scheme or url.netloc:
                check(url.scheme in ("https", "mailto"), f"Unexpected external scheme: {reference}")
                continue
            resolved = ((repository if url.path.startswith("/") else path.parent) / unquote(url.path.lstrip("/"))).resolve() if url.path else path
            if resolved.is_dir():
                resolved = resolved / "index.html"
            check(resolved.exists(), f"{path}: missing destination {reference}")
            if url.fragment and resolved.exists() and resolved.suffix == ".html":
                target = documents.get(resolved) or Document(resolved)
                check(unquote(url.fragment) in target.ids, f"{path}: missing anchor {reference}")

    css = (site / "styles.css").read_text()
    for reference in re.findall(r'url\(["\']?([^"\')]+)', css):
        if reference.startswith("data:"):
            continue
        check((site / reference).is_file(), f"Missing stylesheet asset: {reference}")
    examples = json.loads((site / "assets/examples/provenance.json").read_text())
    for filename, expected in examples["files_sha256"].items():
        file = site / "assets/examples" / filename
        check(file.is_file() and hashlib.sha256(file.read_bytes()).hexdigest() == expected, f"Example image changed: {filename}")

    provenance = json.loads((site / "assets/image-provenance.json").read_text())
    for filename, expected in provenance["assets"].items():
        file = site / "assets" / filename
        check(hashlib.sha256(file.read_bytes()).hexdigest() == expected, f"Image evidence changed: {filename}")
    check(provenance["input_dimensions"] == [480, 240], "Unexpected comparison input")
    check(provenance["output_dimensions"] == [1920, 960], "Unexpected comparison result")
    check(provenance["model_id"] == "span_photo_x4", "Comparison model mismatch")
    check(not re.search(r'filter\s*:\s*blur', css), "Comparison must not add synthetic blur")
    check('@media(prefers-reduced-motion:reduce)' in css, "Missing reduced-motion support")

    pro_css = (site / "pro.css").read_text()
    for reference in re.findall(r'url\(["\']?([^"\')]+)', pro_css):
        if reference.startswith("data:"):
            continue
        check((site / reference).is_file(), f"Missing stylesheet asset: {reference}")
    check(not re.search(r'filter\s*:\s*blur', pro_css), "The home page must not add synthetic blur")
    check("prefers-reduced-motion" in pro_css, "pro.css: missing reduced-motion support")

    pro = json.loads((site / "assets/pro/provenance.json").read_text())
    pro_images = {entry["file"]: entry for entry in pro["images"]}
    for filename, entry in pro_images.items():
        file = site / "assets/pro" / filename
        check(file.is_file() and hashlib.sha256(file.read_bytes()).hexdigest() == entry["sha256"], f"Home page image changed: {filename}")
        required = ("role", "source", "derived", "photo") + (("task", "model", "run") if entry.get("role") == "result" else ())
        check(all(entry.get(key) for key in required), f"Home page image lacks provenance fields: {filename}")
    for image in documents[(site / "index.html").resolve()].images:
        source = image.get("src", "")
        if source.startswith("assets/pro/"):
            check(source.removeprefix("assets/pro/") in pro_images, f"Home page image without provenance: {source}")

    for path in documents:
        text = path.read_text()
        names = []
        for feature in FeatureScan(text).features:
            names.append(feature["name"])
            check(feature["state"] in ("held", "shipped"), f"{path}: feature {feature['name']} needs data-state held or shipped")
            if feature["state"] == "held":
                check(feature["hidden"], f"{path}: held feature {feature['name']} must carry the hidden attribute")
                check(not feature["images"], f"{path}: held feature {feature['name']} must not contain a picture")
                check(not publish, f"{path}: held feature {feature['name']} must be shipped or removed before publishing")
            else:
                check(not feature["hidden"], f"{path}: shipped feature {feature['name']} must not be hidden")
        check(len(names) == len(set(names)), f"{path}: duplicate data-feature names")
        if publish:
            check("fonts.googleapis.com" not in text and "fonts.gstatic.com" not in text, f"{path}: fonts must be self-hosted before publishing")
            check("data-todo" not in text, f"{path}: placeholder link left in the page")
            check("data-ribbon" not in text, f"{path}: remove the preview ribbon before publishing")
            check("data-held-container" not in text, f"{path}: remove the empty held list before publishing")

    release = json.loads((site / "release.json").read_text())
    download_host = urlsplit(release["download_host"]).netloc
    for artifact in release["platforms"] + release.get("archives", []) + release.get("sources", []):
        if not artifact.get("available"):
            continue
        urls = [] if artifact.get("parts") else [artifact.get("download_url", "")]
        urls += [part["url"] for part in artifact.get("parts", []) + artifact.get("engine_parts", [])]
        for url in urls:
            check(urlsplit(url).netloc == download_host, f"Download bypasses the configured host: {url}")
    beta = json.loads((site / "updates/beta.json").read_text())
    check(beta["version"] == release["version"].removeprefix("v"), "Updater and download page versions differ")
    for platform in beta.get("platforms", {}).values():
        urls = [platform["url"]]
        engine = platform.get("localsr", {}).get("engine", {})
        if engine:
            urls += [engine["manifest"]["url"]] + [part["url"] for part in engine["parts"]]
        for url in urls:
            check(urlsplit(url).netloc == download_host, f"Updater bypasses the configured host: {url}")
    check({p["id"] for p in release["platforms"]} == {"macos", "windows", "linux"}, "Incomplete platform selection")
    for platform in release["platforms"] + release.get("archives", []):
        if not platform.get("available"):
            continue
        check(re.fullmatch(r"[a-f0-9]{64}", platform["sha256"]), "Invalid release checksum")
        check(platform.get("version", release["version"]) in platform["filename"], "Installer version mismatch")
        check(platform["size_bytes"] > 0, "Missing installer size")
        url = platform.get("download_url")
        if platform.get("available"):
            check(bool(url) and urlsplit(url).scheme == "https", "Available artifact requires HTTPS")
            if platform.get("parts"):
                # Split downloads link the release page; every part must be the named file's.
                split_name = platform["filename"]
            else:
                check(bool(url) and unquote(urlsplit(url).path).endswith("/" + platform["filename"]), "Download filename mismatch")
                # An installer whose engine ships beside it as parts (Windows CUDA).
                split_name = re.sub(r"\.exe$", "", platform["filename"]) + ".engine.tar.gz"
            for part in (platform.get("parts") or []) + (platform.get("engine_parts") or []):
                check(urlsplit(part["url"]).scheme == "https", "Download part requires HTTPS")
                check(re.search(r"/" + re.escape(split_name) + r"\.part-\d{4}$", unquote(urlsplit(part["url"]).path)) is not None, "Download part filename mismatch")
                check(re.fullmatch(r"[a-f0-9]{64}", part["sha256"]) is not None and part["size_bytes"] > 0, "Download part needs its size and checksum")
        else:
            check(not url, "Unavailable artifact must not advertise a download URL")
    check_showcase(site, check)
    subprocess.run([sys.executable, str(site / "tools/sync_release.py"), "--check"], check=True)

    if failures:
        raise SystemExit("\n".join(failures))
    print(f"Validated {len(documents)} HTML pages, all local links/assets, image provenance, accessibility structure, and release destinations")


if __name__ == "__main__":
    main()
