// LocalSR home page: the moving hero.
// Real stills and clips of real runs, one chapter per thing LocalSR does; the first shows 0.8.0's Best preset on two of
// the developer's own photos. Every picture carries the same colour grade. The large title, the lens, the wipes, the
// prompt and the chapter lines are drawn here, so there is no text inside any picture. Without script the page
// shows the first picture as a still.
(() => {
  'use strict';
  const root = document.querySelector('[data-film]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const stage = $('.film-stage');
  const clips = new WeakMap();
  function wrapClip(im) {
    const o = document.createElement('span');
    const i = document.createElement('span');
    o.className = 'film-clip-o';
    i.className = 'film-clip-i';
    im.style.clipPath = '';
    im.before(o);
    i.appendChild(im);
    o.appendChild(i);
    clips.set(im, { o, i });
  }
  // Two identical stacks of layers. One is on screen; the next chapter is built in the other and fades in over it,
  // so a chapter change never passes through black.
  const stackOf = (cam) => {
    const q = (s) => cam.querySelector(s);
    const b = q('.film-b'), c = q('.film-c');
    wrapClip(b); wrapClip(c);
    return { cam, A: q('.film-a'), B: b, C: c, edge: q('.film-edge'), edge2: q('.film-edge2'), hedge: q('.film-hedge'), lens: q('.film-lens') };
  };
  const poolHost = document.createElement('div');
  poolHost.setAttribute('aria-hidden', 'true');
  poolHost.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
  stage.appendChild(poolHost);
  const stacks = (() => {
    const one = $('.film-cam');
    for (const v of one.querySelectorAll('video')) v.remove();
    const two = one.cloneNode(true);
    for (const im of two.querySelectorAll('img')) { im.removeAttribute('src'); im.removeAttribute('fetchpriority'); }
    two.style.opacity = '0'; one.after(two);
    return [stackOf(one), stackOf(two)];
  })();
  let S = stacks[0], shown = stacks[0];    // S: where the current chapter is drawn; shown: the stack the viewer sees
  let A, B, C, cam, edge, edge2, hedge, lens;
  const use = (st) => { S = st; ({ A, B, C, cam, edge, edge2, hedge, lens } = st); };
  use(S);
  const prompt = $('.film-prompt'), promptText = $('.film-prompt-t');
  const title = $('.film-title'), cap = $('.film-cap'), btn = $('.film-pause');
  const rail = [...root.querySelectorAll('.film-rail button')];
  const BASE = '/assets/pro/film/';
  const VER = '?v=10';
  const assetUrl = (name) => BASE + name + VER;
  const IA = 1600 / 833;                 // every film picture has this shape
  const FULL = [0, 0, 1, 1];
  const FADE = 520;                      // one chapter fading into the next
  const EASE = 'cubic-bezier(0.45, 0, 0.55, 1)';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  const TEST = /[?&]filmtest\b/.test(location.search);   // lets a headless browser step through the film
  const frame = TEST ? (f) => setTimeout(() => f(performance.now()), 16) : (f) => requestAnimationFrame(f);
  const MAXDT = TEST ? 1e9 : 60;
  const CANCEL = { cancel: true };

  let focus = [0.5, 0.5];                // the point of the picture that stays in view when the stage has another shape
  let userPaused = calm, onScreen = true, running = false;
  let index = 0, jump = null, chapGen = 0, length = 1, push = [1, 1], chapStart = 0, chapPausedTotal = 0, chapPauseAt = -1;
  let restSync = null, resizedWhilePaused = false;
  const paused = () => userPaused || !onScreen;

  // Compositor-only line and clip placement across all viewport widths (no layout/reflow, no clip-path raster repaints).
  let box = null;                        // the stage's size, measured once per chapter and on resize, never inside a frame
  function measure() { const r = stage.getBoundingClientRect(); box = { w: Math.max(1, r.width), h: Math.max(1, r.height) }; }
  const pxX = (p) => { if (!box) measure(); return (p / 100) * box.w; };
  const pxY = (p) => { if (!box) measure(); return (p / 100) * box.h; };
  const lineX = (el, p) => { el.style.transform = `translate3d(${pxX(p).toFixed(2)}px, 0, 0)`; };
  const lineY = (el, p) => { el.style.transform = `translate3d(0, ${pxY(p).toFixed(2)}px, 0)`; };

  function geom() {
    if (!box) measure();
    const sa = box.w / box.h;
    const fit = (vis, f) => Math.min(Math.max(f - vis / 2, 0), 1 - vis);
    if (sa >= IA) { const vis = IA / sa; return { vx: 1, ox: 0, vy: vis, oy: fit(vis, focus[1]) }; }
    const vis = sa / IA;
    return { vx: vis, ox: fit(vis, focus[0]), vy: 1, oy: 0 };
  }
  function place() {
    measure();
    const g = geom();
    const x = g.vx < 1 ? (g.ox / (1 - g.vx)) * 100 : 50, y = g.vy < 1 ? (g.oy / (1 - g.vy)) * 100 : 50;
    for (const el of [A, B, C, ...cam.querySelectorAll('.film-v')]) if (el) el.style.objectPosition = `${x.toFixed(2)}% ${y.toFixed(2)}%`;
    cam.style.transformOrigin = `${(focus[0] * 100).toFixed(0)}% ${(focus[1] * 100).toFixed(0)}%`;
    if (restSync) restSync();
  }
  function pct(R) {
    const g = geom();
    return [(R[0] - g.ox) / g.vx * 100, (R[1] - g.oy) / g.vy * 100, R[2] / g.vx * 100, R[3] / g.vy * 100];
  }
  const c0 = (v) => Math.max(0, v);

  function clipStr(R, rev) {
    const [l, t, w, h] = pct(R);
    const round = (R[2] >= 0.999 && R[3] >= 0.999) ? '' : ' round 8px';
    return `inset(${c0(t).toFixed(3)}% ${c0(100 - l - w * rev).toFixed(3)}% ${c0(100 - t - h).toFixed(3)}% ${c0(l).toFixed(3)}%${round})`;
  }
  function clip(el, R, rev) { el.style.clipPath = clipStr(R, rev); }

  function cancelWrapAnims(el) {
    cancelElAnims(el);
    const c = clips.get(el);
    if (c) { cancelElAnims(c.o); cancelElAnims(c.i); }
  }
  function resetWrap(el) {
    cancelWrapAnims(el);
    const c = clips.get(el);
    if (c) {
      c.o.style.visibility = '';
      c.o.style.transform = 'translate3d(0, 0, 0)';
      c.i.style.transform = 'translate3d(0, 0, 0)';
    }
    el.style.transform = 'translate3d(0, 0, 0)';
    el.style.clipPath = 'none';
    el.style.opacity = '';
  }
  function hide(el) {
    cancelWrapAnims(el);
    const c = clips.get(el);
    if (c) {
      c.o.style.visibility = 'hidden';
      c.o.style.transform = 'translate3d(-102%, 0, 0)';
      c.i.style.transform = 'translate3d(0, 0, 0)';
      el.style.transform = 'translate3d(102%, 0, 0)';
      el.style.clipPath = 'none';
    } else {
      el.style.clipPath = 'inset(0 100% 0 0)';
    }
    el.style.opacity = '';
  }
  function revealPose(dir, k) {
    const pctLeft = (1 - k) * 100;
    if (dir === 'r') {
      return { o: `translate3d(${(-pctLeft).toFixed(3)}%, 0, 0)`, i: 'translate3d(0, 0, 0)', im: `translate3d(${pctLeft.toFixed(3)}%, 0, 0)` };
    }
    if (dir === 'l') {
      return { o: `translate3d(${pctLeft.toFixed(3)}%, 0, 0)`, i: 'translate3d(0, 0, 0)', im: `translate3d(${(-pctLeft).toFixed(3)}%, 0, 0)` };
    }
    if (dir === 'd') {
      return { o: `translate3d(0, ${(-pctLeft).toFixed(3)}%, 0)`, i: 'translate3d(0, 0, 0)', im: `translate3d(0, ${pctLeft.toFixed(3)}%, 0)` };
    }
    const a = (0.5 - 0.5 * k) * 100;
    return { o: `translate3d(${a.toFixed(3)}%, 0, 0)`, i: `translate3d(${(-2 * a).toFixed(3)}%, 0, 0)`, im: `translate3d(${a.toFixed(3)}%, 0, 0)` };
  }
  function applyRevealPose(el, dir, k) {
    const c = clips.get(el);
    if (!c) return;
    const p = revealPose(dir, k);
    c.o.style.visibility = '';
    c.o.style.transform = p.o;
    c.i.style.transform = p.i;
    el.style.clipPath = 'none';
    el.style.transform = p.im;
  }

  function lensPct(p, instant) {
    cancelElAnims(lens);
    lens.style.transform = '';
    lens.classList.toggle('instant', !!instant);
    lens.style.left = p[0] + '%'; lens.style.top = p[1] + '%'; lens.style.width = p[2] + '%'; lens.style.height = p[3] + '%';
    lens.classList.remove('out');
  }
  const lensTo = (R, instant) => lensPct(pct(R), instant);

  // Off-main-thread Web Animations API tracking so pause/resume and chapter jumps stay synchronous & stutter-free.
  const activeAnims = new Set();
  let camAnim = null, railAnim = null;

  function freezeCamAnim() {
    if (!camAnim) return;
    const target = camAnim.effect && camAnim.effect.target;
    if (target) {
      const cs = getComputedStyle(target).transform;
      if (cs && cs !== 'none') target.style.transform = cs;
    }
    camAnim.cancel();
    camAnim = null;
  }
  function cancelElAnims(el) {
    for (const a of [...activeAnims]) {
      if (a.effect && a.effect.target === el) {
        activeAnims.delete(a);
        a.cancel();
      }
    }
  }
  function stopChapterAnims() {
    ++chapGen;
    resizedWhilePaused = false;
    freezeCamAnim();
    if (railAnim) { railAnim.cancel(); railAnim = null; }
    for (const a of [...activeAnims]) a.cancel();
    activeAnims.clear();
  }
  function syncAnimPlayState() {
    const p = paused();
    const now = performance.now();
    if (p && chapPauseAt < 0) chapPauseAt = now;
    else if (!p && chapPauseAt >= 0) { chapPausedTotal += now - chapPauseAt; chapPauseAt = -1; }
    for (const a of [camAnim, railAnim, ...activeAnims]) {
      if (!a) continue;
      if (p) a.pause(); else if (a.playState === 'paused') a.play();
    }
    if (p) {
      for (const v of root.querySelectorAll('.film-v')) if (!v.paused) v.pause();
    } else if (S && S.cam) {
      for (const v of S.cam.querySelectorAll('.film-v.on')) safePlay(v);
    }
  }

  function startCameraAndRail(ms) {
    freezeCamAnim();
    if (railAnim) { railAnim.cancel(); railAnim = null; }
    chapStart = performance.now();
    chapPausedTotal = 0;
    chapPauseAt = paused() ? chapStart : -1;
    if (!TEST && cam.animate) {
      if (push[0] !== 1 || push[1] !== 1) {
        camAnim = cam.animate(
          [{ transform: `scale(${push[0]})` }, { transform: `scale(${push[1]})` }],
          { duration: Math.max(200, ms), easing: 'linear', fill: 'forwards' }
        );
        if (paused()) camAnim.pause();
      } else {
        cam.style.transform = '';
      }
      const on = rail[index];
      if (on) {
        try {
          railAnim = on.animate(
            [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
            { duration: Math.max(200, ms), easing: 'linear', fill: 'forwards', pseudoElement: '::before' }
          );
          if (paused()) railAnim.pause();
        } catch {
          // Engines without KeyframeEffectOptions.pseudoElement skip the rail progress bar fill.
        }
      }
    }
  }

  function tickTestFallback(dt) {
    if (!TEST && cam.animate) return;
    const k = Math.min(1, (elapsedChapterMs() + dt) / Math.max(1, length));
    const on = rail[index];
    if (on) on.style.setProperty('--p', k.toFixed(4));
    if (push[0] !== 1 || push[1] !== 1) {
      cam.style.transform = `scale(${(push[0] + (push[1] - push[0]) * k).toFixed(4)})`;
    } else {
      cam.style.transform = '';
    }
  }

  function elapsedChapterMs() {
    const now = performance.now();
    const extraPause = chapPauseAt >= 0 ? now - chapPauseAt : 0;
    return Math.max(0, now - chapStart - chapPausedTotal - extraPause);
  }

  // Run one or more Web Animations API tracks in lockstep on the compositor and await completion.
  function runWaapi(specs, ms, easing = EASE) {
    const gen = chapGen;
    if (TEST || !stage.animate) {
      return tweenJs(ms, (k) => { for (const sp of specs) if (sp.js) sp.js(k); });
    }
    return new Promise((resolve, reject) => {
      if (jump !== null || gen !== chapGen) return reject(CANCEL);
      const anims = specs.map((sp) => {
        const a = sp.el.animate(sp.keyframes, { duration: ms, easing, fill: 'forwards' });
        if (paused()) a.pause();
        activeAnims.add(a);
        return a;
      });
      let settled = false;
      let cancelCheck = 0;
      const cleanup = () => {
        if (cancelCheck) cancelAnimationFrame(cancelCheck);
        for (const a of anims) activeAnims.delete(a);
      };
      const pollCancel = () => {
        if (settled) return;
        if (jump !== null || gen !== chapGen) {
          settled = true;
          cleanup();
          for (const a of anims) a.cancel();
          reject(CANCEL);
          return;
        }
        cancelCheck = requestAnimationFrame(pollCancel);
      };
      cancelCheck = requestAnimationFrame(pollCancel);
      Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
        if (settled) return;
        settled = true;
        cleanup();
        if (jump !== null || gen !== chapGen) return reject(CANCEL);
        for (const sp of specs) if (sp.commit) sp.commit();
        for (const a of anims) a.cancel();
        resolve();
      });
    });
  }

  let holding = false, heldCap = null, heldTitle = null;
  let capTimer = 0;
  function say(text) {
    if (holding) { heldCap = text; return; }
    if (cap.textContent === text) return;
    cap.classList.add('swap'); clearTimeout(capTimer);
    capTimer = setTimeout(() => { cap.textContent = text; cap.classList.remove('swap'); }, 150);
  }
  const later = (ms, chapter, text) => {
    const gen = chapGen;
    sleep(ms).then(() => { if (jump === null && gen === chapGen && CHAPTERS[index] && CHAPTERS[index].run === chapter) say(text); }, () => {});
  };
  let titleTimer = 0;
  function head(text) {
    if (holding) { heldTitle = text; return; }
    if (title.textContent === text) return;
    title.classList.add('swap'); clearTimeout(titleTimer);
    titleTimer = setTimeout(() => { title.textContent = text; title.classList.remove('swap'); }, 170);
  }

  let parked = [];
  function wake() {
    if (resizedWhilePaused && !paused()) {
      resizedWhilePaused = false;
      if (running && jump === null) {
        measure();
        jump = index;
      }
    }
    syncAnimPlayState();
    const steps = parked; parked = [];
    for (const step of steps) frame(step);
  }
  function tweenJs(ms, fn) {
    const gen = chapGen;
    return new Promise((resolve, reject) => {
      let spent = 0, last = -1;
      const step = (now) => {
        if (jump !== null || gen !== chapGen) return reject(CANCEL);
        if (paused()) { last = -1; parked.push(step); return; }
        const dt = last < 0 ? 0 : Math.min(now - last, MAXDT); last = now;
        tickTestFallback(dt);
        spent += dt;
        const k = Math.min(1, spent / ms);
        fn(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        if (k < 1) frame(step); else resolve();
      };
      frame(step);
    });
  }
  const sleep = (ms) => tweenJs(ms, () => {});

  // Persistent pre-decoded image & dedicated <video> element pool (versioned HTTP URLs, zero blob: WebKit stalls).
  const videoPool = new Map();
  const playLocks = new WeakMap();
  const decodedImages = new Map();
  function makeVideoEl(name) {
    const v = document.createElement('video');
    v.className = 'film-l film-v';
    v.width = 1600;
    v.height = 832;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('muted', '');
    v.preload = 'auto';
    v.tabIndex = -1;
    v.setAttribute('aria-hidden', 'true');
    v.src = assetUrl(name);
    poolHost.appendChild(v);
    v.load();
    return v;
  }
  function warmVideo(name) {
    if (!videoPool.has(name)) videoPool.set(name, makeVideoEl(name));
    return videoPool.get(name);
  }
  function warmImage(name) {
    if (!decodedImages.has(name)) {
      const p = new Promise((resolve) => {
        const im = new Image();
        im.decoding = 'async';
        im.src = assetUrl(name);
        const done = () => resolve(im);
        if (im.decode) im.decode().then(done, done);
        else { im.onload = done; im.onerror = done; }
      });
      decodedImages.set(name, p);
    }
    return decodedImages.get(name);
  }
  function warm(names) {
    for (const name of names) {
      if (/\.mp4$/.test(name)) warmVideo(name);
      else warmImage(name);
    }
  }
  async function pictures(pairs) {
    const gen = chapGen;
    const waits = pairs.map(async ([el, name]) => {
      await warmImage(name);
      if (jump !== null || gen !== chapGen) throw CANCEL;
      const want = assetUrl(name);
      if (el.getAttribute('src') !== want) el.setAttribute('src', want);
      return (el.decode ? el.decode() : Promise.resolve()).then(() => true, () => el.complete && el.naturalWidth > 0);
    });
    const done = await Promise.race([Promise.all(waits), new Promise((r) => setTimeout(() => r(null), 4000))]);
    if (jump !== null || gen !== chapGen) throw CANCEL;
    return !!done && done.every(Boolean);
  }
  function awaitMedia(v, events, ms) {
    const gen = chapGen;
    return new Promise((resolve, reject) => {
      if (jump !== null || gen !== chapGen) return reject(CANCEL);
      let settled = false, raf = 0;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (raf) cancelAnimationFrame(raf);
        for (const ev of events) v.removeEventListener(ev, done);
        if (jump !== null || gen !== chapGen) reject(CANCEL); else resolve();
      };
      const timer = setTimeout(done, ms);
      for (const ev of events) v.addEventListener(ev, done);
      const checkJump = () => {
        if (settled) return;
        if (jump !== null || gen !== chapGen) { done(); return; }
        raf = requestAnimationFrame(checkJump);
      };
      raf = requestAnimationFrame(checkJump);
    });
  }
  async function prepareClip(name, immediateOn) {
    const gen = chapGen;
    if (jump !== null || gen !== chapGen) throw CANCEL;
    let v = warmVideo(name);
    let ephemeral = false, attached = false;
    if (v.parentElement === shown.cam && shown !== S) {
      v = makeVideoEl(name);
      v.dataset.ephemeral = '1';
      ephemeral = true;
    }
    try {
      if (!v.paused) v.pause();
      v.classList.remove('on');
      if (v.readyState < 4) await awaitMedia(v, ['canplaythrough'], 1800);
      if (v.readyState < 3) await awaitMedia(v, ['canplay', 'canplaythrough'], 1700);
      if (jump !== null || gen !== chapGen) throw CANCEL;
      if (v.readyState < 2) return null;
      if (v.ended || v.currentTime > 0.001) {
        const seekWait = awaitMedia(v, ['seeked'], 400);
        v.currentTime = 0;
        await seekWait;
      }
      if (jump !== null || gen !== chapGen) throw CANCEL;
      v.playbackRate = 1;
      if (v.parentElement !== cam) cam.insertBefore(v, edge);
      attached = true;
      place();
      if (immediateOn) {
        A.style.visibility = 'hidden';
        v.style.transition = 'none';
        v.classList.add('on');
      } else {
        v.style.transition = '';
      }
      return v;
    } finally {
      if (ephemeral && !attached) {
        v.pause(); v.removeAttribute('src'); v.load(); v.remove();
      }
    }
  }
  function safePlay(v, onFail) {
    if (!v || paused() || playLocks.get(v) || v.ended) return;
    if (v.duration > 0 && v.currentTime >= v.duration - 0.025) return;
    if (!v.paused) return;
    playLocks.set(v, true);
    const p = v.play();
    if (p && p.then) {
      p.then(
        () => { playLocks.set(v, false); if (paused() && !v.paused) v.pause(); },
        (err) => {
          playLocks.set(v, false);
          if (paused() || (err && err.name === 'AbortError')) return;
          if (onFail) onFail();
        }
      );
    } else {
      playLocks.set(v, false);
    }
  }

  async function wipe(el, R, ms) {
    resetWrap(el);
    const [l, t, w, h] = pct(R);
    edge.style.top = c0(t) + '%'; edge.style.height = Math.min(100, h) + '%'; edge.classList.add('on');
    const cStart = clipStr(R, 0), cEnd = clipStr(R, 1);
    el.style.clipPath = cStart;
    const x0 = `translate3d(${pxX(l).toFixed(2)}px, 0, 0)`, x1 = `translate3d(${pxX(l + w).toFixed(2)}px, 0, 0)`;
    try {
      await runWaapi([
        { el, keyframes: [{ clipPath: cStart }, { clipPath: cEnd }], commit: () => { el.style.clipPath = cEnd; }, js: (k) => clip(el, R, k) },
        { el: edge, keyframes: [{ transform: x0 }, { transform: x1 }], commit: () => { edge.style.transform = x1; }, js: (k) => lineX(edge, l + w * k) },
      ], ms);
    } finally { edge.classList.remove('on'); }
  }

  // Pure GPU-compositor translate3d wipe (zero clip-path raster repaints across Safari, Chrome, and Firefox).
  async function reveal(el, dir, ms, from = 0, to = 1) {
    cancelWrapAnims(el);
    measure();
    edge.style.top = '0'; edge.style.height = '100%'; edge2.style.top = '0'; edge2.style.height = '100%';
    const lines = dir === 'd' ? [hedge] : dir === 'c' ? [edge, edge2] : [edge];
    const c = clips.get(el);
    const p0 = revealPose(dir, from), p1 = revealPose(dir, to);
    applyRevealPose(el, dir, from);
    lines.forEach((e) => e.classList.add('on'));
    const specs = [
      { el: c.o, keyframes: [{ transform: p0.o }, { transform: p1.o }], commit: () => { c.o.style.transform = p1.o; }, js: (t) => applyRevealPose(el, dir, from + (to - from) * t) },
      { el, keyframes: [{ transform: p0.im }, { transform: p1.im }], commit: () => { el.style.transform = p1.im; } },
    ];
    if (dir === 'c') {
      specs.push({ el: c.i, keyframes: [{ transform: p0.i }, { transform: p1.i }], commit: () => { c.i.style.transform = p1.i; } });
    }
    if (dir === 'r') {
      const x0 = `translate3d(${pxX(100 * from).toFixed(2)}px, 0, 0)`, x1 = `translate3d(${pxX(100 * to).toFixed(2)}px, 0, 0)`;
      specs.push({ el: edge, keyframes: [{ transform: x0 }, { transform: x1 }], commit: () => { edge.style.transform = x1; }, js: (t) => lineX(edge, 100 * (from + (to - from) * t)) });
    } else if (dir === 'l') {
      const x0 = `translate3d(${pxX(100 - 100 * from).toFixed(2)}px, 0, 0)`, x1 = `translate3d(${pxX(100 - 100 * to).toFixed(2)}px, 0, 0)`;
      specs.push({ el: edge, keyframes: [{ transform: x0 }, { transform: x1 }], commit: () => { edge.style.transform = x1; }, js: (t) => lineX(edge, 100 - 100 * (from + (to - from) * t)) });
    } else if (dir === 'd') {
      const y0 = `translate3d(0, ${pxY(100 * from).toFixed(2)}px, 0)`, y1 = `translate3d(0, ${pxY(100 * to).toFixed(2)}px, 0)`;
      specs.push({ el: hedge, keyframes: [{ transform: y0 }, { transform: y1 }], commit: () => { hedge.style.transform = y1; }, js: (t) => lineY(hedge, 100 * (from + (to - from) * t)) });
    } else {
      const l0 = `translate3d(${pxX(50 - 50 * from).toFixed(2)}px, 0, 0)`, l1 = `translate3d(${pxX(50 - 50 * to).toFixed(2)}px, 0, 0)`;
      const r0 = `translate3d(${pxX(50 + 50 * from).toFixed(2)}px, 0, 0)`, r1 = `translate3d(${pxX(50 + 50 * to).toFixed(2)}px, 0, 0)`;
      specs.push({ el: edge, keyframes: [{ transform: l0 }, { transform: l1 }], commit: () => { edge.style.transform = l1; }, js: (t) => lineX(edge, 50 - 50 * (from + (to - from) * t)) });
      specs.push({ el: edge2, keyframes: [{ transform: r0 }, { transform: r1 }], commit: () => { edge2.style.transform = r1; }, js: (t) => lineX(edge2, 50 + 50 * (from + (to - from) * t)) });
    }
    let rests = false;
    try {
      await runWaapi(specs, ms);
      rests = to < 1;
    } finally { if (!rests) lines.forEach((e) => e.classList.remove('on')); }
  }

  function still(st) {
    for (const v of st.cam.querySelectorAll('.film-v')) if (!v.paused) v.pause();
    for (const e of [st.edge, st.edge2, st.hedge]) e.classList.remove('on');
    st.lens.classList.add('out');
  }
  function empty(st) {
    if (st === S) restSync = null;
    still(st);
    for (const el of [st.cam, st.A, st.edge, st.edge2, st.hedge, st.lens]) if (el) cancelElAnims(el);
    st.cam.style.transform = ''; st.cam.style.background = ''; st.A.style.visibility = '';
    for (const v of [...st.cam.querySelectorAll('.film-v')]) {
      cancelElAnims(v);
      v.classList.remove('on'); v.style.clipPath = ''; v.style.transition = '';
      if (v.dataset.ephemeral === '1') { v.removeAttribute('src'); v.load(); v.remove(); }
      else poolHost.appendChild(v);
    }
    hide(st.B); hide(st.C);
  }
  function settle() {
    cam.style.opacity = '1';
    if (shown !== S) { shown.cam.style.opacity = '0'; empty(shown); shown = S; }
  }
  function begin() {
    stopChapterAnims();
    clearTimeout(capTimer); clearTimeout(titleTimer);
    if (S !== shown && parseFloat(S.cam.style.opacity) > 0) settle();
    if (S === shown) { use(stacks[1 - stacks.indexOf(shown)]); cam.style.zIndex = '2'; shown.cam.style.zIndex = '1'; }
    still(shown); empty(S); cam.style.opacity = '0';
    prompt.classList.remove('on');
    holding = true; heldCap = heldTitle = null;
  }
  function release() {
    if (!holding) return;
    holding = false;
    const t = heldTitle !== null ? heldTitle : CHAPTERS[index].title;
    if (title.textContent === t) title.classList.remove('swap'); else head(t);
    if (heldCap === null || cap.textContent === heldCap) cap.classList.remove('swap'); else say(heldCap);
  }
  async function enter() {
    const gen = chapGen;
    startCameraAndRail(length);
    head(CHAPTERS[index].title);
    if (S === shown) { release(); await sleep(180); return; }
    title.classList.add('swap'); cap.classList.add('swap');
    sleep(Math.round(FADE * 0.45)).then(() => { if (jump === null && gen === chapGen) release(); }, () => {});
    try {
      await runWaapi([
        { el: cam, keyframes: [{ opacity: 0 }, { opacity: 1 }], commit: () => { cam.style.opacity = '1'; }, js: (k) => { cam.style.opacity = k.toFixed(3); if (k > 0.45) release(); } },
      ], FADE);
    } finally { if (jump === null && gen === chapGen) release(); }
    settle();
  }
  // Hardware-decoded single-stream 60fps video monitor with stall watchdog (never spams play(), never freezes on EOF).
  async function waitClipEnd(v, tail = 0) {
    const gen = chapGen;
    let done = false;
    const finish = () => { done = true; };
    v.addEventListener('ended', finish, { once: true });
    v.addEventListener('error', finish, { once: true });
    const maxMs = Math.max(2500, ((v.duration && isFinite(v.duration)) ? v.duration : 4.5) * 1000 + 800);
    let shownMs = 0, stallMs = 0, lastCt = v.currentTime, last = -1;
    try {
      await new Promise((resolve, reject) => {
        const tick = (now) => {
          if (jump !== null || gen !== chapGen) return reject(CANCEL);
          if (done || v.ended || (v.duration > 0 && v.currentTime >= v.duration - 0.025) || shownMs >= maxMs) return resolve();
          if (paused()) { if (!v.paused) v.pause(); last = -1; parked.push(tick); return; }
          const dt = last < 0 ? 0 : Math.min(now - last, MAXDT); last = now;
          tickTestFallback(dt);
          shownMs += dt;
          const ct = v.currentTime;
          if (Math.abs(ct - lastCt) > 0.001) { lastCt = ct; stallMs = 0; }
          else if (shownMs > 650) { stallMs += dt; if (stallMs > 1100) return resolve(); }
          if (v.paused) safePlay(v, finish);
          frame(tick);
        };
        frame(tick);
      });
    } finally {
      v.removeEventListener('ended', finish);
      v.removeEventListener('error', finish);
    }
    if (tail > 0) await sleep(tail);
  }

  // 0. Best, standard in 0.8.0: Plaza de Espana in Seville and the Danxia hills in Zhangye at sunset, all four frames
  // pre-decoded upfront and displayed at 1:1 unscaled resolution for rock-solid pixel comparison.
  async function best() {
    focus = [0.5, 0.5]; push = [1, 1];
    const [ok] = await Promise.all([
      pictures([[A, 'seville-small.webp'], [C, 'seville.webp'], [B, 'danxia.webp']]),
      warmImage('danxia-small.webp'),
    ]);
    if (!ok) return;
    hide(B); hide(C);
    place(); say('Plaza de España, Seville: a small copy of the photo');
    await enter(); await sleep(460);
    say('Four times the size with Best (RealPLKSR NomosWebPhoto), standard from 0.8.0');
    await reveal(C, 'l', 1200); await sleep(1900);
    const gen = chapGen;
    A.setAttribute('src', assetUrl('danxia-small.webp'));
    await (A.decode ? A.decode().catch(() => {}) : Promise.resolve());
    if (jump !== null || gen !== chapGen) throw CANCEL;
    say('The Danxia hills at sunset, Zhangye: a small copy of the photo');
    await runWaapi([
      { el: C, keyframes: [{ opacity: 1 }, { opacity: 0 }], commit: () => hide(C), js: (k) => { C.style.opacity = String(1 - k); } },
    ], 540);
    hide(C); await sleep(420);
    say('Four times the size with Best');
    await reveal(B, 'r', 1200); await sleep(1900);
  }

  // 1. Expand: an 800 x 833 middle crop of the ridge above Lenk, expanded 400 pixels on each side.
  const EXPAND_ORIG = [0.25, 0, 0.5, 1];
  async function expand() {
    focus = [0.5, 0.5]; push = [1, 1];
    if (!await pictures([[B, 'lenk-expand.webp']])) return;
    A.style.visibility = 'hidden'; cam.style.background = '#000';
    let l = 25, start = 0.5;
    const syncExpandHold = () => {
      l = Math.max(4, pct(EXPAND_ORIG)[0]);
      start = Math.min(0.92, Math.max(0.2, 1 - (2 * l) / 100));
      applyRevealPose(B, 'c', start);
    };
    restSync = syncExpandHold;
    place();
    say('A ridge above Lenk, as photographed');
    await enter();
    restSync = () => { syncExpandHold(); lensPct([l, 0, 100 - 2 * l, 100], true); };
    lensPct([l, 0, 100 - 2 * l, 100], true);
    await sleep(800);
    restSync = () => { const nl = Math.max(4, pct(EXPAND_ORIG)[0]); lensPct([nl, 0, 100 - 2 * nl, 100], true); };
    say('LocalSR fills in both sides. The original pixels stay untouched.');
    await reveal(B, 'c', 1350, start, 1);
    await sleep(680);
    restSync = null;
    lens.classList.add('out');
    await sleep(1600);
  }

  // 2. Colour: a trail-camera fox, followed by the 59.94fps zero-B-frame colour-propagated walk clip.
  const HEAD = [0.225, 0.13, 0.26, 0.58];
  async function fox() {
    focus = [0.36, 0.3]; push = [1, 1];
    const [ok, v] = await Promise.all([
      pictures([[A, 'fox-camera.webp'], [B, 'fox-denoised.webp'], [C, 'fox-colour.webp']]),
      prepareClip('fox-walk-60.mp4', false),
    ]);
    if (!ok) return;
    resetWrap(B); resetWrap(C);
    let bRev = 0, cRev = 0, showHeadLens = false;
    restSync = () => {
      clip(B, HEAD, bRev);
      clip(C, HEAD, cRev);
      if (showHeadLens) lensTo(HEAD, true);
    };
    place();
    say('A fox on Yvonne Reisner’s trail camera, October 2021');
    await enter();
    showHeadLens = true; lensTo(HEAD, true); await sleep(260);
    await wipe(B, HEAD, 460); bRev = 1; await sleep(100);
    say('Noise removed, then colour. The colours are the model’s guess.');
    await wipe(C, HEAD, 600); cRev = 1; await sleep(300);
    restSync = null;
    const pHead = pct(HEAD), pFull = pct(FULL);
    const cHead = clipStr(HEAD, 1), cFull = clipStr(FULL, 1);
    const dx = pxX(pFull[0] - pHead[0]), dy = pxY(pFull[1] - pHead[1]);
    const sx = pFull[2] / Math.max(0.1, pHead[2]), sy = pFull[3] / Math.max(0.1, pHead[3]);
    const lensEnd = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    await runWaapi([
      { el: C, keyframes: [{ clipPath: cHead }, { clipPath: cFull }], commit: () => { C.style.clipPath = 'none'; }, js: (k) => clip(C, HEAD.map((x, i) => x + (FULL[i] - x) * k), 1) },
      { el: lens, keyframes: [{ transform: 'translate3d(0, 0, 0) scale(1, 1)' }, { transform: lensEnd }], commit: () => { lens.style.transform = lensEnd; }, js: (k) => { lensPct(pct(HEAD.map((x, i) => x + (FULL[i] - x) * k)), true); } },
    ], 620);
    lens.classList.add('out');
    await sleep(120);
    if (v) {
      say('The clip runs on, and the colour holds from frame to frame.');
      safePlay(v);
      v.classList.add('on');
      await waitClipEnd(v, 220);
    } else await sleep(900);
  }

  // 3. Upscale: 480-pixel copy enlarged four times with WinkyUpscaler V2 Detailed by Luca Castelli.
  const BODY = 0.545;
  async function upscale() {
    focus = [0.5, 0.45]; push = [1, 1];
    if (!await pictures([[A, 'butterfly-small.webp'], [B, 'butterfly.webp']])) return;
    place(); say('A copy of a photo, 480 pixels wide');
    await enter(); await sleep(420);
    const calcRest = () => { const g = geom(); return Math.min(0.72, Math.max(0.28, (BODY - g.ox) / g.vx)); };
    let rest = calcRest();
    say('Four times the size with WinkyUpscaler V2 Detailed by Luca Castelli');
    await reveal(B, 'r', 720, 0, rest);
    restSync = () => { rest = calcRest(); applyRevealPose(B, 'r', rest); lineX(edge, 100 * rest); };
    await sleep(680);
    restSync = null;
    await reveal(B, 'r', 720, rest, 1); await sleep(1300);
  }

  // 4. Faces: single-stream zero-B-frame 60fps wipe.
  async function faces() {
    focus = [0.5, 0.42]; push = [1, 1];
    const v = await prepareClip('faces-wipe.mp4', true);
    if (!v) return;
    say('A 400-pixel synthetic portrait clip (Google Flow)');
    safePlay(v);
    await enter();
    later(1400, faces, 'Enlarged four times with LocalSR Faces, frame by frame');
    await waitClipEnd(v);
  }

  // 5. Anime: single-stream zero-B-frame 59.94fps wipe over crisp 2D drawings (zero RIFE line-art warp).
  async function anime() {
    focus = [0.5, 0.45]; push = [1, 1];
    const v = await prepareClip('anime-wipe.mp4', true);
    if (!v) return;
    say('A 412-pixel copy of a scene from Hero (Blender Studio, CC BY 4.0)');
    safePlay(v);
    await enter();
    later(1100, anime, 'Four times the size, frame by frame');
    await waitClipEnd(v);
  }

  // 6. Blur: a blurred copy of a photo, repaired from the middle outwards.
  async function blur() {
    focus = [0.42, 0.4]; push = [1, 1];
    if (!await pictures([[A, 'pub-blurred.webp'], [B, 'pub.webp']])) return;
    place(); say('A blurred copy of a photo: The Temple Bar, Dublin');
    await enter(); await sleep(620);
    say('Blur repaired');
    await reveal(B, 'c', 1050); await sleep(1650);
  }

  // 7. Old scans: repaired and enlarged first, then coloured, from the top down like a scanner.
  async function scan() {
    focus = [0.5, 0.5]; push = [1, 1];
    if (!await pictures([[A, 'scan.webp'], [B, 'scan-clean.webp'], [C, 'scan-colour.webp']])) return;
    place(); say('Basel in 1913: a small JPEG copy of a scan from the Swiss National Library');
    await enter(); await sleep(560);
    await reveal(B, 'd', 820); await sleep(280);
    say('JPEG damage removed, enlarged, then coloured. The colours are the model’s guess.');
    await reveal(C, 'd', 1080); await sleep(1700);
  }

  // 8. Edit with a prompt: the words are typed, the picture changes.
  const ASK = 'Make it a snowy winter day';
  async function edit() {
    focus = [0.5, 0.55]; push = [1, 1];
    if (!await pictures([[A, 'edit-before.webp'], [B, 'edit-after.webp']])) return;
    place(); say('Beatenberg above Lake Thun, in May'); promptText.textContent = '';
    await enter(); await sleep(420);
    prompt.classList.add('on');
    await tweenJs(900, (k) => { promptText.textContent = ASK.slice(0, Math.round(ASK.length * k)); });
    promptText.textContent = ASK; await sleep(380);
    say('Edited with Qwen Image Edit in LocalSR’s edit runtime, then enlarged. The original stays as it was.');
    resetWrap(B); B.style.opacity = '0';
    await runWaapi([
      { el: B, keyframes: [{ opacity: 0 }, { opacity: 1 }], commit: () => { B.style.opacity = '1'; }, js: (k) => { B.style.opacity = String(k); } },
    ], 1000);
    await sleep(1500); prompt.classList.remove('on'); await sleep(220);
  }

  // 9. Noise: a dune under the stars, phone photo at ISO 10,000.
  async function night() {
    focus = [0.45, 0.5]; push = [1, 1];
    if (!await pictures([[A, 'night-before.webp'], [B, 'night-after.webp']])) return;
    place(); say('A phone photo at ISO 10,000');
    await enter(); await sleep(620);
    say('Noise removed');
    await reveal(B, 'l', 1100); await sleep(1600);
  }

  // 10. Video: single-stream zero-B-frame 59.94fps wipe.
  async function video() {
    focus = [0.5, 0.5]; push = [1, 1];
    const v = await prepareClip('street-wipe.mp4', true);
    if (!v) return;
    say('A 640-pixel copy of a clip, Seoul at dusk');
    safePlay(v);
    await enter();
    later(1000, video, 'Four times the size, frame by frame');
    await waitClipEnd(v);
  }

  const CHAPTERS = [
    { run: best, title: 'Best, now standard', ms: 8900, files: ['seville-small.webp', 'seville.webp', 'danxia-small.webp', 'danxia.webp'] },
    { run: expand, title: 'Expand a photo', ms: 5030, files: ['lenk-expand.webp'] },
    { run: fox, title: 'Add colour', ms: 6450, files: ['fox-camera.webp', 'fox-denoised.webp', 'fox-colour.webp', 'fox-walk-60.mp4'] },
    { run: upscale, title: 'Enlarge four times', ms: 4340, files: ['butterfly-small.webp', 'butterfly.webp'] },
    { run: faces, title: 'Restore faces', ms: 9900, files: ['faces-wipe.mp4'] },
    { run: anime, title: 'Anime and line art', ms: 3840, files: ['anime-wipe.mp4'] },
    { run: blur, title: 'Unblur photos', ms: 3840, files: ['pub-blurred.webp', 'pub.webp'] },
    { run: scan, title: 'Restore old photos', ms: 4960, files: ['scan.webp', 'scan-clean.webp', 'scan-colour.webp'] },
    { run: edit, title: 'Edit with a prompt', ms: 4940, files: ['edit-before.webp', 'edit-after.webp'] },
    { run: night, title: 'Remove noise', ms: 3840, files: ['night-before.webp', 'night-after.webp'] },
    { run: video, title: 'Upscale video', ms: 3410, files: ['street-wipe.mp4'] },
  ].slice(0, rail.length || 11);

  function mark(i) {
    index = i; length = CHAPTERS[i].ms;
    rail.forEach((b, n) => { b.setAttribute('aria-current', String(n === i)); b.classList.toggle('done', n < i); b.style.setProperty('--p', '0'); });
    warm(CHAPTERS[i].files); warm(CHAPTERS[(i + 1) % CHAPTERS.length].files);
  }
  async function run() {
    if (running) return; running = true;
    setTimeout(() => {
      if (!calm) warm(['fox-walk-60.mp4', 'faces-wipe.mp4', 'anime-wipe.mp4', 'street-wipe.mp4']);
    }, 1800);
    let first = true;
    for (;;) {
      try {
        if (first) { ++chapGen; empty(S); } else begin();
        first = false; mark(index);
        await CHAPTERS[index].run();
        const took = elapsedChapterMs();
        if (took > 1000) CHAPTERS[index].ms = Math.round(took);
        index = (index + 1) % CHAPTERS.length;
      } catch (error) {
        if (error !== CANCEL) throw error;
        stopChapterAnims();
        index = jump; jump = null;
      }
    }
  }

  function setPaused(p) {
    userPaused = p;
    btn.classList.toggle('is-paused', p);
    btn.setAttribute('aria-label', p ? 'Play the film' : 'Pause the film');
    syncAnimPlayState();
    if (!p) { run(); wake(); }
  }
  btn.addEventListener('click', () => setPaused(!userPaused));
  btn.hidden = false;
  rail.forEach((b, n) => b.addEventListener('click', () => {
    if (n >= CHAPTERS.length) return;
    if (running) { jump = n; if (userPaused) setPaused(false); else wake(); } else { index = n; setPaused(false); }
  }));
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; syncAnimPlayState(); if (onScreen) wake(); }, { threshold: 0.15 }).observe(stage);
  let resizeTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (running && activeAnims.size > 0) {
        if (paused()) {
          resizedWhilePaused = true;
          place();
        } else if (jump === null) {
          resizedWhilePaused = false;
          measure();
          jump = index;
          wake();
        }
      } else {
        place();
      }
    }, 120);
  });

  root.classList.add('film-live');
  if (calm) {
    focus = [0.5, 0.5]; pictures([[A, 'seville-small.webp'], [C, 'seville.webp']]).then(() => { if (!userPaused || index !== 0) return; place(); hide(B); resetWrap(C); }, () => {});
    lens.classList.add('out'); index = 0; rail.forEach((b, n) => b.setAttribute('aria-current', String(n === 0)));
    title.textContent = CHAPTERS[0].title;
    cap.textContent = 'Plaza de España, Seville: a small copy, enlarged four times with Best.';
    btn.classList.add('is-paused'); btn.setAttribute('aria-label', 'Play the film');
  } else if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { near.disconnect(); run(); } }, { rootMargin: '600px 0px' });
    near.observe(stage);
  } else {
    run();
  }
})();
