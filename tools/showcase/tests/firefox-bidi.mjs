// Firefox, through WebDriver BiDi with the installed Firefox (puppeteer-core), for machines where Playwright's
// own Firefox build does not start. Covers the per-run recordings, flow F1, the menu, layout and the phone first
// screen. usage: node tests/firefox-bidi.mjs   (needs puppeteer-core resolvable from here; page served on :8715)
import puppeteer from 'puppeteer-core';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(readFileSync(process.env.SHOWCASE_MANIFEST || join(here, '../../../localsr/showcase/media/manifest.json'), 'utf8'));
const BASE = process.env.SHOWCASE_BASE || 'http://localhost:8715';
const SHOTS = process.env.SHOWCASE_SHOTS || join(here, '../test-results/shots');
mkdirSync(SHOTS, { recursive: true });
const FIREFOX = process.env.FIREFOX || '/Applications/Firefox.app/Contents/MacOS/firefox';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const ok = (cond, msg) => {
  if (!cond) {
    failed += 1;
    console.log('FAIL', msg);
  } else console.log('ok  ', msg);
};

const browser = await puppeteer.launch({ browser: 'firefox', executablePath: FIREFOX, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800 });
const open = async () => {
  await page.goto(BASE + '/showcase/');
  await page.waitForSelector('.app-shell');
  await page.waitForFunction(() => window.__showcase?.status().title !== 'Ready');
};
const status = () =>
  page.evaluate(() => ({ title: document.querySelector('.status-bar strong')?.textContent ?? '', detail: document.querySelector('.status-bar .status-detail')?.textContent ?? '' }));
const clickText = (selector, text, exact = true) =>
  page.evaluate(
    (s, t, e) => {
      const el = [...document.querySelectorAll(s)].find((x) => (e ? x.textContent.trim() === t : x.textContent.trim().startsWith(t)));
      if (!el) throw new Error(`no ${s} "${t}"`);
      el.click();
    },
    selector,
    text,
    exact,
  );
const FIX = { noise: 'Noise' };
const YOUR = 'section[aria-label="Your image"]';
async function setUp(run) {
  const input = manifest.inputs.find((i) => i.id === run.input);
  await clickText('.media-select', input.name, false);
  await page.click('.recipe-grid button.quick');
  for (const chip of await page.$$(`${YOUR} button[aria-pressed="true"]`)) await chip.click();
  const q = (run.caption.quality || '').toLowerCase();
  if (q === 'best') await page.click('.recipe-grid button.best');
  for (const s of run.match.fix_stages || []) await clickText(`${YOUR} button`, FIX[s.fix]);
  await clickText(`${YOUR} [role="radio"], ${YOUR} button`, `${run.match.output_scale}×`);
  if (q !== 'quick' && q !== 'best') {
    await page.click('button[aria-label="Change the upscaler"]');
    await clickText('.row', run.caption.stages.at(-1).label, false);
    await page.evaluate(() => {
      const el = [...document.querySelectorAll('button')].find((x) => /Use .*for this job|Use for this job|Use this model/i.test(x.textContent));
      if (!el) throw new Error('no use button');
      el.click();
    });
  }
  await wait(200);
}
const quality = (r) => (r.caption.quality || '').toLowerCase();
const caption = (r) =>
  `${{ quick: 'Quick', best: 'Best' }[quality(r)] || 'Your pick'} · ${r.caption.stages
    .slice(0, -1)
    .map((s) => 'Noise: ' + s.label + ' → ')
    .join('')}${r.caption.stages.at(-1).label} · ${r.match.output_scale}×`;

