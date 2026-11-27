#!/usr/bin/env python3
"""Write the shared header, footer and head links into every sub-page.

The home page (index.html) has its own header and footer in pro.css. Every other page keeps its own content
and gets the same frame from here, between `chrome:` markers. Run it again after changing the frame or adding
a page; it is idempotent. Pages without a header (redirects) only get the head links.
    python3 localsr/tools/apply_chrome.py
"""
from pathlib import Path
import re

SITE = Path(__file__).resolve().parent.parent
LOGO = ('<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" '
        'd="M3.5 9.5v-6h6M14.5 3.5h6v6M20.5 14.5v6h-6M9.5 20.5h-6v-6"/><rect x="9.25" y="9.25" width="5.5" height="5.5" rx="1" fill="currentColor"/></svg>')
MOON = '<svg class="ic-moon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
SUN = '<svg class="ic-sun" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>'
GITHUB = "https://github.com/HerRei/local-upscale"
NAV = [("", "Desktop app"), ("phone/", "Mobile app"), ("models/", "Models"), ("guide/", "Guide"), ("help/", "Help")]
MORE = [("download/", "Download"), ("demo/", "Try it in your browser"), ("compatibility/", "Compatibility"), ("release-notes/", "Release notes")]
FOOT = [
    ("Get LocalSR", [("download/", "Download"), ("phone/", "Mobile app"), ("demo/", "Try it in your browser"), ("release-notes/", "Release notes"), ("SHA256SUMS", "Checksums"), (GITHUB, "Source on GitHub")]),
    ("Docs", [("help/", "Help"), ("guide/", "User guide"), ("models/", "Models"), ("models/which/", "Which model for which photo"), ("compatibility/", "Compatibility"), ("help/#custom-model", "Add your own model"), ("compare/", "LocalSR vs Upscayl")]),
    ("About", [("support/", "Support"), ("privacy/", "Privacy"), ("terms/", "Terms"), ("press/", "Press"), ("about-the-image/", "About the examples")]),
]
# Which extra stylesheet a page loads on top of pro-pages.css.
GROUP = {"download": "product", "models": "product", "compare": "product", "phone": "product", "demo": "product"}


def link(up, here, path, label, cls=""):
    href = path if path.startswith("http") else up + path
    current = ' aria-current="page"' if path and not path.startswith("http") and here == path else ""
    return f'<a{(" class=" + chr(34) + cls + chr(34)) if cls else ""} href="{href or "./"}"{current}>{label}</a>'


def header(up, here):
    top = here.split("/")[0] + "/" if here else ""
    nav = "".join(link(up, top, p, t) for p, t in NAV)
    more = "".join(link(up, here, p, t) for p, t in NAV + MORE) + f'<a href="{GITHUB}">GitHub</a>'
    return (f'<header class="ph">\n  <div class="wrap ph-row">\n    <a class="ph-brand" href="{up}" aria-label="LocalSR home">{LOGO}<span>LocalSR</span></a>\n'
            f'    <nav class="ph-nav" aria-label="Main">{nav}</nav>\n    <div class="ph-end">\n      <a class="ph-quiet" href="{GITHUB}">GitHub</a>\n'
            f'      <button type="button" class="ph-theme" data-theme-toggle aria-label="Switch between light and dark" hidden>{MOON}{SUN}</button>\n'
            f'      <a class="ph-dl" href="{up}download/">Download</a>\n'
            f'      <details class="ph-menu"><summary>Menu</summary><nav aria-label="Main, small screens">{more}</nav></details>\n    </div>\n  </div>\n</header>')


def footer(up, here):
    cols = "".join(f'<nav class="pf-col" aria-label="{title}"><span class="pf-h">{title}</span>' + "".join(link(up, here, p, t) for p, t in items) + "</nav>" for title, items in FOOT)
    return (f'<footer class="pf">\n  <div class="wrap">\n    <div class="pf-grid">\n      <div class="pf-brand"><span class="ph-brand">{LOGO}<span>LocalSR</span></span>'
            f'<p>Image and video restoration, on your computer.</p></div>\n      {cols}\n    </div>\n'
            f'    <div class="pf-bottom"><span>LocalSR · MIT licence</span><span>A project by <a href="https://hermesreisner.com/">Hermes Reisner</a></span></div>\n  </div>\n</footer>')


def block(name, body):
    return f"<!-- chrome:{name}:start -->\n{body}\n<!-- chrome:{name}:end -->"


def put(text, name, body, first_time):
    marked = re.compile(rf"<!-- chrome:{name}:start -->.*?<!-- chrome:{name}:end -->", re.S)
    if marked.search(text):
        return marked.sub(lambda _m: block(name, body), text, count=1), True
    if first_time is None:
        return text, False
    new, count = first_time.subn(lambda _m: block(name, body), text, count=1)
    return new, bool(count)


def main():
    done = []
    for page in sorted(SITE.glob("*/index.html")) + sorted(SITE.glob("*/*/index.html")):
        here = page.parent.relative_to(SITE).as_posix() + "/"
        up = "../" * here.count("/")
        text = page.read_text()
        text = re.sub(r'<link rel="stylesheet" href="(?:\.\./)+pro-bridge\.css"\s*/?>\n?', "", text)
        group = GROUP.get(here.split("/")[0], "docs")
        head = (f'<link rel="stylesheet" href="{up}pro-pages.css"><link rel="stylesheet" href="{up}pages-{group}.css">'
                f'<script src="{up}pro-chrome.js" defer></script>')
        marked = re.compile(r"<!-- chrome:head:start -->.*?<!-- chrome:head:end -->", re.S)
        if marked.search(text):
            text = marked.sub(lambda _m: block("head", head), text, count=1)
        else:
            text = text.replace("</head>", block("head", head) + "\n</head>", 1)
        text = text.replace('<meta name="color-scheme" content="dark">', '<meta name="color-scheme" content="light dark">')
        text, has_header = put(text, "header", header(up, here), re.compile(r'<header class="site-header">.*?</header>', re.S))
        text, has_footer = put(text, "footer", footer(up, here), re.compile(r'<footer class="site-footer">.*?</footer>', re.S))
        page.write_text(text)
        done.append(f"{here}{'' if has_header else ' (no header)'}{'' if has_footer else ' (no footer)'}")
    print(f"Frame written to {len(done)} pages: " + ", ".join(done))


if __name__ == "__main__":
    main()
