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
# One name per page. These lists are the only place a navigation label is written.
NAV = [("", "Overview"), ("models/", "Models"), ("guide/", "Docs"), ("help/", "Help"), ("phone/", "Mobile app")]
MORE = [("download/", "Download"), ("compatibility/", "System requirements"), ("release-notes/", "Release notes"), ("showcase/", "Showcase"), ("privacy/", "Privacy")]
FOOT = [
    ("Product", [("", "Overview"), ("download/", "Download"), ("phone/", "Mobile app"), ("showcase/", "Showcase"), ("compatibility/", "System requirements"), ("release-notes/", "Release notes")]),
    ("Docs", [("guide/", "User guide"), ("guide/edit/", "Edit with a prompt"), ("guide/video/", "Video"), ("models/", "Models"), ("models/which/", "Choose a model"), ("models/localsr/", "LocalSR’s own models"), ("help/#custom-model", "Add your own model"), ("about-the-image/", "About the examples")]),
    ("Help", [("help/#troubleshooting", "Troubleshooting"), ("help/#support", "Report a problem"), ("download/#verify", "Verify a download"), ("compare/", "LocalSR vs Upscayl")]),
    ("Project", [(GITHUB, "Source on GitHub"), ("privacy/", "Privacy"), ("terms/", "Terms and licence"), ("press/", "Press")]),
]
# Which header item is marked on a page that is not itself in the header.
PARENT = {"models/which/": "models/", "models/guide/": "models/", "compatibility/": "guide/", "release-notes/": "guide/",
          "whats-new/": "guide/", "whats-new/0.4/": "guide/", "support/": "help/", "demo/": "", "showcase/": "", "compare/": "", "about-the-image/": ""}
# Which extra stylesheet a page loads on top of pro-pages.css.
GROUP = {"download": "product", "models": "product", "compare": "product", "phone": "product", "showcase": "product"}
# Where a page sends the reader next, for pages that do not end with their own "Next" row.
NEXT = {
    "download/": [("guide/#first-image", "Your first image", "The user guide, from the first photo on."), ("compatibility/", "System requirements", "Graphics cards, engines and fixes."), ("release-notes/", "Release notes", "What changed in each version.")],
    "models/": [("models/which/", "Choose a model", "Measured results by kind of damage."), ("models/localsr/", "LocalSR’s own models", "How Photo S and Photo M were trained and tested."), ("help/#custom-model", "Add your own model", "Load a model file from disk.")],
    "models/localsr/": [("models/", "Models", "Everything LocalSR can run."), ("models/which/", "Choose a model", "Measured results by kind of damage."), ("download/", "Download", "Get LocalSR.")],
    "guide/edit/": [("guide/", "User guide", "From the first photo on."), ("models/", "Models", "The edit models and their licences."), ("help/#troubleshooting", "Troubleshooting", "When something goes wrong.")],
    "guide/video/": [("guide/", "User guide", "From the first photo on."), ("compatibility/", "System requirements", "Graphics cards, engines and memory."), ("help/#troubleshooting", "Troubleshooting", "When something goes wrong.")],
    "models/which/": [("models/", "Models", "What each model does, and its licence."), ("help/#custom-model", "Add your own model", "Load a model file from disk."), ("download/", "Download", "Get LocalSR.")],
    "compare/": [("download/", "Download", "Get LocalSR."), ("models/which/", "Choose a model", "Measured results by kind of damage."), ("about-the-image/", "About the examples", "Where every picture comes from.")],
    "phone/": [("", "LocalSR for desktop", "The full app for macOS, Windows and Linux."), ("privacy/", "Privacy", "What leaves your device."), ("help/", "Help", "Problems and bug reports.")],
    "privacy/": [("guide/#updates", "Updates and privacy settings", "Where the switches are in the app."), ("terms/", "Terms and licence", "What you may do with LocalSR."), ("download/", "Download", "Get LocalSR.")],
    "terms/": [("models/#licenses", "Model licences", "Each model keeps its own licence."), ("privacy/", "Privacy", "What leaves your computer."), ("download/", "Download", "Get LocalSR.")],
    "press/": [("download/", "Download", "The current version for all three systems."), ("about-the-image/", "About the examples", "Where every picture comes from."), ("phone/", "Mobile app", "LocalSR on iPhone and Android.")],
}


