# localsr.com

The website of [LocalSR](https://github.com/HerRei/local-upscale), served at https://localsr.com/.

The site lives in `localsr/` (see `localsr/README.md`). Every push to `main` runs
`localsr/tools/validate_site.py` and publishes `localsr/` to GitHub Pages
(`.github/workflows/pages.yml`).

The site used to live at `https://herrei.github.io/localsr/` (in the `HerRei.github.io` repository,
whose history up to the move is kept here). GitHub answers old addresses with a 301 to the same path
on localsr.com, which is how installed apps still reach `updates/beta.json`. The app's updater
follows HTTPS redirects only, so "Enforce HTTPS" must stay on in this repository's Pages settings.
