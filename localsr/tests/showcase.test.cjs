// The Showcase page without a browser: manifest, files, checksums, events, the redirect stub.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const site = path.join(__dirname, '..');
const media = path.join(site, 'showcase', 'media');
const manifest = JSON.parse(fs.readFileSync(path.join(media, 'manifest.json'), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(media, file))).digest('hex');
const FIELDS = ['id', 'input', 'match', 'fixed', 'apply', 'caption', 'output', 'events', 'seconds', 'device_label', 'worker'];

test('the manifest is a recording, not a fixture', () => assert.notEqual(manifest.dev, true));

test('every file exists and matches its SHA-256', () => {
  for (const item of [...manifest.inputs, ...manifest.runs.map((run) => run.output)]) assert.equal(sha(item.file), item.sha256, item.file);
});

test('every run has all fields and its events end in job_completed', () => {
  assert.ok(manifest.runs.length > 0);
  for (const run of manifest.runs) {
    for (const field of FIELDS) assert.ok(field in run, `${run.id}: ${field}`);
    const events = JSON.parse(fs.readFileSync(path.join(media, run.events), 'utf8'));
    assert.equal(events.at(-1).type, 'job_completed', run.id);
    assert.ok(!JSON.stringify(events).includes('/Users/'), run.id);
  }
});

test('captions in the manifest equal the provenance entries', () => {
  const provenance = JSON.parse(fs.readFileSync(path.join(media, 'provenance.json'), 'utf8'));
  const byId = Object.fromEntries(provenance.runs.map((run) => [run.id, run]));
  for (const run of manifest.runs) {
    const entry = byId[run.id];
    assert.ok(entry, run.id);
    if (run.match.task === 'edit') {
      assert.equal(entry.setup.task, 'Edit', run.id);
      assert.equal(entry.setup.model, run.match.model_id, run.id);
      assert.equal(entry.setup.prompt, run.match.prompt, run.id);
      assert.equal(entry.settings.max_dimension, run.match.max_dimension, run.id);
      assert.equal(entry.settings.steps, run.match.steps, run.id);
      assert.equal(entry.settings.seed, run.match.seed, run.id);
      assert.equal(entry.result.width, run.output.width, run.id);
      continue;
    }
    assert.equal(entry.setup.upscaler, run.match.model_id, run.id);
    assert.equal(entry.setup.scale, run.match.output_scale, run.id);
    assert.equal(entry.setup.quality, run.caption.quality, run.id);
  }
});

test('app_version equals the built bundle', () => {
  const assets = fs.readdirSync(path.join(site, 'showcase', 'assets')).filter((f) => /^showcase-.*\.js$/.test(f));
  assert.equal(assets.length, 1);
  assert.ok(fs.readFileSync(path.join(site, 'showcase', 'assets', assets[0]), 'utf8').includes(manifest.app_version));
});

test('demo/ redirects to showcase/, and the page loads count.js', () => {
  const stub = fs.readFileSync(path.join(site, 'demo', 'index.html'), 'utf8');
  assert.match(stub, /rel="canonical" href="https:\/\/localsr\.com\/showcase\/"/);
  assert.match(stub, /http-equiv="refresh"[^>]*showcase\//);
  assert.match(fs.readFileSync(path.join(site, 'showcase', 'index.html'), 'utf8'), /src="\.\.\/count\.js"/);
});

test('an older manifest than release.json is a warning, not a failure', () => {
  const release = JSON.parse(fs.readFileSync(path.join(site, 'release.json'), 'utf8')).version.replace(/^v/, '');
  const num = (v) => (v.match(/\d+/g) || []).slice(0, 3).map(Number);
  const older = num(manifest.app_version) < num(release);
  if (older) console.warn(`warning: showcase runs from ${manifest.app_version}, release ${release}`);
  assert.ok(true);
});