await open();
for (const run of manifest.runs.filter((r) => r.match.task === 'upscale')) {
  await setUp(run);
  const before = await status();
  ok(before.title === 'Recorded run' && before.detail.includes(caption(run)), `${run.id}: before the click "${before.title}"`);
  await page.click('.status-bar .start');
  for (let i = 0; i < 80 && (await status()).title !== 'Recorded result'; i += 1) await wait(500);
  const end = await status();
  const srcs = await page.evaluate(() => [...document.querySelectorAll('.canvas-well img')].map((i) => i.currentSrc));
  ok(end.title === 'Recorded result' && end.detail.includes(`${run.output.width} × ${run.output.height}`) && srcs.some((s) => s.endsWith(run.output.file)), `${run.id}: result and picture`);
}
// F1
await open();
await clickText('.media-select', 'landskron.png', false);
await page.click('.recipe-grid button.best');
await clickText(`${YOUR} button`, 'Noise');
await clickText(`${YOUR} [role="radio"], ${YOUR} button`, '2×');
await wait(300);
const f1 = await status();
ok(f1.title === 'Not recorded' && f1.detail === 'Noise was recorded on ceiling.png, not on this photo.', 'F1: reason before the click');
await page.click('.status-bar .start.scope-one');
await wait(400);
ok(await page.evaluate(() => getComputedStyle(document.querySelector('#sc-note')).display !== 'none' && document.querySelector('#sc-note').innerText.includes('Download LocalSR')), 'F1: note opens');
await page.screenshot({ path: join(SHOTS, 'firefox-not-recorded.png') });
await page.keyboard.press('Escape');
await page.click('#sc-runs-btn');
await wait(300);
await page.screenshot({ path: join(SHOTS, 'firefox-menu.png') });
await clickText('#sc-runs-list button', 'Best, 4×', false);
for (let i = 0; i < 40 && (await status()).title !== 'Recorded result'; i += 1) await wait(500);
ok((await status()).detail.includes('RealPLKSR'), 'menu entry plays Best, 4×');
for (const [w, h] of [[1440, 900], [1280, 800], [1000, 650]]) {
  await page.setViewport({ width: w, height: h });
  await wait(500);
  const m = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: innerWidth,
    ih: innerHeight,
    app: document.querySelector('#app').getBoundingClientRect().height,
    line: document.querySelector('.sc-line').getBoundingClientRect().height,
    start: document.querySelector('.status-bar .start').getBoundingClientRect().bottom,
    stage: document.querySelector('.canvas-well').getBoundingClientRect().height,
  }));
  ok(m.sw <= m.iw, `${w}x${h}: no horizontal scroll`);
  ok(Math.abs(m.app - Math.max(w >= 920 ? 520 : 560, m.ih - 57 - m.line)) <= 1.5, `${w}x${h}: frame height ${m.app.toFixed(1)}`);
  if (w === 1000) ok(m.start <= m.ih && m.stage >= 300, '1000x650: button on the first screen, stage ' + m.stage.toFixed(0));
  await page.screenshot({ path: join(SHOTS, `firefox-first-${w}.png`) });
}
await page.setViewport({ width: 390, height: 844, hasTouch: true });
const requests = [];
page.on('request', (r) => requests.push(r.url()));
await page.goto(BASE + '/showcase/');
await page.waitForSelector('.sc-front');
await wait(800);
ok(!requests.some((u) => /assets\/showcase-.*\.(js|css)/.test(u)), '390: no bundle before "Open the desktop window"');
const ph = await page.evaluate(() => ({
  sw: document.documentElement.scrollWidth,
  iw: innerWidth,
  ih: innerHeight,
  open: document.querySelector('#sc-open').getBoundingClientRect().bottom,
  cap: document.querySelector('.sc-pair figcaption').getBoundingClientRect().bottom,
}));
ok(ph.sw <= ph.iw && ph.open <= ph.ih && ph.cap <= ph.ih, '390: first screen holds the pair, caption and buttons');
await page.screenshot({ path: join(SHOTS, 'firefox-first-390.png') });
const al = await page.evaluate(async () => {
  const [a, b] = [...document.querySelectorAll('.sc-slider img')];
  const bmp = async (img) => createImageBitmap(await (await fetch(img.currentSrc)).blob());
    const [ba, bb] = await Promise.all([bmp(a), bmp(b)]);
  const grab = (img) => { const c = document.createElement('canvas'); c.width = 100; c.height = 56; const g = c.getContext('2d', { willReadFrequently: true }); g.filter = 'blur(2px)'; g.drawImage(img, 0, 0, 100, 56); return g.getImageData(0, 0, 100, 56).data; };
  const A = grab(ba), B = grab(bb); let best = null;
  for (let dx = -4; dx <= 4; dx += 1) for (let dy = -4; dy <= 4; dy += 1) { let s = 0, n = 0; for (let y = 6; y < 50; y += 1) for (let x = 6; x < 94; x += 1) { const i = (y * 100 + x) * 4, j = ((y + dy) * 100 + (x + dx)) * 4; s += Math.abs(A[i] - B[j]) + Math.abs(A[i + 1] - B[j + 1]) + Math.abs(A[i + 2] - B[j + 2]); n += 3; } if (!best || s / n < best.m) best = { dx, dy, m: s / n }; }
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  return { dx: best.dx, dy: best.dy, same: JSON.stringify(ra) === JSON.stringify(rb) };
});
ok(al.dx === 0 && al.dy === 0 && al.same, '390: slider halves aligned');
await page.click('#sc-open');
await page.waitForSelector('.app-shell');
await wait(600);
ok((await page.evaluate(() => document.querySelector('#app').getBoundingClientRect().height)) >= 560, '390: frame at least 560 px after opening');
await page.screenshot({ path: join(SHOTS, 'firefox-opened-390.png') });
ok((await page.evaluate(() => window.__showcaseUnhandled)).length === 0, 'no unhandled host commands');
const stub = await (await fetch(BASE + '/demo/')).text();
ok(stub.includes('<link rel="canonical" href="https://localsr.com/showcase/">') && stub.includes('http-equiv="refresh" content="0; url=https://localsr.com/showcase/"') && stub.includes('<a href="https://localsr.com/showcase/">localsr.com/showcase/</a>'), 'demo/ stub: canonical, meta refresh, visible link');
await page.goto(BASE + '/demo/').catch(() => {});
await wait(4000);
ok(/localsr\.com\/showcase/.test(page.url()), 'demo/ refreshes to the showcase address (' + page.url() + ')');
await browser.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