def current(here):
    """The header item to mark: the page itself, or its parent."""
    if here in PARENT:
        return PARENT[here]
    return here.split("/")[0] + "/" if here else ""


def link(up, here, path, label, cls=""):
    href = path if path.startswith("http") else up + path
    current = ' aria-current="page"' if path and not path.startswith("http") and here == path else ""
    return f'<a{(" class=" + chr(34) + cls + chr(34)) if cls else ""} href="{href or "./"}"{current}>{label}</a>'


def nav_link(up, top, path, label, cls=""):
    """A header link; the home item is current only on the pages that belong to it."""
    href = (up + path) or "./"
    mark = ' aria-current="page"' if top is not None and path == top else ""
    return f'<a{(" class=" + chr(34) + cls + chr(34)) if cls else ""} href="{href}"{mark}>{label}</a>'


def next_row(up, here):
    cards = "".join(f'<a class="pn-card" href="{(up + p) or "./"}"><span class="pn-title">{t}</span><span class="pn-desc">{d}</span></a>' for p, t, d in NEXT[here])
    return f'<nav class="pn" aria-label="Next"><span class="pn-label">Next</span><div class="pn-grid">{cards}</div></nav>'


THEME_WORDS = '<span class="mt-dark">Dark appearance</span><span class="mt-light">Light appearance</span>'


def menu(main, more, theme):
    """The small-screen menu: the main pages, the other pages, and on phones the appearance switch."""
    return (f'<summary><span class="m-open">Menu</span><span class="m-close">Close</span></summary>'
            f'<nav aria-label="Main, small screens"><div class="menu-main">{main}</div><div class="menu-more">{more}</div>{theme}</nav>')


def home_header():
    nav = "".join(nav_link("", "", p, t, "nav-a") for p, t in NAV)
    main = "".join(nav_link("", None, p, t) for p, t in NAV)
    more = "".join(nav_link("", None, p, t) for p, t in MORE) + f'<a href="{GITHUB}">GitHub</a>'
    theme = f'<button type="button" class="menu-theme" data-theme-toggle aria-label="Switch to dark appearance">{MOON}{SUN}{THEME_WORDS}</button>'
    return (f'<div class="hdr-bar over-film" data-hdr>\n  <header class="wrap hdr">\n    <a class="brand" href="./" aria-label="LocalSR home">{LOGO}<span>LocalSR</span></a>\n'
            f'    <nav class="main-nav" aria-label="Main">{nav}</nav>\n    <div class="hdr-end">\n      <a class="nav-a gh-link" href="{GITHUB}">GitHub</a>\n'
            f'      <button type="button" class="iconbtn hdr-theme" data-theme-toggle aria-label="Switch to dark appearance">{MOON}{SUN}</button>\n'
            f'      <a class="btn btn-secondary hdr-dl" href="#download">Download</a>\n'
            f'      <a class="btn btn-primary hdr-app" href="#mobile">Get the app</a>\n'
            f'      <details class="hdr-menu">{menu(main, more, theme)}</details>\n    </div>\n  </header>\n</div>')


