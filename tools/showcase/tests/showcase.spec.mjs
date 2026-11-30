import { test, expect } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { openShowcase, setUp, status, mainButton, pickPhoto, setSize, toggleFix, section } from './ui.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(readFileSync(join(here, '../../../localsr/showcase/media/manifest.json'), 'utf8'));
const SHOTS = process.env.SHOWCASE_SHOTS || join(here, '../test-results/shots');
mkdirSync(SHOTS, { recursive: true });
const FORBIDDEN = [/\/Users\//, /0\.6\.0/, /0\.2\.1/, /Download[^.]{0,40} then /, /missing from this build/, /Guided tour/, /Loading the Best model/];
const run = (id) => manifest.runs.find((r) => r.id === id);
const hasRun = (...ids) => ids.every(run);

async function noForbidden(page) {
  const text = await page.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[title],[aria-label],[alt]')].map((e) => `${e.title} ${e.getAttribute('aria-label')} ${e.getAttribute('alt')}`).join(' '));
  for (const re of FORBIDDEN) expect(text, String(re)).not.toMatch(re);
}

/** Press the main button and wait for the run to end. */
async function play(page, id) {
  const r = run(id);
  await mainButton(page).click();
  await expect(page.locator('[role="progressbar"][aria-label="Job progress"]')).toBeVisible({ timeout: 5000 }).catch(() => {});
  await expect.poll(async () => (await status(page)).title, { timeout: 40000 }).toBe('Recorded result');
  return r;
}

const caption = (r) => {
  const up = r.caption.stages.at(-1).label;
  const fixes = r.caption.stages.slice(0, -1).map((s) => ({ noise: 'Noise' }[s.fix] + ': ' + s.label));
  const q = { quick: 'Quick', best: 'Best' }[(r.caption.quality || '').toLowerCase()] || 'Your pick';
  return `${q} · ${fixes.length ? fixes.join(', ') + ' → ' : ''}${up} · ${r.match.output_scale}×`;
};

test.describe('recordings', () => {
  for (const r of manifest.runs.filter((x) => x.match.task === 'upscale')) {
    test(`plays ${r.id}`, async ({ page }) => {
      await openShowcase(page);
      await setUp(page, manifest, r);
      const before = await status(page);
      expect(before.title).toBe('Recorded run');
      expect(before.detail).toContain(caption(r));
      await expect(mainButton(page)).not.toHaveAttribute('aria-disabled', 'true');
      await expect(mainButton(page)).not.toHaveText(/Not recorded|then/);
      await mainButton(page).click();
      await expect.poll(async () => (await status(page)).title, { timeout: 40000 }).toBe('Recorded result');
      const end = await status(page);
      expect(end.detail).toContain(caption(r));
      expect(end.detail).toContain(`${r.output.width} × ${r.output.height}`);
      expect(end.detail).toMatch(/took [\d.]+ s|took \d+ min/);
      await expect(page.locator('.preview-pane, .canvas-well').first()).toContainText(r.output.width ? `${r.caption.scale}× output` : '');
      const src = await page.evaluate(() => [...document.querySelectorAll('.canvas-well img, .image-stage img')].map((i) => i.currentSrc));
      expect(src.some((s) => s.endsWith(r.output.file)), JSON.stringify(src)).toBe(true);
      const label = r.caption.stages.map((s) => s.label).join(' → ');
      await expect(page.locator('.outputs-list, [aria-label="Outputs"]').first()).toBeAttached().catch(() => {});
      await page.getByRole('tab', { name: /Outputs/ }).click().catch(() => {});
      await expect(page.locator('.outputs-list')).toContainText(label);
      await noForbidden(page);
    });
  }
});

test('menu entries play', async ({ page }) => {
  await openShowcase(page);
  await page.click('#sc-runs-btn');
  await expect(page.locator('#sc-runs')).toBeVisible();
  const entries = await page.locator('#sc-runs-list button').allInnerTexts();
  expect(entries.length).toBeGreaterThanOrEqual(4);
  await page.screenshot({ path: join(SHOTS, `${test.info().project.name}-menu.png`) });
  await page.locator('#sc-runs-list button', { hasText: 'Best, 4×' }).click();
  await expect.poll(async () => (await status(page)).title, { timeout: 40000 }).toBe('Recorded result');
  expect((await status(page)).detail).toContain('RealPLKSR');
});

test('F1: Best 2x Noise on landskron is not recorded, the note offers a run', async ({ page }) => {
  test.skip(!hasRun('C-B2N', 'L-B2'));
  await openShowcase(page);
  await pickPhoto(page, 'landskron.png');
  await page.locator('.recipe-grid button.best').click();
  await toggleFix(page, 'noise');
  await setSize(page, 2);
  const s = await status(page);
  expect(s.title).toBe('Not recorded');
  expect(s.detail).toBe('Noise was recorded on ceiling.png, not on this photo.');
  await expect(mainButton(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(mainButton(page)).toHaveAttribute('aria-label', 'Not recorded');
  await mainButton(page).click({ force: true });
  await expect(page.locator('#sc-note')).toBeVisible();
  await expect(page.locator('#sc-note')).toContainText('Noise was recorded on ceiling.png');
  await expect(page.locator('#sc-note a', { hasText: 'Download LocalSR' })).toBeVisible();
  await page.screenshot({ path: join(SHOTS, `${test.info().project.name}-not-recorded.png`) });
  await page.locator('#sc-note [data-nearest]').click();
  await expect.poll(async () => (await status(page)).title, { timeout: 40000 }).toBe('Recorded result');
  // On ceiling.png the same three choices play C-B2N.
  await pickPhoto(page, 'ceiling.png');
  await page.locator('.recipe-grid button.best').click();
  await toggleFix(page, 'noise');
  await setSize(page, 2);
  await expect.poll(async () => (await status(page)).title).toBe('Recorded run');
  await mainButton(page).click();
  await expect.poll(async () => (await status(page)).title, { timeout: 40000 }).toBe('Recorded result');
  expect((await status(page)).detail).toContain('NAFNet SIDD Width64');
});

test('F2: two results, labels follow the picture', async ({ page }) => {
  await openShowcase(page);
  await setUp(page, manifest, run('L-Q4'));
  await play(page, 'L-Q4');
  await setUp(page, manifest, run('L-B4'));
  await play(page, 'L-B4');
  await expect(page.locator('.canvas-well, .preview-pane').first()).toContainText('RealPLKSR ×4 NomosWebPhoto');
  await page.getByRole('tab', { name: /Outputs/ }).click();
  const rows = page.locator('.outputs-list .media-select');
  await expect(rows).toHaveCount(3);
  for (let i = 0; i < 3; i += 1) {
    for (const [name, file] of [['LocalSR Photo S', 'landskron-q4'], ['RealPLKSR ×4 NomosWebPhoto', 'landskron-b4']]) {
      await page.locator('.outputs-list .media-select', { hasText: name }).first().click();
      await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.canvas-well img, .image-stage img')].map((x) => x.currentSrc).join(' '))).toContain(file);
      await expect(page.locator('.canvas-well, .preview-pane').first()).toContainText(`${name} · 4× output`);
    }
  }
});

test('F3: Try others runs recorded models, refuses one without a recording', async ({ page }) => {
  await openShowcase(page);
  await setUp(page, manifest, run('L-Q4'));
  await page.getByRole('button', { name: 'Try other upscalers on this image' }).click();
  await page.locator('.trial-row', { hasText: 'LocalSR Photo M' }).locator('input').check();
  await page.locator('.trial-row', { hasText: 'RealPLKSR' }).locator('input').check();
  await page.screenshot({ path: join(SHOTS, `${test.info().project.name}-try-others.png`) });
  await page.locator('.trial-summary button').click();
  await expect(page.locator('.trial-summary')).toHaveCount(0);
  await expect.poll(async () => (await status(page)).title, { timeout: 40000 }).toBe('Recorded result');
  await page.getByRole('tab', { name: /Outputs/ }).click();
  await expect(page.locator('.outputs-list')).toContainText('LocalSR Photo M');
  await expect(page.locator('.outputs-list')).toContainText('RealPLKSR');
  // On ceiling.png only Photo S and RealPLKSR are recorded; Photo M is not.
  await page.getByRole('tab', { name: /Inputs/ }).click();
  await pickPhoto(page, 'ceiling.png');
  await page.getByRole('button', { name: 'Try other upscalers on this image' }).click();
  await page.locator('.trial-row', { hasText: 'LocalSR Photo M' }).locator('input').check();
  await page.locator('.trial-row', { hasText: 'RealPLKSR' }).locator('input').check();
  await page.locator('.trial-summary button').click();
  await expect(page.locator('.trial-summary')).toBeVisible();
  await expect(page.locator('#sc-note')).toContainText('LocalSR Photo M was not recorded for this setup. Untick it to run the others.');
});

test('F4: Edit without a recorded edit', async ({ page }) => {
  test.skip(!!manifest.runs.find((r) => r.match.task === 'edit'), 'an edit is recorded');
  await openShowcase(page);
  await page.getByRole('radio', { name: 'Edit' }).or(page.getByRole('button', { name: 'Edit', exact: true })).first().click();
  await page.waitForTimeout(300);
  expect((await status(page)).detail).toBe('Prompt editing runs in the desktop app. No edit was recorded for this page.');
  await expect(mainButton(page)).toHaveAttribute('aria-disabled', 'true');
  await noForbidden(page);
});

test('F4: Edit with the fixed prompt', async ({ page }) => {
  const e = manifest.runs.find((r) => r.match.task === 'edit');
  test.skip(!e, 'no edit recorded');
  await openShowcase(page);
  await page.getByRole('radio', { name: 'Edit' }).or(page.getByRole('button', { name: 'Edit', exact: true })).first().click();
  const area = page.locator('textarea.edit-prompt');
  await expect(area).toHaveValue(e.match.prompt);
  await expect(area).toHaveAttribute('readonly', '');
  await page.screenshot({ path: join(SHOTS, `${test.info().project.name}-edit.png`) });
  await area.click();
  await page.keyboard.type('abc');
  await expect(area).toHaveValue(e.match.prompt);
  await mainButton(page).click();
  await expect.poll(async () => (await status(page)).title, { timeout: 60000 }).toBe('Recorded result');
  expect((await status(page)).detail).toContain(`${e.output.width} × ${e.output.height}`);
  await noForbidden(page);
});

test('never silent', async ({ page }) => {
  await openShowcase(page);
  await page.addInitScript(() => (window.__opened = []));
  await page.evaluate(() => { window.open = (...a) => { (window.__opened ||= []).push(a[0]); return null; }; });
  const snapshotState = () => page.evaluate(() => document.querySelector('#app').innerHTML.length + '|' + (document.querySelector('#sc-note:popover-open, #sc-note:not([hidden])') ? 'note' : '') + '|' + (window.__opened || []).length + '|' + document.activeElement?.outerHTML.slice(0, 80));
  const targets = await page.locator('#app button:not(.start), #app [role="radio"], #app [role="checkbox"], #app summary, #app select').all();
  let silent = [];
  for (const t of targets) {
    if (!(await t.isVisible()) || (await t.isDisabled())) continue;
    const label = ((await t.innerText().catch(() => '')) || (await t.getAttribute('aria-label')) || '').slice(0, 40);
    const before = await snapshotState();
    await t.click({ timeout: 2000, trial: false }).catch(() => {});
    await page.waitForTimeout(120);
    const after = await snapshotState();
    if (before === after) silent.push(label);
    // Close anything left open so the next click starts clean.
    await page.keyboard.press('Escape');
  }
  expect(silent, 'clicks that changed nothing').toEqual([]);
  expect(await page.evaluate(() => window.__showcaseUnhandled)).toEqual([]);
  // dropping a file
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['x'], 'photo.png', { type: 'image/png' }));
    document.querySelector('#app').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
  });
  await expect(page.locator('#sc-note')).toContainText('two example photos');
});

