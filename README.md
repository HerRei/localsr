# localsr.com

The website of [LocalSR](https://github.com/HerRei/local-upscale), served at https://localsr.com/.
It is an [Astro](https://astro.build/) site: pages in `src/pages/`, data in `src/data/`, files served
as they are (update feed, release data, pictures) in `public/`. Every push to `main` runs
`npm run check` and `npm run build` and publishes `dist/` to GitHub Pages
(`.github/workflows/pages.yml`).

```sh
npm ci
npm run dev      # http://127.0.0.1:4331/
npm run build    # writes dist/
```

Installed apps look for updates at `https://localsr.com/updates/beta.json` (older apps at
`https://herrei.github.io/localsr/updates/beta.json`, which GitHub answers with a 301 to localsr.com).
The app's updater follows HTTPS redirects only, so "Enforce HTTPS" must stay on in this repository's
Pages settings.

## Release data

`public/release.json` holds the current release: version, date and every download with its size and
SHA-256. `python3 tools/sync_release.py` renders it into the site: the download rows and the list of
split files on the download page, every `<span data-version>`, the version and date at the top of the
release notes, `src/data/release.json` (home page, footer and download cards) and `public/SHA256SUMS`.
`python3 tools/sync_release.py --check` fails when anything is out of step.

## Release day (0.7.0)

The release tool (`LocalSR-internal/tools/localsr_release.py`) still writes the old site's layout:
`localsr/release.json`, `localsr/updates/beta.json` and pages under `localsr/` on `main`. So the order is:

1. Run the release tool as before, on `main` with the old site. It commits "LocalSR v0.7.0-beta" there
   and pushes, so the old site and the update feed carry 0.7.0 first.
2. In this branch, take the release data from that commit and render it:

   ```sh
   git fetch origin
   git show origin/main:localsr/release.json > public/release.json
   git show origin/main:localsr/updates/beta.json > public/updates/beta.json
   python3 tools/sync_release.py && python3 tools/sync_release.py --check
   npm run check && npm run build
   ```

   Check that `dist/updates/beta.json` names 0.7.0 and that the download buttons on `dist/download/`
   point at `releases/download/v0.7.0-beta/`.
3. Merge `main` into this branch. Git reports the files under `localsr/` as changed there and deleted
   here: keep them deleted (`git rm -r localsr`).
4. Before publishing, check that `LICENSE`, `LICENSE-EXCEPTIONS` and `mobile/LICENSE` exist on `main` of
   HerRei/local-upscale with the AGPL 0.7.0 text: the terms, phone and release-notes pages link to them.
   Install the update-check counter that keeps no hash (app repo `packaging/hosting/stats/`, branch
   `stats/anon-ping`) at the same time, because the privacy page describes it.
5. Merge this branch into `main` and push. That publishes the new site, so it needs the owner's go.
6. Within a few minutes, check `https://localsr.com/updates/beta.json` (0.7.0, unchanged signatures)
   and one download link per platform.

After 0.7.0 the release tool must learn this layout (`public/release.json`, `public/updates/beta.json`,
`python3 tools/sync_release.py`) before the next release.

Still open after the release: the window pictures under `public/assets/pro/app-070-dark*.webp` were
made before the release from the interface code with a stand-in engine (see the press page); replace
them with captures of the released app.

## Models page

`src/data/modelsLibrary.ts` is generated. Facts (sizes, hashes, licences, memory) come from the app's
catalogues: `python3 tools/models/export_models.py <LocalSR app checkout>` writes
`tools/models/catalog.json`. What each model is for and where it runs is hand-written in
`tools/models/notes.json`. `python3 tools/build_models.py` writes the page data (it refuses a catalogue
entry without a note); `--check` fails when they are out of step. Copy both JSON files to
`public/models/` as well, where they are served. On release day, export from the released tag.

## Rights

The text, design and code of this website are © Hermes Reisner, all rights reserved; the repository
is public so the site can be built and checked, not as a licence to reuse it. The photos and videos
belong to the photographers and creators named on the site (see `/about-the-image/`) and are shown
with their permission or under the licence named there. No licence of LocalSR covers them. The
LocalSR app has its own licence in its own repository.
