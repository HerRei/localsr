// The visitor's click paths, shared by capture.mjs and the tests.
const FIX_NAME = { noise: 'Noise', blur: 'Blur', jpeg: 'JPEG artifacts', colour: 'Colour' };
export const BASE = process.env.SHOWCASE_BASE || 'http://localhost:8715';

export async function openShowcase(page, path = '/showcase/') {
  await page.goto(BASE + path);
  await page.waitForSelector('.app-shell');
  await page.waitForFunction(() => window.__showcase && window.__showcase.status().title !== 'Ready');
}

export const section = (page) => page.locator('section[aria-label="Your image"]');

export async function pickPhoto(page, name) {
  await page.locator('.media-select', { hasText: name }).first().click();
}

export async function setSize(page, scale) {
  await section(page).getByRole('radio', { name: `${scale}×`, exact: true }).click();
}

export async function toggleFix(page, fix) {
  await section(page).getByRole('button', { name: FIX_NAME[fix], exact: true }).click();
}

/** Put the interface into a recorded setup using only the real controls. */
export async function setUp(page, manifest, run) {
  const input = manifest.inputs.find((i) => i.id === run.input);
  await pickPhoto(page, input.name);
  if (run.match.task === 'edit') {
    await page.getByRole('radio', { name: 'Edit' }).or(page.getByRole('button', { name: 'Edit', exact: true })).first().click();
    return;
  }
  await page.getByRole('radio', { name: /Upscale/ }).or(page.getByRole('button', { name: /Upscale & restore/ })).first().click().catch(() => {});
  await page.locator('.recipe-grid button.quick').click();
  for (const chip of await section(page).locator('button[aria-pressed="true"]').all()) await chip.click();
  const quality = (run.caption.quality || '').toLowerCase();
  if (quality === 'best') await page.locator('.recipe-grid button.best').click();
  for (const stage of run.match.fix_stages || []) await toggleFix(page, stage.fix);
  await setSize(page, run.match.output_scale);
  if (quality !== 'quick' && quality !== 'best') {
    await page.getByRole('button', { name: 'Change the upscaler' }).click();
    await page.locator('.row', { hasText: run.caption.stages.at(-1).label }).first().click();
    await page.getByRole('button', { name: /Use .* for this job|Use for this job|Use this model/i }).first().click();
  }
  await page.waitForTimeout(150);
}

export const status = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('.status-bar .status-copy');
    return { title: c?.querySelector('strong')?.textContent ?? '', detail: c?.querySelector('.status-detail')?.textContent ?? '' };
  });

/** The main button: the first start button (Only this one, or Upscale selected). */
export const mainButton = (page) => page.locator('.status-bar .start').first();
