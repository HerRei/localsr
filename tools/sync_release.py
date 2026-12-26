#!/usr/bin/env python3
"""Astro localsr.com: render the release in public/release.json into the site (download rows, parts,
version labels, src/data/release.json, SHA256SUMS). Ported from the old site's localsr/tools/sync_release.py."""

import argparse
import datetime
import html
import json
from pathlib import Path
import re


def megabytes(size_bytes):
    return f"{round(size_bytes / 1_000_000):,} MB"


def sep_size(size_bytes, sep=" · "):
    # Release data always has sizes; preview data made before a release may not, and then no size is shown.
    return f"{sep}{megabytes(size_bytes)}" if size_bytes else ""


def edition_detail(item):
    # Editions too large for one GitHub release file come as parts (or an installer plus engine parts).
    parts = item.get("parts") or []
    engine = item.get("engine_parts") or []
    if not item.get("size_bytes"):
        return f"{len(parts)} parts" if parts else (f"installer and {len(engine)} engine parts" if engine else "")
    if parts:
        return f"{megabytes(item['size_bytes'])} in {len(parts)} parts"
    if engine:
        total = item["size_bytes"] + sum(e["size_bytes"] for e in engine)
        return f"{megabytes(total)}: installer and {len(engine)} engine parts"
    return megabytes(item["size_bytes"])


def check_legacy(item):
    # An available legacy build must have everything a link and a checksum line need.
    if item.get("available") and not (item.get("download_url") and item.get("size_bytes") and item.get("sha256")):
        raise SystemExit(f'{item["id"]}: available but download_url, size_bytes or sha256 is empty')


def legacy_block(item, release, *, direct):
    # Secondary Intel Mac download button at the bottom of the macOS card.
    check_legacy(item)
    if item.get("available"):
        version = html.escape(item.get("version") or release["version"])
        url = html.escape(item["download_url"], quote=True)
        size = item.get("size_bytes")
        btn_label = f"Download Intel .dmg (Labs){sep_size(size)}"
        aria = html.escape(f"{btn_label} for Intel Mac, LocalSR {version}", quote=True)
        return (
            '              <div class="platform-more platform-secondary">'
            "<p>Intel Mac, macOS 14+ (CPU legacy build)</p>"
            f'<a class="btn btn-secondary download-link" data-download="macos-intel" href="{url}" '
            f'aria-label="{aria}">{btn_label}</a>'
            "</div>"
        )
    fallback_href = "#in-080" if direct else "download/#in-080"
    return (
        '              <div class="platform-more platform-secondary">'
        "<p>Intel Mac, macOS 14+ (CPU legacy build, in 0.8.0)</p>"
        f'<a class="btn btn-secondary download-link" data-download="macos-intel" href="{fallback_href}" '
        'aria-label="Download Intel .dmg (Labs) for Intel Mac, coming in LocalSR 0.8.0">'
        "Download Intel .dmg (Labs)</a>"
        "</div>"
    )


def find_legacy(release):
    for item in release.get("archives", []):
        if item.get("legacy") and item["id"] == "macos-intel":
            return item
    return None


def render_intel_note(release):
    # Install note under "On a Mac". Nothing is rendered when release.json has no macos-intel entry.
    item = find_legacy(release)
    if item is None:
        return ""
    check_legacy(item)
    if item.get("available"):
        version = html.escape(item.get("version") or release["version"])
        url = html.escape(item["download_url"], quote=True)
        return ('          <p>On an Intel Mac with macOS 14 or later, take the '
                f'<a href="{url}">Intel build of {version}</a> ({megabytes(item["size_bytes"])}) '
                '<span class="k-tag">Labs</span>. It is a legacy build: it runs on the processor only and uses '
                'PyTorch 2.2.2, the last version for Intel Macs, so newer models and speed features can be '
                'missing. It updates itself like the other builds, and a version can arrive later than on '
                'Apple Silicon. It does not show LocalSR as it is meant to run.</p>\n')
    return ('          <p>On an Intel Mac: the legacy Intel build of '
            f'{html.escape(release["version"])} <span class="k-tag">Labs</span> is in preparation and follows the '
            'Apple Silicon build. It runs on the processor only and uses PyTorch 2.2.2, the last version for '
            'Intel Macs, so newer models and speed features can be missing.</p>\n')


