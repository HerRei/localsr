// Captures what the 0.6.4 interface saves for each recorded setup, by hand-equivalent clicks in the built
// page, and writes it into the manifest as `apply` (and checks the request each setup would send against
// `match`). usage: node capture.mjs [base url] [manifest.json]   (page served at <base>/showcase/)
// The click paths are the visitor's: photo in Inputs, Quick or Best, Fix chip, Size, or Model > Change….
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { setUp } from './tests/ui.mjs';

const base = (process.argv[2] || 'http://localhost:8715').replace(/\/$/, '');
const manifestPath = process.argv[3] || join(dirname(fileURLToPath(import.meta.url)), '../../localsr/showcase/media/manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const EDIT_KEYS = ['task', 'edit_model_id', 'edit_max_dimension', 'edit_steps', 'edit_seed'];
const KEYS = ['task', 'quality', 'content', 'fixes', 'fix_stages', 'selected_model_id', 'output_scale', 'halo', 'allow_unsafe_pickle_model', 'enable_face_model', 'edit_model_id'];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${base}/showcase/`);
await page.waitForSelector('.app-shell');
async function settings() {
  return page.evaluate(() => window.__showcase.settings());
}
for (const run of manifest.runs) {
  await setUp(page, manifest, run);
  const s = await settings();
  // An edit's setup is the edit fields only; the upscale settings left over from the previous run do not belong to it.
  run.apply = Object.fromEntries((run.match.task === 'edit' ? EDIT_KEYS : KEYS).map((k) => [k, s[k]]));
  const ok = await page.evaluate((id) => window.__showcase.current().run?.id === id, run.id);
  console.log(run.id, ok ? 'matches' : 'DOES NOT MATCH', JSON.stringify(run.apply));
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 1) + '\n');
await browser.close();