for (const [w, h] of [[1440, 900], [1280, 800], [1000, 650]]) {
  test(`layout ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openShowcase(page);
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      const box = (b) => b && { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom };
      return {
        scrollW: document.documentElement.scrollWidth, innerW: innerWidth, innerH: innerHeight,
        sentence: box(r('.sc-sentence')), controls: box(r('.sc-controls')), app: box(r('#app')), line: box(r('.sc-line')),
        start: box(r('.status-bar .start')), stage: box(r('.canvas-well')), rows: document.querySelectorAll('.media-select').length,
        inputsBottom: box(r('.media-list'))?.b,
      };
    });
    expect(m.scrollW).toBeLessThanOrEqual(m.innerW);
    const hit = (a, b) => a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b;
    expect(hit(m.sentence, m.controls)).toBe(false);
    expect(hit(m.line, m.app)).toBe(false);
    const min = w >= 920 ? 520 : 560;
    expect(Math.abs(m.app.h - Math.max(min, m.innerH - 57 - m.line.h))).toBeLessThanOrEqual(1.5);
    if (w === 1000) {
      expect(m.start.b).toBeLessThanOrEqual(m.innerH);
      expect(m.stage.h).toBeGreaterThanOrEqual(300);
      expect(m.rows).toBe(2);
      expect(m.inputsBottom).toBeLessThanOrEqual(m.innerH);
    }
    const name = test.info().project.name;
    await page.screenshot({ path: join(SHOTS, `${name}-first-${w}.png`) });
    // Fit on load: the picture lies inside the stage, and Fit does not change the zoom label.
    const fit = await page.evaluate(() => {
      const img = document.querySelector('.canvas-well img');
      const st = document.querySelector('.canvas-well');
      const a = img.getBoundingClientRect(), b = st.getBoundingClientRect();
      return { inside: a.x >= b.x - 1 && a.right <= b.right + 1 && a.y >= b.y - 1 && a.bottom <= b.bottom + 1, zoom: document.querySelector('.zoom-hud span')?.textContent };
    });
    expect(fit.inside).toBe(true);
    await page.locator('.zoom-hud button', { hasText: 'Fit' }).click({ force: true });
    expect(await page.locator('.zoom-hud span').first().textContent()).toBe(fit.zoom);
    await page.click('#sc-runs-btn');
    await page.screenshot({ path: join(SHOTS, `${name}-menu-${w}.png`) });
  });
}

test('after L-Q4 screenshots and light theme', async ({ page }) => {
  await openShowcase(page);
  await play(page, 'L-Q4');
  await page.screenshot({ path: join(SHOTS, `${test.info().project.name}-after-lq4.png`) });
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(SHOTS, `${test.info().project.name}-after-lq4-light.png`) });
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(scroll).toBe(true);
});

test('keyboard order and note focus', async ({ page, browserName }) => {
  // Safari (and WebKit) skip buttons with Tab unless Option is held.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await openShowcase(page);
  await page.focus('.skip-link');
  const order = [];
  for (let i = 0; i < 300; i += 1) {
    await page.keyboard.press(tab);
    const id = await page.evaluate(() => document.activeElement?.id || document.activeElement?.className || '');
    order.push(id);
    if (/start/.test(id)) break;
  }
  const a = order.indexOf('sc-runs-btn'), b = order.indexOf('sc-about-btn');
  expect(a).toBeGreaterThan(-1);
  expect(b).toBe(a + 1);
  expect(order.findIndex((x) => /start/.test(x))).toBeGreaterThan(b);
  // Enter on "Not recorded" opens the note, Esc returns focus to the button.
  await pickPhoto(page, 'landskron.png');
  await toggleFix(page, 'blur');
  await expect(mainButton(page)).toHaveAttribute('aria-disabled', 'true');
  await mainButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#sc-note')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#sc-note')).toBeHidden();
  expect(await page.evaluate(() => document.activeElement?.classList.contains('start'))).toBe(true);
});

test('reduced motion ends a run quickly', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await openShowcase(page);
  await setUp(page, manifest, run('L-B4'));
  const t = Date.now();
  await mainButton(page).click();
  await expect.poll(async () => (await status(page)).title, { timeout: 5000 }).toBe('Recorded result');
  expect(Date.now() - t).toBeLessThan(1500);
  await ctx.close();
});

test('failure: a blocked run file, then recovery', async ({ page }) => {
  await openShowcase(page);
  await setUp(page, manifest, run('L-B4'));
  let blocked = true;
  await page.route('**/media/landskron-b4.run.json', (route) => (blocked ? route.abort() : route.continue()));
  await mainButton(page).click();
  await expect.poll(async () => (await status(page)).title).toBe('Could not load the recording');
  blocked = false;
  await mainButton(page).click();
  await expect.poll(async () => (await status(page)).title, { timeout: 40000 }).toBe('Recorded result');
});

test('Quick + Noise is not recorded; the nearest run is Best + Noise', async ({ page }) => {
  test.skip(!!run('C-Q4N') || !hasRun('C-B4N'), 'Quick + Noise is recorded');
  await openShowcase(page);
  await pickPhoto(page, 'ceiling.png');
  await toggleFix(page, 'noise');
  await expect.poll(async () => (await status(page)).title).toBe('Not recorded');
  await mainButton(page).click({ force: true });
  await expect(page.locator('#sc-note [data-nearest]')).toContainText('Best · Noise: NAFNet SIDD Width64 → RealPLKSR ×4 NomosWebPhoto · 4×');
});

test('menu: three upscalers end in a split of two results', async ({ page }) => {
  test.skip(!hasRun('L-Q4', 'L-M4', 'L-B4'));
  await openShowcase(page);
  await page.click('#sc-runs-btn');
  await page.locator('#sc-runs-list button', { hasText: 'Three upscalers' }).click();
  await expect.poll(async () => (await status(page)).title, { timeout: 40000 }).toBe('Recorded result');
  await page.waitForTimeout(1500);
  await page.getByRole('tab', { name: /Outputs/ }).click();
  await expect(page.locator('.outputs-list .media-select')).toHaveCount(4);
  const text = await page.locator('.canvas-well').first().innerText();
  expect(text).toContain('RealPLKSR');
  expect(text).toContain('LocalSR Photo S');
});

test('live region announces the result', async ({ page }) => {
  await openShowcase(page);
  await mainButton(page).click();
  await expect(page.locator('#sc-live')).toContainText('Recorded result:', { timeout: 20000 });
});

test('about note names the version', async ({ page }) => {
  await openShowcase(page);
  await page.click('#sc-about-btn');
  await expect(page.locator('#sc-about')).toContainText(`LocalSR ${manifest.app_version}`);
  await expect(page.locator('#sc-about a', { hasText: 'Download LocalSR' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#sc-about')).toBeHidden();
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('sc-about-btn');
});

for (const w of [390, 320]) {
  test(`phone ${w}: the detail pair first, the app only on request`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: false });
    const page = await ctx.newPage();
    const requests = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto('/showcase/');
    await page.waitForSelector('.sc-front');
    await page.waitForTimeout(800);
    expect(requests.filter((u) => /assets\/showcase-.*\.(js|css)/.test(u))).toEqual([]);
    const m = await page.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      return { sw: document.documentElement.scrollWidth, iw: innerWidth, ih: innerHeight, pair: r('.sc-pair')?.bottom, cap: r('.sc-pair figcaption')?.bottom, open: r('#sc-open')?.bottom, get: r('.sc-get')?.bottom, openH: r('#sc-open')?.height, caption: document.querySelector('.sc-pair figcaption')?.textContent };
    });
    expect(m.sw).toBeLessThanOrEqual(m.iw);
    expect(m.cap).toBeLessThanOrEqual(m.ih);
    expect(m.open).toBeLessThanOrEqual(m.ih);
    expect(m.get).toBeLessThanOrEqual(m.ih);
    expect(m.openH).toBeGreaterThanOrEqual(44);
    expect(m.caption).toMatch(/^Detail of landskron\.png: as it was, and after /);
    await page.screenshot({ path: join(SHOTS, `${test.info().project.name}-first-${w}.png`) });
    if (w === 390) {
      await page.click('#sc-open');
      await page.waitForSelector('.app-shell', { timeout: 20000 });
      await page.waitForTimeout(600);
      expect(requests.some((u) => /assets\/showcase-.*\.js/.test(u))).toBe(true);
      const h = await page.evaluate(() => document.querySelector('#app').getBoundingClientRect().height);
      expect(h).toBeGreaterThanOrEqual(560);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: join(SHOTS, `${test.info().project.name}-opened-390.png`) });
    }
    await ctx.close();
  });
}

test('failure: a blocked bundle leaves the pictures and the fallback sentence', async ({ page }) => {
  await page.route('**/assets/showcase-*.js', (route) => route.abort());
  await page.goto('/showcase/');
  await expect(page.locator('.sc-fallback')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.sc-fallback')).toContainText('The showcase needs JavaScript and a current browser.');
  await expect(page.locator('.sc-slider')).toBeVisible();
  await expect(page.locator('.sc-loading')).toBeHidden();
});

test('M and zoom keys do nothing while focus is in the strip or a popover', async ({ page }) => {
  await openShowcase(page);
  await play(page, 'L-Q4');
  const view = () => page.locator('.canvas-well').first().innerText();
  const before = await view();
  await page.focus('#sc-runs-btn');
  await page.keyboard.down('m');
  await page.waitForTimeout(150);
  expect(await view()).toBe(before);
  await page.keyboard.up('m');
  await page.keyboard.press('+');
  await page.keyboard.press('Enter');
  await expect(page.locator('#sc-runs')).toBeVisible();
  await page.keyboard.down('m');
  await page.waitForTimeout(150);
  expect(await view()).toBe(before);
  await page.keyboard.up('m');
});

test('the interface follows the site theme, also after the switch is used', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light', viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await openShowcase(page);
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light');
  await page.locator('.ph-theme').click();
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
  await pickPhoto(page, 'ceiling.png');
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
  await ctx.close();
});

/** The two halves of the first-screen slider must show exactly the same region at the same size. */
async function alignment(page) {
  return page.evaluate(async () => {
    const [a, b] = [...document.querySelectorAll('.sc-slider img')];
    const bmp = async (img) => createImageBitmap(await (await fetch(img.currentSrc)).blob());
    const [ba, bb] = await Promise.all([bmp(a), bmp(b)]);
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const grab = (img) => {
      const c = document.createElement('canvas');
      c.width = 100; c.height = 56;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.filter = 'blur(2px)';
      g.drawImage(img, 0, 0, 100, 56);
      return g.getImageData(0, 0, 100, 56).data;
    };
    const A = grab(ba), B = grab(bb);
    let best = null;
    for (let dx = -4; dx <= 4; dx += 1) for (let dy = -4; dy <= 4; dy += 1) {
      let s = 0, n = 0;
      for (let y = 6; y < 50; y += 1) for (let x = 6; x < 94; x += 1) {
        const i = (y * 100 + x) * 4, j = ((y + dy) * 100 + (x + dx)) * 4;
        s += Math.abs(A[i] - B[j]) + Math.abs(A[i + 1] - B[j + 1]) + Math.abs(A[i + 2] - B[j + 2]); n += 3;
      }
      if (!best || s / n < best.mae) best = { dx, dy, mae: s / n };
    }
    return { same: ra.x === rb.x && ra.y === rb.y && ra.width === rb.width && ra.height === rb.height, natural: [a.naturalWidth, a.naturalHeight, b.naturalWidth, b.naturalHeight], best };
  });
}

for (const w of [320, 390, 700]) {
  for (const scheme of ['dark', 'light']) {
    test(`first-screen slider halves align at ${w} px (${scheme}) and the edge does not jump`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto('/showcase/');
      await page.waitForSelector('.sc-slider img');
      await page.waitForFunction(() => [...document.querySelectorAll('.sc-slider img')].every((i) => i.complete && i.naturalWidth));
      const r = await alignment(page);
      expect(r.same).toBe(true);
      expect(r.natural[0] / r.natural[1]).toBeCloseTo(r.natural[2] / r.natural[3], 3);
      expect(r.natural[0]).toBe(r.natural[2]);
      expect([r.best.dx, r.best.dy]).toEqual([0, 0]);
      for (const v of [10, 50, 90]) {
        await page.locator('.sc-range').evaluate((el, value) => { el.value = String(value); el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
        const m = await page.evaluate(() => {
          const s = document.querySelector('.sc-slider').getBoundingClientRect();
          const line = document.querySelector('.sc-line-handle').getBoundingClientRect();
          const a = document.querySelector('.sc-after');
          return { lineAt: (line.x + line.width / 2 - s.x) / s.width * 100, clip: getComputedStyle(a).clipPath, same: [...document.querySelectorAll('.sc-slider img')].map((i) => JSON.stringify(i.getBoundingClientRect())).filter((x, i, all) => x === all[0]).length };
        });
        expect(Math.abs(m.lineAt - v)).toBeLessThan(1);
        expect(m.same).toBe(2);
      }
      await ctx.close();
    });
  }
}

test('the loading slider on desktop (bundle blocked) is aligned too', async ({ page }) => {
  await page.route('**/assets/showcase-*.js', (route) => route.abort());
  await page.goto('/showcase/');
  await page.waitForFunction(() => [...document.querySelectorAll('.sc-slider img')].every((i) => i.complete && i.naturalWidth));
  const r = await alignment(page);
  expect(r.same).toBe(true);
  expect([r.best.dx, r.best.dy]).toEqual([0, 0]);
});

test('demo/ is a redirect stub: meta refresh, canonical and a visible link', async ({ page }) => {
  const stub = await (await page.request.get('/demo/')).text();
  expect(stub).toContain('<link rel="canonical" href="https://localsr.com/showcase/">');
  expect(stub).toContain('<meta http-equiv="refresh" content="0; url=https://localsr.com/showcase/">');
  expect(stub).toContain('<h1>Showcase</h1><p>The showcase moved to <a href="https://localsr.com/showcase/">localsr.com/showcase/</a>.</p>');
  // The refresh points at the live address; answer that request here so no network is needed.
  await page.route('https://localsr.com/showcase/', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>live showcase</title>' }));
  await page.goto('/demo/');
  await page.waitForURL('https://localsr.com/showcase/', { timeout: 10000 });
});

test('slow load: the visitor never sees the app before the host state is ready', async ({ page, browserName }) => {
  // Delay the manifest and the bundle, so the app would render its own defaults if it were mounted early.
  await page.route('**/media/manifest.json', async (route) => { await new Promise((r) => setTimeout(r, 2500)); await route.continue(); });
  await page.route('**/assets/showcase-*.js', async (route) => { await new Promise((r) => setTimeout(r, 1000)); await route.continue(); });
  if (browserName === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (400 * 1024) / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.addInitScript(() => {
    window.__seen = [];
    const words = ['NVIDIA', 'RTX 4070', 'Opening the trusted desktop control plane', 'No media selected', 'Add media to begin', 'Not now'];
    const look = () => { const t = document.body ? document.body.innerText : ''; for (const w of words) if (t.includes(w) && !window.__seen.includes(w)) window.__seen.push(w); };
    // Once per painted frame (a mutation callback runs before the page's own next step and would see unpainted states).
    const frame = () => { look(); requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  });
  await page.goto('/showcase/');
  await expect(page.locator('.sc-slider')).toBeVisible();
  await page.waitForSelector('.app-shell', { timeout: 45000 });
  await page.waitForFunction(() => window.__showcase && window.__showcase.status().title !== 'Ready');
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.__seen)).toEqual([]);
  expect(await page.evaluate(() => document.body.innerText)).not.toMatch(/NVIDIA|GeForce|Not now/);
  expect((await status(page)).title).toBe('Recorded run');
});
