#!/usr/bin/env node
// Speed test: Lighthouse, mobile and desktop, for the key pages of the site.
//   node tools/speed_test.mjs http://127.0.0.1:8715 [--runs 3] [--out DIR] [--pages home,download] [--modes mobile,desktop]
// Prints one row per page and mode: the median performance score of the runs (and each run's score), the
// accessibility, best-practices and SEO scores, FCP, LCP, TBT, CLS and the total transfer size.
// JSON reports go to --out (default: the system temp folder), never into the repository.
// Needs Node and network access for `npx lighthouse`. Chrome: CHROME_PATH, else Google Chrome in /Applications,
// else Playwright's Chromium in ~/Library/Caches/ms-playwright.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const base = (args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) || 'http://127.0.0.1:8715').replace(/\/$/, '');
const runs = Number(opt('--runs', 3));
const out = opt('--out', join(tmpdir(), 'localsr-speed'));
const PAGES = {
  home: '/', download: '/download/', models: '/models/', compare: '/compare/', guide: '/guide/',
  privacy: '/privacy/', 'release-notes': '/release-notes/', phone: '/phone/',
};
const chosen = opt('--pages', Object.keys(PAGES).join(',')).split(',');
const modes = opt('--modes', 'mobile,desktop').split(',');

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const app = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (existsSync(app)) return app;
  const cache = join(homedir(), 'Library/Caches/ms-playwright');
  if (existsSync(cache)) {
    for (const d of readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse()) {
      const p = join(cache, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
      if (existsSync(p)) return p;
    }
  }
  return undefined; // Lighthouse looks for Chrome itself
}
const chrome = findChrome();
mkdirSync(out, { recursive: true });

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const rows = [];
const table = [];
for (const page of chosen) {
  for (const mode of modes) {
    const results = [];
    for (let r = 0; r < runs; r++) {
      const file = join(out, `${page}-${mode}-${r}.json`);
      const argv = ['-y', 'lighthouse', base + PAGES[page], '--output=json', `--output-path=${file}`, '--quiet',
        '--chrome-flags=--headless=new --no-first-run', ...(mode === 'desktop' ? ['--preset=desktop'] : [])];
      const res = spawnSync('npx', argv, { env: { ...process.env, ...(chrome ? { CHROME_PATH: chrome } : {}) }, encoding: 'utf8' });
      if (res.status !== 0) { console.error(res.stderr); process.exit(1); }
      const j = JSON.parse(readFileSync(file, 'utf8')), a = j.audits, c = j.categories;
      results.push({
        perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100),
        bp: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100),
        fcp: a['first-contentful-paint'].numericValue, lcp: a['largest-contentful-paint'].numericValue,
        tbt: a['total-blocking-time'].numericValue, cls: a['cumulative-layout-shift'].numericValue,
        kb: a['total-byte-weight'].numericValue / 1024,
      });
    }
    const m = (k) => median(results.map((x) => x[k]));
    table.push({ page, mode, perf: m('perf'), runs: results.map((x) => x.perf), a11y: m('a11y'), bp: m('bp'), seo: m('seo'),
      fcp: m('fcp'), lcp: m('lcp'), tbt: m('tbt'), cls: m('cls'), kb: m('kb') });
    rows.push(`${page.padEnd(14)} ${mode.padEnd(8)} ${String(m('perf')).padStart(4)} ${('[' + results.map((x) => x.perf).join(',') + ']').padEnd(12)} ${String(m('a11y')).padStart(4)} ${String(m('bp')).padStart(4)} ${String(m('seo')).padStart(4)} ${(m('fcp') / 1000).toFixed(2).padStart(6)} ${(m('lcp') / 1000).toFixed(2).padStart(6)} ${m('tbt').toFixed(0).padStart(6)} ${m('cls').toFixed(3).padStart(6)} ${m('kb').toFixed(0).padStart(8)}`);
  }
}
writeFileSync(join(out, 'summary.json'), JSON.stringify(table, null, 1));
console.log(`Base ${base}, ${runs} run(s) per cell (median), reports in ${out}`);
console.log('page           mode     perf runs         a11y   bp  seo FCP(s) LCP(s) TBT ms    CLS total KB');
console.log(rows.join('\n'));
