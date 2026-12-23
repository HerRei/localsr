#!/usr/bin/env python3
"""Search check over the built site (dist/), offline. Run after `npm run build`:

    python3 tools/seo_check.py            # checks dist/
    python3 tools/seo_check.py --strict   # length warnings count as failures too

Fails when a page that is not a redirect has:
  - no title or description, or the same title or description as another page;
  - no canonical link, or one that is not https://localsr.com/<its own path>;
  - a robots noindex while the sitemap lists it, or is missing from the sitemap without noindex;
  - not exactly one h1 outside dialogs, or a heading that skips a level;
  - an image without an alt attribute;
  - no Open Graph title, description, url and image;
  - JSON-LD that does not parse;
  - an internal link, picture or #anchor that does not exist in dist/.
Warns when a title is outside 30-65 characters or a description outside 70-165.
"""
import json, os, re, sys
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlparse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist')
SITE = 'https://localsr.com'
strict = '--strict' in sys.argv


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.heads, self.imgs, self.refs, self.ld, self.ids = [], [], [], [], set()
        self.meta, self.canonical, self.title = {}, None, ''
        self._ld = None; self._title = False; self._dialog = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'): self.ids.add(a['id'])
        if tag == 'a' and a.get('name'): self.ids.add(a['name'])
        if tag == 'dialog': self._dialog += 1
        if re.fullmatch(r'h[1-6]', tag): self.heads.append((int(tag[1]), self._dialog > 0))
        if tag == 'img': self.imgs.append(a)
        if tag == 'meta':
            key = a.get('name') or a.get('property')
            if key: self.meta.setdefault(key, []).append(a.get('content') or '')
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonical = a.get('href'); return
        if tag == 'script' and a.get('type') == 'application/ld+json': self._ld = ''
        if tag == 'title': self._title = True
        for k in ('href', 'src', 'poster'):
            if a.get(k): self.refs.append(a[k])
        for k in ('srcset', 'imagesrcset'):
            for part in (a.get(k) or '').split(','):
                u = part.strip().split(' ')[0]
                if u: self.refs.append(u)

    def handle_endtag(self, tag):
        if tag == 'dialog': self._dialog -= 1
        if tag == 'script' and self._ld is not None: self.ld.append(self._ld); self._ld = None
        if tag == 'title': self._title = False

    def handle_data(self, data):
        if self._ld is not None: self._ld += data
        if self._title: self.title += data


def main():
    root = os.path.abspath(ROOT)
    pages = {}
    for dp, _, fs in os.walk(root):
        for f in fs:
            if f.endswith('.html'):
                path = os.path.join(dp, f)
                text = open(path, encoding='utf-8').read()
                p = Page(); p.feed(text); p.redirect = 'http-equiv="refresh"' in text
                pages[path] = p

    sitemap = set()
    for f in os.listdir(root):
        if re.fullmatch(r'sitemap-\d+\.xml', f):
            sitemap |= set(re.findall(r'<loc>([^<]+)</loc>', open(os.path.join(root, f)).read()))
    if not sitemap: print('FAIL no sitemap-N.xml in dist/'); return 1

    fails, warns = [], []
    titles, descs = {}, {}
    for path, p in sorted(pages.items()):
        rel = '/' + os.path.relpath(path, root).replace('\\', '/')
        url_path = rel[:-len('index.html')] if rel.endswith('index.html') else rel
        own = SITE + url_path
        # internal references, also on redirect pages
        for ref in p.refs:
            if ref.startswith(('mailto:', 'tel:', 'data:', 'javascript:', 'blob:')): continue
            u = urlparse(urljoin(own, ref))
            if u.netloc and u.netloc != 'localsr.com': continue
            target = os.path.join(root, unquote(u.path).lstrip('/'))
            if u.path.endswith('/'): target = os.path.join(target, 'index.html')
            if not os.path.exists(target):
                fails.append(f'{url_path}: broken link {ref}'); continue
            if u.fragment and target.endswith('.html') and u.fragment != 'top':
                tp = pages.get(target)
                if tp and unquote(u.fragment) not in tp.ids:
                    fails.append(f'{url_path}: no #{u.fragment} on {u.path}')
        if p.redirect or not path.endswith('index.html'):
            continue
        t = p.title.strip(); d = (p.meta.get('description') or [''])[0].strip()
        noindex = any('noindex' in r for r in p.meta.get('robots', []))
        if not t: fails.append(f'{url_path}: no title')
        if not d: fails.append(f'{url_path}: no description')
        titles.setdefault(t, []).append(url_path); descs.setdefault(d, []).append(url_path)
        if p.canonical != own: fails.append(f'{url_path}: canonical {p.canonical!r}, expected {own}')
        if noindex and own in sitemap: fails.append(f'{url_path}: noindex but listed in the sitemap')
        if not noindex and own not in sitemap: fails.append(f'{url_path}: indexable but missing from the sitemap')
        h1 = sum(1 for lvl, dlg in p.heads if lvl == 1 and not dlg)
        if h1 != 1: fails.append(f'{url_path}: {h1} h1 elements')
        prev = 0
        for lvl, dlg in p.heads:
            if dlg: continue
            if prev and lvl > prev + 1: fails.append(f'{url_path}: heading skips from h{prev} to h{lvl}')
            prev = lvl
        for img in p.imgs:
            if 'alt' not in img: fails.append(f'{url_path}: image without alt {img.get("src")}')
        for k in ('og:title', 'og:description', 'og:url', 'og:image'):
            if not p.meta.get(k): fails.append(f'{url_path}: no {k}')
        for blob in p.ld:
            try: json.loads(blob)
            except ValueError as e: fails.append(f'{url_path}: JSON-LD does not parse ({e})')
        if t and not 30 <= len(t) <= 65: warns.append(f'{url_path}: title has {len(t)} characters')
        if d and not 70 <= len(d) <= 165: warns.append(f'{url_path}: description has {len(d)} characters')
    for t, ps in titles.items():
        if t and len(ps) > 1: fails.append(f'same title on {ps}: {t}')
    for d, ps in descs.items():
        if d and len(ps) > 1: fails.append(f'same description on {ps}')
    for u in sorted(sitemap):
        f = os.path.join(root, urlparse(u).path.lstrip('/'), 'index.html')
        if not os.path.exists(f): fails.append(f'sitemap lists a missing page {u}')

    for w in warns: print('warn', w)
    for f in fails: print('FAIL', f)
    n = len(fails) + (len(warns) if strict else 0)
    print(f'{len(pages)} pages, {len(sitemap)} in the sitemap: {len(fails)} failures, {len(warns)} warnings')
    return 1 if n else 0


if __name__ == '__main__':
    sys.exit(main())
