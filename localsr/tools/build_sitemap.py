#!/usr/bin/env python3
"""Write sitemap.xml and robots.txt for localsr.com from the pages themselves.

A page is listed when its canonical link points at its own address and it has
no robots noindex. Redirect stubs (support/, whats-new/, models/guide/) point
their canonical elsewhere, so they stay out. lastmod is the date of the page's
last commit. Run with --check to fail when the files on disk are out of date.
"""

import argparse
from pathlib import Path
import re
import subprocess
import sys

BASE = "https://localsr.com/"
ROOT = Path(__file__).resolve().parents[1]
SKIP = {"updates", "tools", "tests", "assets", "vendor", "docs"}
ROBOTS = f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n"


def last_commit_date(path):
    out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", str(path)],
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    return out or None


def pages():
    for page in sorted(ROOT.rglob("index.html")):
        rel = page.relative_to(ROOT).as_posix()
        if rel.split("/")[0] in SKIP:
            continue
        text = page.read_text()
        if re.search(r'<meta name="robots" content="[^"]*noindex', text):
            continue
        own = BASE + rel[: -len("index.html")]
        canonical = re.search(r'<link rel="canonical" href="([^"]*)"', text)
        if not canonical:
            sys.exit(f"{rel}: no canonical link")
        if canonical.group(1) != own:
            continue
        yield own, last_commit_date(page)


def sitemap():
    rows = []
    for loc, date in sorted(pages()):
        lastmod = f"<lastmod>{date}</lastmod>" if date else ""
        rows.append(f"  <url><loc>{loc}</loc>{lastmod}</url>")
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + "\n".join(rows) + "\n</urlset>\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail if sitemap.xml or robots.txt is stale")
    args = parser.parse_args()
    wanted = {ROOT / "sitemap.xml": sitemap(), ROOT / "robots.txt": ROBOTS}
    stale = [p.name for p, body in wanted.items() if not p.exists() or p.read_text() != body]
    if args.check:
        if stale:
            sys.exit("stale: " + ", ".join(stale) + " (run tools/build_sitemap.py)")
        print("sitemap.xml and robots.txt are current")
        return
    for path, body in wanted.items():
        path.write_text(body)
    print(f"wrote sitemap.xml ({wanted[ROOT / 'sitemap.xml'].count('<url>')} pages) and robots.txt")


if __name__ == "__main__":
    main()