def home_footer():
    def a(path, label):
        href = path if path.startswith("http") else (path or "./")
        return f'<a class="foot-a" href="{href}">{label}</a>'
    cols = "".join(f'<nav class="foot-col" aria-label="{title}"><span class="ty-label faint">{title}</span>' + "".join(a(p, t) for p, t in items) + "</nav>" for title, items in FOOT)
    return (f'<footer class="sf-tint foot">\n    <div class="wrap">\n      <div class="foot-grid">\n        <div style="display: flex; flex-direction: column; gap: 10px">'
            f'<span class="brand">{LOGO}<span>LocalSR</span></span><p class="ty-small faint">Free AI image and video upscaler, on your computer.</p></div>\n        {cols}\n      </div>\n'
            f'      <div class="foot-bottom ty-small faint num"><span>LocalSR <span data-version>v0.0.0</span> · MIT licence</span>'
            f'<span>A project by <a href="https://hermesreisner.com/">Hermes Reisner</a></span></div>\n    </div>\n  </footer>')


def header(up, here):
    top = current(here)
    nav = "".join(nav_link(up, top, p, t) for p, t in NAV)
    dl_current = ' aria-current="page"' if here == "download/" else ""
    main = "".join(link(up, here, p, t) for p, t in NAV)
    more = "".join(link(up, here, p, t) for p, t in MORE) + f'<a href="{GITHUB}">GitHub</a>'
    theme = f'<button type="button" class="menu-theme" data-theme-toggle aria-label="Switch between light and dark" hidden>{MOON}{SUN}{THEME_WORDS}</button>'
    app = "#get-title" if here == "phone/" else f"{up}phone/"
    return (f'<header class="ph">\n  <div class="wrap ph-row">\n    <a class="ph-brand" href="{up}" aria-label="LocalSR home">{LOGO}<span>LocalSR</span></a>\n'
            f'    <nav class="ph-nav" aria-label="Main">{nav}</nav>\n    <div class="ph-end">\n      <a class="ph-quiet" href="{GITHUB}">GitHub</a>\n'
            f'      <button type="button" class="ph-theme" data-theme-toggle aria-label="Switch between light and dark" hidden>{MOON}{SUN}</button>\n'
            f'      <a class="ph-dl" href="{up}download/"{dl_current}>Download</a>\n'
            f'      <a class="ph-dl ph-app" href="{app}">Get the app</a>\n'
            f'      <details class="ph-menu">{menu(main, more, theme)}</details>\n    </div>\n  </div>\n</header>')


def footer(up, here):
    cols = "".join(f'<nav class="pf-col" aria-label="{title}"><span class="pf-h">{title}</span>' + "".join(link(up, here, p, t) for p, t in items) + "</nav>" for title, items in FOOT)
    return (f'<footer class="pf">\n  <div class="wrap">\n    <div class="pf-grid">\n      <div class="pf-brand"><span class="ph-brand">{LOGO}<span>LocalSR</span></span>'
            f'<p>Free AI image and video upscaler, on your computer.</p></div>\n      {cols}\n    </div>\n'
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
        if here in NEXT:
            row = block("next", next_row(up, here))
            marked_next = re.compile(r"<!-- chrome:next:start -->.*?<!-- chrome:next:end -->", re.S)
            if marked_next.search(text):
                text = marked_next.sub(lambda _m: row, text, count=1)
            else:
                text = text.replace("</main>", row + "\n</main>", 1)
        if not has_footer and here == "showcase/":
            text = text.replace("</body>", block("footer", footer(up, here)) + "\n</body>", 1)
            has_footer = True
        page.write_text(text)
        done.append(f"{here}{'' if has_header else ' (no header)'}{'' if has_footer else ' (no footer)'}")
    home = SITE / "index.html"
    text = home.read_text()
    version = re.search(r"<span data-version>([^<]+)</span>", text).group(1)
    text, ok_h = put(text, "header", home_header(), re.compile(r'<header class="wrap hdr[^"]*">.*?</header>', re.S))
    text, ok_f = put(text, "footer", home_footer().replace("v0.0.0", version), re.compile(r'<footer class="sf-tint foot">.*?</footer>', re.S))
    assert ok_h and ok_f, "home header or footer not found"
    home.write_text(text)
    done.append("home")
    print(f"Frame written to {len(done)} pages: " + ", ".join(done))


if __name__ == "__main__":
    main()