def render_rows(release, *, direct):
    # One panel per platform. The newest available standard build provides the button; other
    # editions of this version (GPU builds) and older versions are listed under it.
    merged = {}
    order = []
    for platform in release["platforms"] + release.get("archives", []):
        pid = platform["id"].split("-")[0]
        if pid not in merged:
            merged[pid] = {"current": None, "older": [], "pending": None}
            order.append(pid)
        entry = merged[pid]
        if platform.get("legacy"):
            # Legacy builds (Intel Mac) never provide the card button; they get one text row under it.
            entry["legacy"] = platform
            continue
        if platform.get("offline"):
            # GPU editions for computers without internet: listed under Offline installers.
            if platform.get("available"):
                entry.setdefault("offline", []).append(platform)
            continue
        if platform.get("available"):
            if entry["current"] is None:
                entry["current"] = platform
            else:
                entry["older"].append(platform)
        else:
            entry["pending"] = platform
    panels = []
    for pid in order:
        entry = merged[pid]
        current = entry["current"]
        pending = entry["pending"]
        source = current if current is not None else (pending or {})
        values = {key: html.escape(str(value), quote=True) for key, value in source.items()}
        name = values.get("name", pid)
        requirements = values.get("requirements", "")
        anchor = f' id="{pid}"' if direct else ""
        size_attr = f' data-size="{megabytes(current["size_bytes"])}"' if current is not None and current.get("size_bytes") else ""
        lines = [
            f'            <article class="platform"{anchor} data-platform="{pid}"{size_attr} aria-labelledby="download-{pid}">',
            f'              <h3 id="download-{pid}">{name}</h3>',
            f'              <p class="platform-req">{requirements}</p>',
        ]
        if current is not None:
            version = html.escape(current.get("version", release["version"]))
            size = current.get("size_bytes")
            parts = current.get("parts") or []
            parts_page = "#parts" if direct else "download/#parts"
            href = parts_page if parts else values["download_url"]
            label = f'Download {values["extension"]}{sep_size(size)}'
            lines.append(f'              <p>{version} · {values["backend"]}</p>')
            lines.append(
                f'              <a class="btn btn-primary download-link" data-download="{values["id"]}" href="{href}" '
                f'aria-label="Download LocalSR {version} for {name}{sep_size(size, ", ")}">{label}</a>'
            )
            more = []
            if entry.get("offline"):
                more.append('<li>The only file you need: after setup, LocalSR offers the faster '
                            'engine for your graphics card and downloads it.</li>')
            for older in entry["older"]:
                if not direct and older.get("version", release["version"]) != current.get("version", release["version"]):
                    continue  # Older versions are listed on the download page only.
                o_label = html.escape(older.get("label") or older.get("version", release["version"]))
                detail = edition_detail(older)
                split = older.get("parts") or older.get("engine_parts")
                o_href = parts_page if split else html.escape(older["download_url"], quote=True)
                more.append(f'<li><a href="{o_href}">{o_label}</a>{" · " + detail if detail else ""}</li>')
            if entry.get("offline"):
                more.append(f'<li><a href="{parts_page}">Offline installers</a> · for a computer without internet</li>')
            if pending is not None:
                more.append(f'<li>{html.escape(pending.get("version", release["version"]))} is in preparation</li>')
            legacy = entry.get("legacy")
            if more and legacy is not None:
                lines.append('              <div class="platform-foot">')
                lines.append(f'                <ul class="platform-more">{"".join(more)}</ul>')
                lines.append(legacy_block(legacy, release, direct=direct))
                lines.append('              </div>')
            elif more:
                lines.append(f'              <ul class="platform-more">{"".join(more)}</ul>')
            elif legacy is not None:
                lines.append(legacy_block(legacy, release, direct=direct))
        else:
            lines.append(f'              <p>{values.get("status", "Not yet available")}</p>')
        lines.append('            </article>')
        panels.append("\n".join(lines))
    return "\n".join(panels)


def render_downloads(release):
    return render_rows(release, direct=False)


def split_editions(release):
    return [
        item for item in release["platforms"] + release.get("archives", [])
        if item.get("available") and (item.get("offline") or item.get("parts") or item.get("engine_parts"))
    ]


def render_parts(release):
    # Editions larger than one GitHub release file (2 GB): every part, and how to use it.
    blocks = []
    for item in sorted(split_editions(release), key=lambda entry: entry["name"]):
        label = html.escape(f'{item["name"]} · {item.get("label") or item["filename"]}')
        name = html.escape(item["filename"])
        rows = []
        if item.get("engine_parts"):
            rows.append((item["download_url"], item["filename"], item["size_bytes"]))
            rows += [(e["url"], e["url"].rsplit("/", 1)[-1], e["size_bytes"]) for e in item["engine_parts"]]
            count = len(item["engine_parts"])
            both = "both" if count == 2 else f"all {count}"
            how = (f'<p>Download the installer and {both} engine parts into one '
                   f'folder, keep their names, and run the installer. It checks each part\'s size and '
                   f'SHA-256 and unpacks the engine itself.</p>')
        elif not item.get("parts"):
            rows.append((item["download_url"], item["filename"], item["size_bytes"]))
            how = '<p>Run the installer. It contains the engine, so nothing is downloaded later.</p>'
        else:
            rows += [(e["url"], e["url"].rsplit("/", 1)[-1], e["size_bytes"]) for e in item["parts"]]
            count = len(item["parts"])
            both = "both" if count == 2 else f"all {count}"
            how = (f'<p>Download {both} parts into one folder, join them, check the '
                   f'result and make it executable:</p>\n'
                   f'          <pre><code>cat {name}.part-* &gt; {name}\n'
                   f'sha256sum {name}   # compare with SHA256SUMS\n'
                   f'chmod +x {name}</code></pre>')
        links = "\n".join(
            f'            <li><a href="{html.escape(url, quote=True)}">{html.escape(file)}</a> '
            f'<span class="quiet">{size / 1_000_000:,.0f} MB</span></li>' if size else
            f'            <li><a href="{html.escape(url, quote=True)}">{html.escape(file)}</a></li>'
            for url, file, size in rows
        )
        blocks.append(
            f'        <h3>{label}</h3>\n'
            f'          {how}\n'
            f'          <ul class="parts-list">\n{links}\n          </ul>'
        )
    return "\n".join(blocks)


