# LocalSR Showcase tools

Not published (this folder is outside `localsr/`). The page is `localsr/showcase/`; its README section is in
`localsr/README.md` ("Showcase"). The idea in one line: the settings are free, only recorded setups play, and the
page says which is which before the click.

| Path | What |
|---|---|
| `src/showcase/host.ts` | The scripted desktop host (on `@tauri-apps/api/mocks`). An explicit case for every command the interface calls; plays the events recorded for a run and nothing else. |
| `src/showcase/manifest.ts` | Manifest types, matching, nearest run, the one caption grammar. |
| `src/showcase/layer.ts`, `layer.css` | The two controls in the top line, popovers and notes, the "Not recorded" button state, the fixed edit prompt, the live region, the Fit guard, the drop handler. |
| `src/showcase/snapshot-m1pro.json` | Engine and capabilities from the real handshake of the 0.6.4 worker on the recording Mac. |
| `showcase.html`, `vite.showcase.config.ts`, `build.sh`, `finish_page.py` | The build. `build.sh <checkout> [ref]` archives the interface from a LocalSR checkout (read only), adds `src/showcase/`, builds, and `finish_page.py` writes `localsr/showcase/index.html` + `assets/` and runs `apply_chrome.py`. |
| `ingest.py` | Installs a folder of recordings into `localsr/showcase/media/`, checks checksums, cuts the detail pair. |
| `capture.mjs` | Clicks every recorded setup through the real controls and writes what the interface saved into the manifest as `apply`; reports a run that the setup does not match. |
| `make_about.py` | Writes the "Showcase" section of `about-the-image/`. |
| `record/` | The recording session's scripts: `record_runs.py` (one real job request per run against the packaged worker), `make_media.py` (inputs, WebP results, run files, manifest, provenance), `recipes.json`, `method.json`, `checks.json`. |
| `dev_fixtures.py` | Test fixtures that are not recordings (`"dev": true`; `validate_site.py` refuses them). |
| `tests/` | Playwright (Chromium, WebKit, Firefox) in `showcase.spec.mjs`; `localsr/tests/showcase.test.cjs` needs no browser. |

## Everyday commands

```sh
tools/showcase/build.sh ~/Projects/LocalSR/LocalSR-064-rel v0.6.4-beta   # rebuild the page
python3 tools/showcase/ingest.py <recording folder>                      # new recordings
node tools/showcase/capture.mjs                                          # apply entries (page must be served)
python3 tools/showcase/make_about.py && python3 localsr/tools/build_sitemap.py
npx -y serve -l 8715 localsr &                                           # then, in tools/showcase:
npm ci && npx playwright install chromium webkit firefox && npx playwright test
```

A run recorded later (the prompt edit, E-L) is added to the published media instead of redoing every run:
`record_runs.py <worker> <rec_dir> <take> E-L` (one `edit_job_request` against the packaged engine, with the
model bundle already downloaded), then `make_media.py <rec_dir> 2 --base localsr/showcase/media` writes the old
media plus the new run (and the published `provenance.json` with the run appended) into `<rec_dir>/out`, and
`ingest.py <rec_dir>/out` installs it.

Order for new recordings: `ingest.py`, `build.sh` (the page text counts the runs), `capture.mjs`,
`make_about.py`, `validate_site.py`, the tests.

## Rules the code keeps

- The manifest is the only source for what a run is. Nothing about a run is written anywhere else.
- A model counts as installed exactly when a recording uses it.
- Playback is the recorded worker events: `log` lines are not in the run files, engine messages that read as work
  on the visitor's computer (reading, preparing, loading, time limits) are filtered at playback, nothing is added.
- `halo` is recorded but never compared (it follows the model, and Run N models sends the larger of two values).
- The page never disables a control. Only the main button changes, to "Not recorded".
