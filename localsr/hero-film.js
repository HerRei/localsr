// LocalSR home page: the moving hero.
// Real stills (and, later, clips) of real LocalSR runs. The lens, the wipes and the one caption line are drawn
// here, so there is no text inside any picture. Without script the page shows the first frame as a still.
(() => {
  'use strict';
  const root = document.querySelector('[data-film]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const stage = $('.film-stage');
  const A = $('.film-a'), B = $('.film-b'), C = $('.film-c'), V = $('.film-v');
  const veil = $('.film-veil'), lens = $('.film-lens'), mag = $('.film-mag'), magImg = mag.querySelector('img');
  const edge = $('.film-edge'), grid = $('.film-grid'), cap = $('.film-cap'), btn = $('.film-pause');
  const BASE = 'assets/pro/film/';
  const IA = 1600 / 833;                 // every film picture has this shape
  const FULL = [0, 0, 1, 1];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);

  const TEST = /[?&]filmtest\b/.test(location.search);
  const frame = TEST ? (f) => setTimeout(() => f(performance.now()), 16) : (f) => requestAnimationFrame(f);
  const MAXDT = TEST ? 1e9 : 60;   // a frame never counts for more than this (tab switches); the test switch lifts it
  let focus = 0.5;                       // which part of the picture stays in view when the stage is narrower than the picture
  let userPaused = calm, onScreen = true, running = false;
  const paused = () => userPaused || !onScreen;

  // Picture coordinates (0..1) -> stage percent. The pictures are drawn with object-fit: cover.
  function geom() {
    const r = stage.getBoundingClientRect();
    const sa = r.width / Math.max(1, r.height);
    if (sa >= IA) { const vis = IA / sa; return { vx: 1, ox: 0, vy: vis, oy: (1 - vis) / 2 }; }
    const vis = sa / IA;
    return { vx: vis, ox: Math.min(Math.max(focus - vis / 2, 0), 1 - vis), vy: 1, oy: 0 };
  }
  function place() {
    const g = geom();
    const x = g.vx < 1 ? (g.ox / (1 - g.vx)) * 100 : 50;
    for (const el of [A, B, C, V]) el.style.objectPosition = `${x.toFixed(2)}% 50%`;
  }
  function pct(R) {
    const g = geom();
    return [(R[0] - g.ox) / g.vx * 100, (R[1] - g.oy) / g.vy * 100, R[2] / g.vx * 100, R[3] / g.vy * 100];
  }
  const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const c0 = (v) => Math.max(0, v);

  // Show a layer only inside rectangle R, revealed from the left up to `rev` (0..1).
  function clip(el, R, rev) {
    const [l, t, w, h] = pct(R);
    const round = (R === FULL || (R[2] >= 0.999 && R[3] >= 0.999)) ? '' : ' round 8px';
    el.style.clipPath = `inset(${c0(t).toFixed(3)}% ${c0(100 - l - w * rev).toFixed(3)}% ${c0(100 - t - h).toFixed(3)}% ${c0(l).toFixed(3)}%${round})`;
  }
  function lensPct(p, instant) {
    lens.classList.toggle('instant', !!instant);
    lens.style.left = p[0] + '%'; lens.style.top = p[1] + '%'; lens.style.width = p[2] + '%'; lens.style.height = p[3] + '%';
    lens.classList.remove('out');
  }
  const lensTo = (R, instant) => lensPct(pct(R), instant);
  const say = (text) => { cap.textContent = text; };
  const src = (el, name) => { if (!el.src.endsWith(name)) el.src = BASE + name; };

  // Time that stands still while the film is paused or off screen.
  function tween(ms, fn) {
    return new Promise((resolve) => {
      let spent = 0, last = performance.now();
      const step = (now) => {
        const dt = now - last; last = now;
        if (!paused()) spent += Math.min(dt, MAXDT);
        const k = Math.min(1, spent / ms);
        fn(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        if (k < 1) frame(step); else resolve();
      };
      frame(step);
    });
  }
  const sleep = (ms) => tween(ms, () => {});

  async function wipe(el, R, ms) {
    const [l, t, w, h] = pct(R);
    edge.style.top = c0(t) + '%'; edge.style.height = Math.min(100, h) + '%'; edge.classList.add('on');
    await tween(ms, (k) => { clip(el, R, k); edge.style.left = (l + w * k) + '%'; });
    edge.classList.remove('on');
  }
  async function cover() { veil.classList.add('on'); await sleep(360); }
  async function uncover() { await sleep(60); veil.classList.remove('on'); await sleep(380); }
  function reset() {
    A.style.transform = ''; grid.hidden = true; V.classList.remove('on'); if (!V.paused) V.pause(); mag.classList.remove('on'); edge.classList.remove('on');
    clip(B, FULL, 0); clip(C, FULL, 0);
  }

  // 1. The fox: noise, colour and x4 inside the lens, then the lens opens to the whole picture.
  const HEAD = [0.225, 0.13, 0.26, 0.58];
  function foxStill() {
    focus = 0.36; src(A, 'fox-camera.webp'); src(B, 'fox-denoised.webp'); src(C, 'fox-colour.webp'); place();
    clip(B, HEAD, 0); clip(C, HEAD, 1); lensTo(HEAD, true);
  }
  async function fox() {
    reset(); focus = 0.36;
    src(A, 'fox-camera.webp'); src(B, 'fox-denoised.webp'); src(C, 'fox-colour.webp'); magImg.src = BASE + 'fox-face.webp'; place();
    clip(B, HEAD, 0); clip(C, HEAD, 0);
    say('A fox on the trail camera, 22 October 2021');
    await uncover();
    lensTo(HEAD); await sleep(1500);
    say('Noise removed'); await wipe(B, HEAD, 1500); await sleep(600);
    say('Colour added. The colours are the model’s guess.'); await wipe(C, HEAD, 1500); await sleep(900);
    say('Enlarged four times');
    const p = pct(HEAD), w = Math.min(46, p[2] * 1.5), h = Math.min(92, p[3] * 1.5);
    mag.style.width = w + '%'; mag.style.height = h + '%';
    mag.style.left = Math.min(Math.max(p[0] + p[2] / 2 - w / 2, 1), 99 - w) + '%';
    mag.style.top = Math.min(Math.max(p[1] + p[3] / 2 - h / 2, 2), 98 - h) + '%';
    mag.classList.add('on'); await sleep(2600); mag.classList.remove('on'); await sleep(450);
    lens.classList.add('instant');
    await tween(1300, (k) => { const R = lerp(HEAD, FULL, k); clip(C, R, 1); lensPct(pct(R), true); });
    lens.classList.add('out');
    await sleep(1100);
    // Stand-in, not a LocalSR feature yet: colour decided on one frame and carried along the motion.
    const played = await playClip('fox-walk.mp4', 'The clip runs on. Colour carried from one frame along the motion: a stand-in, LocalSR cannot do this yet.');
    await sleep(played ? 900 : 1300);
  }

  async function playClip(name, text) {
    try {
      if (!V.src.endsWith(name)) { V.src = BASE + name; V.load(); }
      if (V.readyState < 2) await Promise.race([new Promise((r) => V.addEventListener('loadeddata', r, { once: true })), new Promise((r) => setTimeout(r, 2500))]);
      if (V.readyState < 2) return false;
      V.currentTime = 0; say(text); V.classList.add('on');
      let done = false; V.addEventListener('ended', () => { done = true; }, { once: true });
      const t0 = performance.now();
      await new Promise((resolve) => {
        const tick = () => {
          if (done || performance.now() - t0 > 20000) return resolve();
          if (paused()) { if (!V.paused) V.pause(); } else if (V.paused) V.play().catch(() => { done = true; });
          frame(tick);
        };
        tick();
      });
      return true;
    } catch (error) { return false; }
  }

  // 2. Too small: a 480 x 250 copy grows to fill the frame, then LocalSR's own model takes over.
  async function eagle() {
    await cover(); reset(); focus = 0.6;
    src(A, 'eagle-small.webp'); src(B, 'eagle.webp'); place();
    A.style.transform = 'scale(0.25)';
    say('A small copy of a photo, 480 pixels wide');
    await uncover(); await sleep(1300);
    await tween(1600, (k) => { A.style.transform = `scale(${0.25 + 0.75 * k})`; });
    A.style.transform = ''; await sleep(700);
    say('Enlarged four times with LocalSR’s own model');
    await wipe(B, FULL, 1900);
    lensTo([0.5, 0.2, 0.22, 0.42]); await sleep(2800);
    lens.classList.add('out');
  }

  // 3. Noise: a painted ceiling at ISO 6400.
  async function noise() {
    await cover(); reset(); focus = 0.5;
    src(A, 'noise-before.webp'); src(B, 'noise-after.webp'); place();
    say('A painted ceiling at ISO 6400');
    await uncover(); await sleep(1500);
    lensTo([0.36, 0.22, 0.26, 0.54]); await sleep(1200);
    say('Noise removed');
    await wipe(B, FULL, 2400); await sleep(2600);
    lens.classList.add('out');
  }

  // 4. A whole folder: the night's frames turn to colour one after another.
  const TILES = ['fox', 'deer', 'badger', 'marten', 'foxwalk', 'head'];
  function buildGrid() {
    if (grid.childElementCount) return;
    for (const name of TILES) {
      const tile = document.createElement('span');
      for (const kind of ['b', 'c']) { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = `${BASE}t-${name}-${kind}.webp`; if (kind === 'c') im.className = 'col'; tile.append(im); }
      grid.append(tile);
    }
  }
  async function folder() {
    await cover(); reset(); buildGrid();
    for (const tile of grid.children) tile.classList.remove('on');
    grid.hidden = false;
    say('One folder of trail-camera frames');
    await uncover(); await sleep(900);
    const s = stage.getBoundingClientRect();
    for (const tile of grid.children) {
      const r = tile.getBoundingClientRect();
      lensPct([(r.left - s.left) / s.width * 100, (r.top - s.top) / s.height * 100, r.width / s.width * 100, r.height / s.height * 100]);
      await sleep(620); tile.classList.add('on'); await sleep(520);
    }
    say('Noise removed and colour added, frame by frame');
    lensPct([46, 40, 8, 20]); await sleep(2600);
    lens.classList.add('out');
    await cover();
  }

  async function run() {
    if (running) return; running = true;
    for (;;) { await fox(); await eagle(); await noise(); await folder(); }
  }

  function setPaused(p) {
    userPaused = p;
    btn.textContent = p ? 'Play' : 'Pause';
    btn.setAttribute('aria-pressed', String(p));
    if (!p) run();
  }
  btn.addEventListener('click', () => setPaused(!userPaused));
  btn.hidden = false;
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; }, { threshold: 0.15 }).observe(stage);
  let resizeTimer = 0;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(place, 120); });

  root.classList.add('film-live');
  if (calm) {                             // reduced motion or data saver: the still, and a Play button
    foxStill(); veil.classList.remove('on');
    say('A fox on the trail camera. Inside the frame: noise removed, colour added (the model’s guess), enlarged four times.');
    btn.textContent = 'Play'; btn.setAttribute('aria-pressed', 'true');
  } else {
    run();
  }
})();
