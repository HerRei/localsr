# LocalSR showcase

Published at **https://localsr.com/**. The pages are static HTML with one stylesheet
and two small progressive-enhancement scripts. Download links and content work without JavaScript.

The look follows the desktop app's design language (`desktop/src/styles.css` in the app repository):
neutral dark greys, IBM Plex Sans, 2 px and 4 px corners, and one red (#b3452a) used only on
download buttons. The [design study](../docs/localsr-design-study.md) still
holds the evidence policy; its paper look was replaced in November 2026.

## Files

- `index.html`, `showcase.js`: the home page and its example viewer (real results, a draggable line).
- `styles.css`: the only stylesheet, for every page except the Showcase page.
- `site.js`: on every page: marks the current section under "On this page", keeps table roles for
  tables that stack on phones, closes the small-screen menu.
- `assets/examples/`: the home page examples, cut from real runs; `provenance.json` lists sources,
  crops, models, the computer each ran on, and checksums that `validate_site.py` checks.
- `demo/` (the Showcase page; URL kept): the desktop app's interface replaying one recorded upscale, built into
  `demo/assets/` (the scripted host is in the old HerRei.github.io repository, `tools/localsr-demo/`).
  `demo/host.js` runs before it and keeps the page honest: the list `RECORDED` says which settings have a
  recording, every other upscale shows "Not recorded" and a note, and model comparisons and prompt editing say
  they run in the desktop app. `demo/frame.js` moves the "Guided tour" pill into the line above the app.
  The page layout rules are the "Demo page frame" block in `pages-product.css`.
- `compare/`, `models/which/`: measured comparisons; `compare/compare.js` drives their sliders.
- `guide/`: the user guide the app opens from Help → LocalSR User Guide.
- `models/`: every catalog model in plain words, the license table and the face-model evidence.
- `release-notes/`: public, readable release notes for the current beta.
- `download/`, `support/`, `privacy/`: download page, support, and the privacy page that must
  describe every count the site, the app and the download hosts make.
- `about-the-image/`: where each example comes from, how it was prepared and which model made it.
- `release.json`: authoritative application release metadata.
- `SHA256SUMS`: installer checksums generated from that metadata.
- `assets/image-provenance.json`: exact model/source/output provenance.
- `assets/fonts/`: IBM Plex Sans (the app's own unmodified variable file, and the italic converted
  to WOFF2 without other changes), IBM Plex Mono, and their SIL Open Font License notices. DM Sans
  and Newsreader belong to the earlier design and are no longer used.
- `tools/`: release synchronizer and reproducible image preparation.

## The redesigned home page (branch `redesign/pro-070`)

`index.html` uses `pro.css` and `pro.js` and its own images in `assets/pro/` (sources and checksums in
`assets/pro/provenance.json`). Every other page still uses `styles.css` and `site.js`. `showcase.js`
is no longer loaded by the home page; it and its test stay until the old design is removed.

A block for something that is planned, unfinished or lacks its proof is marked
`data-feature="…" data-state="held" data-hold="<reason>" hidden`. A held block contains no picture.
On localhost, `?preview=held` shows held blocks with their reason as a label. To ship one, set
`data-state="shipped"`, remove `hidden` and `data-hold`, add the real result and its provenance entry.

Before publishing, `python3 localsr/tools/validate_site.py --publish` must pass. It refuses held
blocks, fonts loaded from Google, placeholder links and the preview ribbon.

## Shipping the 0.7.0 pages

The new site went live on localsr.com on 29.11.2026, before 0.7.0 (it was the branch
`redesign/pro-070` in the old HerRei.github.io repository, merged here as c5f0baf). Until 0.7.0 is
released it shows v0.6.3-beta: everything that exists only in 0.7.0 sits in held blocks, and commit
f71fb33 took the rest off the home page (the How you use it section with the 0.7.0 window
pictures, the seven New in 0.7 cards and the half-precision figure). On release day, on `main` in
this repository (pushing `main` publishes the site):

0. `git revert f71fb33` to bring those home page parts back.
1. Update `release.json` and `updates/beta.json` as described under "Updating the app release" and
   "Publishing an app update", then run `python3 localsr/tools/sync_release.py`.
2. Show the 0.7.0 blocks (macOS `sed`):

   ```sh
   grep -rl 'data-state="held"' localsr --include='*.html' | xargs sed -i '' -E \
     's/ data-state="held" data-hold="(In 0\.7\.0[^"]*|Held until 0\.7\.0 is released)" hidden/ data-state="shipped"/g'
   ```

3. Models page: remove `"held": true` from the Background group in `localsr/models/notes.json`,
   export the catalogue from the released tag with
   `python3 localsr/tools/export_models.py <LocalSR checkout at the tag>`, then run
   `python3 localsr/tools/build_models.py`.
4. Press page: its 0.7.0 block lists the three window pictures as links, because a held block may not
   contain a picture. Show them as pictures and take the two older window pictures out.
5. The window pictures on the home page (`assets/pro/app-070-dark*.webp`) were made from the
   candidate's interface code with a stand-in for the engine, as `assets/pro/provenance.json` says.
   Replace them with captures of the released app when there is one, and update their entries.
6. Run `python3 localsr/tools/build_sitemap.py`, so `sitemap.xml` carries the release day's dates.
7. All five must pass: `python3 localsr/tools/validate_site.py --publish`,
   `python3 localsr/tools/sync_release.py --check`, `python3 localsr/tools/build_models.py --check`,
   `python3 localsr/tools/build_sitemap.py --check` and `node --test localsr/tests/pro.test.cjs`.
8. Merge the branch into `main` and push. That publishes the site, so it needs the owner's go.

## Search engines

Every page has a canonical link to its own address on `https://localsr.com/`; redirect stubs
(`support/`, `whats-new/`, `models/guide/`) point theirs at the page that replaced them. A new page
needs a title that says what it does in the words people search with (for example "AI upscaler",
"upscale video", "restore old photos"), a description and a canonical link. Then run
`python3 localsr/tools/build_sitemap.py`: it writes `sitemap.xml` from those canonical links and
leaves out stubs and `noindex` pages. Google Search Console (domain property `localsr.com`) and Bing
Webmaster Tools show the searches that lead to the site.

## Updating the app release

Update `release.json` with verified release asset names, sizes, checksums, platform
requirements, and the version. Public downloads use
`https://github.com/HerRei/local-upscale/releases/download/<tag>/<file>`. The Mac
mini keeps a copy at `https://downloads.hermesr.duckdns.org/releases/<tag>/<file>`
(through the Infomaniak VPS and WireGuard), which the site does not link.
Stage files under `/mnt/hdd/localsr-downloads/staging/`, verify their sizes and
SHA-256 hashes, and install them under `public/releases/<tag>/` before publishing
any website or updater URL. Then run:

```sh
python3 localsr/tools/sync_release.py
python3 localsr/tools/sync_release.py --check
```

The script updates the download rows, version labels, and checksums. Update the displayed release
date and prose in `index.html` and `release-notes/index.html` to match actual release acceptance.
Refresh social-preview text when the version changes. Do not carry forward claims about a new
backend, signing, or physical testing without release evidence.

## Visit counting

Every page loads `count.js`, which sends
`GET https://macmini-ci.tail34a4e0.ts.net/hit?p=<page path>&r=<external referrer host>&d=<phone|tablet|desktop>[&c=<tag>]`
to the LocalSR stats collector on the Mac mini (the same Caddy host that serves `/releases/`). `c` is the
lowercase `?ref=` or `?utm_source=` tag of the visited link. Clicks on named buttons send
`GET .../hit?e=<button>&w=<page path>`: `download-<os>`, `store-ios`, `store-android`, `get-app`,
`header-download`, `share-link`, `which-file`, `github`, `film-chapter`, `faq-<n>`, or the value of a
`data-count` attribute (lowercase letters, digits, dashes, at most 40). Add `data-count="<name>"` to
count a new button; the collector's dashboard lists clicks per button and page. It skips
Do Not Track, Global Privacy Control, and anything not served from `https://localsr.com` (or the old `https://herrei.github.io/localsr/` address).
The server keeps only daily totals; see `privacy/index.html` for the public description, which must
change whenever the counting changes. `tools/validate_site.py` fails if a page lacks the script.

## Reproducing the image

Use LocalSR's Python environment with its verified Quick Start model already installed:

```sh
/path/to/LocalSR/.venv/bin/python localsr/tools/prepare_demo.py --localsr /path/to/LocalSR
```

The optional `--source` argument reuses a local copy of the source photograph; `--device mps`
uses Apple Silicon. Results can differ slightly across numerical backends. The committed
provenance records the device and precision used for the published example. The lossless
comparison assets are actual inference output, not the high-resolution source or CSS filters.

## Speed test

`node localsr/tools/speed_test.mjs <base URL> [--runs 3] [--out DIR] [--pages home,download]` runs Lighthouse
(performance only, mobile and desktop) on home, download, models, phone, guide and compare and prints
score, FCP, LCP, TBT, CLS and total transfer size per page and mode. Reports go to `--out`
(default: the system temp folder), never into the repository. With `--runs` above 1 the table shows
the median. Needs Node, Google Chrome (set `CHROME_PATH` if it is not in /Applications) and network
access for `npx lighthouse`.

Measure through a server that compresses, as GitHub Pages does: `npx -y serve -l 8715 <worktree root>`, then
`node localsr/tools/speed_test.mjs http://127.0.0.1:8715`. `python3 -m http.server` sends everything
uncompressed, so its transfer sizes and times are worse than the real site's. Scores move by a few
points between runs; compare tables made with the same server, run count and machine load.

Smaller copies of the large pictures (the home wall, the app window, the Models bridge, the phone
pictures) live in `r/` folders next to each original and are offered through `srcset`.
`python3 localsr/tools/make_variants.py` makes them from the spec table at the top of the script,
adds `srcset`/`sizes` and the provenance entries. Run it after replacing or adding such a picture;
`--check` shows whether anything is out of date.

## Validation and publication

Run these checks, then the portfolio's existing checks documented in the root README:

```sh
python3 localsr/tools/validate_site.py
node --check localsr/showcase.js
node --test localsr/tests/
```

The Pages repository publishes
from the root of `main`. Website releases use a `localsr-site-v…` tag to distinguish them from
application releases. There is no separate hosting service or build framework.

## Publishing an app update

Installed LocalSR apps (v0.1.0-beta and later) check
`https://herrei.github.io/localsr/updates/<channel>.json` at launch; GitHub Pages answers with a
301 to `https://localsr.com/updates/<channel>.json`, and the app follows HTTPS redirects only, so
"Enforce HTTPS" must stay on for this repository. The Beta
channel reads `updates/beta.json`; Stable reads `updates/stable.json` and ignores
pre-releases.

1. Build, sign and notarize the new version in the LocalSR repository
   (`build/release-<version>/release_macos.sh`). It also writes the signed
   `.app.tar.gz` update archive, its `.sig`, the source bundle and `release.json`.
2. Publish every installer, source bundle, update archive, signature, engine manifest and part, `.sha256`
   file and `SHA256SUMS` as assets of the GitHub release `v<version>`, and copy them to the Mac mini under
   `/mnt/hdd/localsr-downloads/public/releases/v<version>/`. Both the download page and updater must use `https://github.com/HerRei/local-upscale/releases/download/v<version>/`.
3. Edit `updates/beta.json`: raise `version`, update `notes` and `pub_date`, and
   in `platforms["darwin-aarch64-mps-native"]` set the new `url`, the contents of
   the `.sig` file as `signature`, and the `localsr` contract (`engine_id`, `size`,
   `unpacked_size`, `sha256` from the release's `release.json` and `SHA256SUMS`).
4. Update `release.json` for the download page, run `python3 tools/sync_release.py`
   and `python3 tools/validate_site.py`, then commit and push.

Apps pick the update up the next time they start. Never publish a feed entry
before the exact files it names are uploaded and downloadable.