PAGES_WITH_VERSION = ("download", "press", "compatibility", "help")


def page_body(path):
    # Pages built from a JSON string (const bodyHtml = "..."); returns (source, match, decoded body).
    source = path.read_text()
    match = re.search(r'const bodyHtml = (".*?");\n', source, re.S)
    if not match:
        raise SystemExit(f"{path}: no bodyHtml string")
    return source, match, json.loads(match.group(1))


def with_body(source, match, body):
    # Keep each page's own JSON style: some pages escape non-ASCII characters (\u00d7), others do not.
    ascii_only = match.group(1).isascii()
    return source[:match.start(1)] + json.dumps(body, ensure_ascii=ascii_only) + source[match.end(1):]


def main():
    # Astro site: public/release.json is the release data (the release tool writes it as
    # localsr/release.json on the old site; see README "Release day"). This copies it to
    # src/data/release.json (home page, footer, download cards), renders the download rows and the
    # parts list into the download page, sets every <span data-version> and writes public/SHA256SUMS.
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    release_text = (root / "public" / "release.json").read_text()
    release = json.loads(release_text)
    outputs = {root / "src" / "data" / "release.json": release_text}

    download = root / "src" / "pages" / "download" / "index.astro"
    source, match, body = page_body(download)
    body, count = re.subn(
        r'(?<=<!-- downloads:start -->\n).*?(?=        <!-- downloads:end -->)',
        render_rows(release, direct=True) + "\n", body, flags=re.S
    )
    if count != 1:
        raise SystemExit("Expected exactly one download block on the download page")
    body, count = re.subn(
        r'(?<=<!-- parts:start -->\n).*?(?=        <!-- parts:end -->)',
        render_parts(release) + "\n", body, flags=re.S
    )
    if count != 1:
        raise SystemExit("Expected exactly one parts block on the download page")
    body, count = re.subn(
        r'(?<=<!-- intel:start -->\n).*?(?=          <!-- intel:end -->)',
        lambda _: render_intel_note(release), body, flags=re.S
    )
    if count != 1:
        raise SystemExit("Expected exactly one intel block on the download page")
    outputs[download] = with_body(source, match, body)

    for name in PAGES_WITH_VERSION:
        page = root / "src" / "pages" / name / "index.astro"
        if page in outputs:
            source, match, body = page_body(page)
            source = outputs[page]
            match = re.search(r'const bodyHtml = (".*?");\n', source, re.S)
            body = json.loads(match.group(1))
        else:
            source, match, body = page_body(page)
        body = re.sub(r'(?<=<span data-version>)[^<]+', release["version"], body)
        outputs[page] = with_body(source, match, body)

    # Release notes: the version and date in the page header.
    notes = root / "src" / "pages" / "release-notes" / "index.astro"
    source, match, body = page_body(notes)
    body = re.sub(r'(?<=<span data-version>)[^<]+', release["version"], body)
    day = datetime.date.fromisoformat(release["date"])
    body, count = re.subn(r'<time data-release-date datetime="[^"]*">[^<]*</time>',
                          f'<time data-release-date datetime="{day.isoformat()}">{day.day} {day:%B %Y}</time>', body)
    if count != 1:
        raise SystemExit("Expected exactly one <time data-release-date> on the release notes page")
    outputs[notes] = with_body(source, match, body)

    artifacts = release["platforms"] + release.get("archives", []) + release.get("sources", [])
    lines = []
    for p in artifacts:
        if not p.get("available") or not p.get("sha256"):
            continue
        lines.append(f'{p["sha256"]}  {p["filename"]}\n')
        for part in (p.get("parts") or []) + (p.get("engine_parts") or []):
            lines.append(f'{part["sha256"]}  {part["url"].rsplit("/", 1)[-1]}\n')
    outputs[root / "public" / "SHA256SUMS"] = "".join(lines)

    stale = [str(path.relative_to(root)) for path, text in outputs.items()
             if not path.exists() or path.read_text() != text]
    if args.check:
        if stale:
            raise SystemExit("Not in step with public/release.json: " + ", ".join(stale)
                             + " (run python3 tools/sync_release.py)")
        print("Download rows, version labels, src/data/release.json and SHA256SUMS match public/release.json")
    else:
        for path, text in outputs.items():
            path.write_text(text)
        print("Updated: " + (", ".join(stale) if stale else "nothing (already in step)"))


if __name__ == "__main__":
    main()
