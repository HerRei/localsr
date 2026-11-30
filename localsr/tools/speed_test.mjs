#!/usr/bin/env node
// Speed test: Lighthouse (performance only), mobile and desktop, for the key pages of the site.
//   node localsr/tools/speed_test.mjs http://127.0.0.1:8715 [--runs 1] [--out DIR] [--pages home,download]
// Prints one table row per page and mode: score, FCP, LCP, TBT, CLS and the total transfer size.
// JSON reports go to --out (default: the system temp folder, outside the repository).
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const base = (args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) || 'http://127.0.0.1:8715').replace(/\/$/, '');
const runs = Number(opt('--runs', 1));
const out = opt('--out', join(tmpdir(), 'localsr-speed'));
const PAGES = { home: '/localsr/', download: '/localsr/download/', models: '/localsr/models/', phone: '/localsr/phone/', guide: '/localsr/guide/', compare: '/localsr/compare/', showcase: '/localsr/showcase/' };
const chosen = (opt('--pages', Object.keys(PAGES).join(','))).split(',');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
mkdirSync(out, { recursive: true });

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const rows = [];
for (const page of chosen) {
  for (const mode of ['mobile', 'desktop']) {
    const results = [];
    for (let r = 0; r < runs; r++) {
      const file = join(out, `${page}-${mode}-${r}.json`);
      const argv = ['-y', 'lighthouse', base + PAGES[page], '--only-categories=performance', '--output=json', `--output-path=${file}`, '--quiet',
        `--chrome-flags=--headless=new`, ...(mode === 'desktop' ? ['--preset=desktop'] : [])];
      const res = spawnSync('npx', argv, { env: { ...process.env, CHROME_PATH: chrome }, encoding: 'utf8' });
      if (res.status !== 0) { console.error(res.stderr); process.exit(1); }
      const j = JSON.parse(readFileSync(file, 'utf8')), a = j.audits;
      results.push({ score: Math.round(j.categories.performance.score * 100), fcp: a['first-contentful-paint'].numericValue, lcp: a['largest-contentful-paint'].numericValue,
        tbt: a['total-blocking-time'].numericValue, cls: a['cumulative-layout-shift'].numericValue, kb: a['total-byte-weight'].numericValue / 1024 });
    }
    const m = (k) => median(results.map((x) => x[k]));
    rows.push(`${page.padEnd(9)} ${mode.padEnd(8)} ${String(m('score')).padStart(5)} ${(m('fcp') / 1000).toFixed(2).padStart(7)} ${(m('lcp') / 1000).toFixed(2).padStart(7)} ${m('tbt').toFixed(0).padStart(7)} ${m('cls').toFixed(3).padStart(6)} ${m('kb').toFixed(0).padStart(8)}`);
  }
}
console.log(`Base ${base}, ${runs} run(s) per cell (median), reports in ${out}`);
console.log('page      mode     score  FCP(s)  LCP(s) TBT(ms)    CLS  total KB');
console.log(rows.join('\n'));
