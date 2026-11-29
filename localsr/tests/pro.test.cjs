const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'pro.js'), 'utf8');
const context = {};
vm.runInNewContext(source, context);
const { clamp, modeFor, platformOf, nextTab, loupeMove, splitText, isLocalHost } = context.LocalSRPro;

test('modeFor chooses live only when scrollable, tall viewport under 3000, and motion allowed', () => {
  assert.equal(modeFor(9000, 900, false), 'live');
  assert.equal(modeFor(9000, 900, true), 'static');
  assert.equal(modeFor(9000, 9000, false), 'static');
  assert.equal(modeFor(1000, 900, false), 'static');
  assert.equal(modeFor(9000, 12000, false, 'live'), 'live');
  assert.equal(modeFor(9000, 900, false, 'static'), 'static');
});

test('platformOf detects desktop platforms and rejects mobile or iPad desktop mode', () => {
  assert.equal(platformOf('MacIntel', 0), 'macos');
  assert.equal(platformOf('MacIntel', 5), '');
  assert.equal(platformOf('Win32', 0), 'windows');
  assert.equal(platformOf('Linux x86_64', 0), 'linux');
  assert.equal(platformOf('Linux armv8l android', 5), '');
  assert.equal(platformOf('iPhone', 5), '');
  assert.equal(platformOf('', 0), '');
});

test('nextTab handles ArrowRight, ArrowLeft, Home, End, and unrelated keys', () => {
  assert.equal(nextTab(2, 'ArrowRight', 3), 0);
  assert.equal(nextTab(0, 'ArrowLeft', 3), 2);
  assert.equal(nextTab(2, 'Home', 3), 0);
  assert.equal(nextTab(0, 'End', 3), 2);
  assert.equal(nextTab(1, 'Enter', 3), -1);
});

test('loupeMove clamps within frame bounds and rounds to one decimal', () => {
  assert.deepEqual([...loupeMove(22, 16, 50, 50, 58, 68)], [42, 32]);
  assert.deepEqual([...loupeMove(22, 16, -50, -50, 58, 68)], [0, 0]);
  assert.deepEqual([...loupeMove(22, 16, 1.26, 0, 58, 68)], [23.3, 16]);
});

test('splitText formats original and result percentages', () => {
  assert.equal(splitText(74), '74% original, 26% result');
});

test('isLocalHost matches loopback hosts and empty hostname only', () => {
  assert.equal(isLocalHost('127.0.0.1'), true);
  assert.equal(isLocalHost('localhost'), true);
  assert.equal(isLocalHost('[::1]'), true);
  assert.equal(isLocalHost(''), true);
  assert.equal(isLocalHost('herrei.github.io'), false);
});

test('clamp returns min for non-finite inputs', () => {
  assert.equal(clamp(NaN, 0, 100), 0);
});

test('pro.js uses no browser storage or network APIs', () => {
  assert.doesNotMatch(source, /localStorage|sessionStorage|document\.cookie|indexedDB|fetch\(|XMLHttpRequest/);
});
