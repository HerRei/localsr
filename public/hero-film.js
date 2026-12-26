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
  // Two identical stacks of layers. One is on screen; the next chapter is built in the other and fades in over it,
  // so a chapter change never passes through black.
  const stackOf = (cam) => {
    const q = (s) => cam.querySelector(s);
    return { cam, A: q('.film-a'), B: q('.film-b'), C: q('.film-c'), V: q('.film-v'), W: q('.film-w'), edge: q('.film-edge'), edge2: q('.film-edge2'), hedge: q('.film-hedge'), lens: q('.film-lens') };
  };
  const stacks = (() => {
    const one = $('.film-cam'), two = one.cloneNode(true);
    for (const im of two.querySelectorAll('img')) { im.removeAttribute('src'); im.removeAttribute('fetchpriority'); }
    two.style.opacity = '0'; one.after(two);
    return [stackOf(one), stackOf(two)];
  })();
  let S = stacks[0], shown = stacks[0];    // S: where the current chapter is drawn; shown: the stack the viewer sees
  let A, B, C, V, W, cam, edge, edge2, hedge, lens;
  const use = (st) => { S = st; ({ A, B, C, V, W, cam, edge, edge2, hedge, lens } = st); };
  use(S);
  const prompt = $('.film-prompt'), promptText = $('.film-prompt-t');
  const title = $('.film-title'), cap = $('.film-cap'), btn = $('.film-pause');
  const rail = [...root.querySelectorAll('.film-rail button')];
  const BASE = '/assets/pro/film/';
  const IA = 1600 / 833;                 // every film picture has this shape
  const FULL = [0, 0, 1, 1];
  const FADE = 520;                      // one chapter fading into the next
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  const TEST = /[?&]filmtest\b/.test(location.search);   // lets a headless browser step through the film
  const frame = TEST ? (f) => setTimeout(() => f(performance.now()), 16) : (f) => requestAnimationFrame(f);
  const MAXDT = TEST ? 1e9 : 60;         // a frame never counts for more than this (tab switches)
  const CANCEL = { cancel: true };

  let focus = [0.5, 0.5];                // the point of the picture that stays in view when the stage has another shape
  let userPaused = calm, onScreen = true, running = false;
  let index = 0, jump = null, clock = 0, length = 1, push = [1, 1.07];
  const paused = () => userPaused || !onScreen;

  // Picture coordinates (0..1) -> stage percent. The pictures are drawn with object-fit: cover.
  const small = matchMedia('(max-width: 700px)').matches;
  // Where a line stands, in percent of the stage. On phones it is moved with transform (no layout), else with left/top.
  const lineX = (el, p) => { if (small) { if (!box) measure(); el.style.transform = `translateX(${(p / 100 * box.w).toFixed(1)}px)`; } else el.style.left = p + '%'; };
  const lineY = (el, p) => { if (small) { if (!box) measure(); el.style.transform = `translateY(${(p / 100 * box.h).toFixed(1)}px)`; } else el.style.top = p + '%'; };
  let box = null;                        // the stage's size, measured once per chapter and on resize, never inside a frame
  function measure() { const r = stage.getBoundingClientRect(); box = { w: r.width, h: Math.max(1, r.height) }; }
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
    for (const el of [A, B, C, V, W]) el.style.objectPosition = `${x.toFixed(2)}% ${y.toFixed(2)}%`;
    cam.style.transformOrigin = `${(focus[0] * 100).toFixed(0)}% ${(focus[1] * 100).toFixed(0)}%`;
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
    const round = (R[2] >= 0.999 && R[3] >= 0.999) ? '' : ' round 8px';
    el.style.clipPath = `inset(${c0(t).toFixed(3)}% ${c0(100 - l - w * rev).toFixed(3)}% ${c0(100 - t - h).toFixed(3)}% ${c0(l).toFixed(3)}%${round})`;
  }
  // Whole-frame reveals in stage percent: from the left, from the right, from the top, or outwards from the middle.
  const INSET = {
    r: (k) => `inset(0 ${(100 - 100 * k).toFixed(3)}% 0 0)`,
    l: (k) => `inset(0 0 0 ${(100 - 100 * k).toFixed(3)}%)`,
    d: (k) => `inset(0 0 ${(100 - 100 * k).toFixed(3)}% 0)`,
    c: (k) => `inset(0 ${(50 - 50 * k).toFixed(3)}% 0 ${(50 - 50 * k).toFixed(3)}%)`,
  };
  const hide = (el) => { el.style.clipPath = 'inset(0 100% 0 0)'; el.style.opacity = ''; };
  function lensPct(p, instant) {
    lens.classList.toggle('instant', !!instant);
    lens.style.left = p[0] + '%'; lens.style.top = p[1] + '%'; lens.style.width = p[2] + '%'; lens.style.height = p[3] + '%';
    lens.classList.remove('out');
  }
  const lensTo = (R, instant) => lensPct(pct(R), instant);
  // While the next chapter fades in, its title and first caption wait until its picture is more than half there,
  // so a title never stands over the last chapter's picture (it did at the loop point).
  let holding = false, heldCap = null, heldTitle = null;
  let capTimer = 0;
  function say(text) {
    if (holding) { heldCap = text; return; }
    if (cap.textContent === text) return;
    cap.classList.add('swap'); clearTimeout(capTimer);
    capTimer = setTimeout(() => { cap.textContent = text; cap.classList.remove('swap'); }, 150);
  }
  // A caption change while a clip plays; dropped if the film has moved on to another chapter by then.
  const later = (ms, chapter, text) => setTimeout(() => { if (jump === null && CHAPTERS[index] && CHAPTERS[index].run === chapter) say(text); }, ms);
  let titleTimer = 0;
  function head(text) {
    if (holding) { heldTitle = text; return; }
    if (title.textContent === text) return;
    title.classList.add('swap'); clearTimeout(titleTimer);
    titleTimer = setTimeout(() => { title.textContent = text; title.classList.remove('swap'); }, 170);
  }
  function tickClock(dt) {
    clock += dt;
    const k = Math.min(1, clock / length);
    const on = rail[index]; if (on) on.style.setProperty('--p', k.toFixed(4));
    cam.style.transform = `scale(${(push[0] + (push[1] - push[0]) * k).toFixed(4)})`;   // a slow move through every chapter
  }

  // While the film is paused or off screen nothing asks for frames: the waiting steps are kept here and go on in wake().
  let parked = [];
  function wake() { const steps = parked; parked = []; for (const step of steps) frame(step); }
  // Time that stands still while the film is paused or off screen. A click on a chapter line cancels it.
  function tween(ms, fn) {
    return new Promise((resolve, reject) => {
      let spent = 0, last = -1;
      const step = (now) => {
        if (jump !== null) return reject(CANCEL);
        if (paused()) { last = -1; parked.push(step); return; }
        const dt = last < 0 ? 0 : Math.min(now - last, MAXDT); last = now;
        spent += dt; tickClock(dt);
        const k = Math.min(1, spent / ms);
        fn(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        if (k < 1) frame(step); else resolve();
      };
      frame(step);
    });
  }
  const sleep = (ms) => tween(ms, () => {});

  // Pictures and clips. Clips are fetched whole ahead of their chapter, so they start at once.
  const blobs = new Map();
  function warm(names) {
    for (const name of names) {
      if (/\.mp4$/.test(name)) {
        if (!blobs.has(name)) blobs.set(name, fetch(BASE + name).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => URL.createObjectURL(b)).catch(() => null));
      } else { const im = new Image(); im.decoding = 'async'; im.src = BASE + name; }
    }
  }
  async function pictures(pairs) {         // [[element, file], ...]; false if one cannot be shown
    const waits = pairs.map(([el, name]) => {
      if (!el.src.endsWith(name)) el.src = BASE + name;
      return (el.decode ? el.decode() : Promise.resolve()).then(() => true, () => el.complete && el.naturalWidth > 0);
    });
    const done = await Promise.race([Promise.all(waits), new Promise((r) => setTimeout(() => r(null), 4000))]);
    return !!done && done.every(Boolean);
  }
  async function clipReady(el, name) {
    if (el.dataset.name !== name) {
      warm([name]);
      const url = await Promise.race([blobs.get(name), new Promise((r) => setTimeout(() => r(null), 5000))]);
      el.src = url || BASE + name; el.dataset.name = name; el.load();
    }
    if (el.readyState < 2) await Promise.race([new Promise((r) => el.addEventListener('loadeddata', r, { once: true })), new Promise((r) => setTimeout(r, 3000))]);
    return el.readyState >= 2;
  }

  async function wipe(el, R, ms) {         // inside a rectangle, from the left
    const [l, t, w, h] = pct(R);
    edge.style.top = c0(t) + '%'; edge.style.height = Math.min(100, h) + '%'; edge.classList.add('on');
    try { await tween(ms, (k) => { clip(el, R, k); lineX(edge, l + w * k); }); }
    finally { edge.classList.remove('on'); }
  }
  // The whole frame, or only from `from` to `to` of the way: a line that stops short stays where it is.
  async function reveal(el, dir, ms, from = 0, to = 1) {
    edge.style.top = '0'; edge.style.height = '100%'; edge2.style.top = '0'; edge2.style.height = '100%';
    const lines = dir === 'd' ? [hedge] : dir === 'c' ? [edge, edge2] : [edge];
    lines.forEach((e) => e.classList.add('on'));
    let rests = false;
    try {
      await tween(ms, (t) => {
        const k = from + (to - from) * t;
        el.style.clipPath = INSET[dir](k);
        if (dir === 'r') lineX(edge, 100 * k);
        else if (dir === 'l') lineX(edge, 100 - 100 * k);
        else if (dir === 'd') lineY(hedge, 100 * k);
        else { lineX(edge, 50 - 50 * k); lineX(edge2, 50 + 50 * k); }
      });
      rests = to < 1;
    } finally { if (!rests) lines.forEach((e) => e.classList.remove('on')); }
    if (to >= 1) el.style.clipPath = 'none';
  }

  // Chapter changes. The stack on screen is left as it stands; the other one is emptied, the chapter draws its first
  // picture there, and enter() fades it in on top.
  function still(st) {                     // stop what moves in a stack and take its lines away
    for (const v of [st.V, st.W]) if (!v.paused) v.pause();
    for (const e of [st.edge, st.edge2, st.hedge]) e.classList.remove('on');
    st.lens.classList.add('out');
  }
  function empty(st) {
    still(st);
    st.cam.style.transform = ''; st.cam.style.background = ''; st.A.style.visibility = '';
    for (const v of [st.V, st.W]) { v.classList.remove('on'); v.style.clipPath = ''; v.style.transition = ''; }
    hide(st.B); hide(st.C);
  }
  function settle() {                      // the stack that was fading in is the one on screen from here on
    cam.style.opacity = '1';
    if (shown !== S) { shown.cam.style.opacity = '0'; empty(shown); shown = S; }
  }
  function begin() {
    if (S !== shown && parseFloat(S.cam.style.opacity) > 0) settle();     // a change was cut short by a click: finish it
    if (S === shown) { use(stacks[1 - stacks.indexOf(shown)]); cam.style.zIndex = '2'; shown.cam.style.zIndex = '1'; }
    still(shown); empty(S); cam.style.opacity = '0';
    prompt.classList.remove('on');
    holding = true; heldCap = heldTitle = null;
  }
  function release() {
    if (!holding) return;
    holding = false;
    // head() and say() skip a text that is already there, so take the fade-out away by hand in that case
    const t = heldTitle !== null ? heldTitle : CHAPTERS[index].title;
    if (title.textContent === t) title.classList.remove('swap'); else head(t);
    if (heldCap === null || cap.textContent === heldCap) cap.classList.remove('swap'); else say(heldCap);
  }
  async function enter() {
    head(CHAPTERS[index].title);
    if (S === shown) { release(); length -= FADE - 180; await sleep(180); return; }  // the first picture is already there: no wait
    // the old title fades out at once (160 ms); the new one is set once the picture is more than half in
    title.classList.add('swap'); cap.classList.add('swap');
    try { await tween(FADE, (k) => { cam.style.opacity = k.toFixed(3); if (k > 0.45) release(); }); }
    finally { release(); }
    settle();
  }
  function clipFirst() {                   // a chapter that opens on a clip: nothing of the last picture underneath
    A.style.visibility = 'hidden'; V.style.transition = 'none'; V.currentTime = 0; V.classList.add('on');
  }

  // One clip, or two that run together: the copy that went in underneath, LocalSR's result above it behind a moving line.
  async function play(under, over, rate, sweep, tail = 0) {
    V.playbackRate = rate; V.currentTime = 0; V.classList.add('on');
    if (over) { W.playbackRate = rate; W.currentTime = 0; W.style.clipPath = INSET.r(0); W.classList.add('on'); }
    let done = false; V.addEventListener('ended', () => { done = true; }, { once: true });
    let last = -1, shownMs = 0;
    const total = (V.duration || 3) * 1000 / rate;
    length = clock + total + tail;         // the progress line ends with the clip
    await new Promise((resolve, reject) => {
      const tick = (now) => {
        if (jump !== null) return reject(CANCEL);
        if (done || shownMs > 20000) return resolve();
        if (paused()) { for (const v of [V, W]) if (!v.paused) v.pause(); last = -1; parked.push(tick); return; }
        const dt = last < 0 ? 0 : Math.min(now - last, MAXDT); last = now;
        {
          tickClock(dt); shownMs += dt;
          if (V.paused) V.play().catch(() => { done = true; });
          if (over) {
            if (W.paused) W.play().catch(() => {});
            if (Math.abs(W.currentTime - V.currentTime) > 0.08) W.currentTime = V.currentTime;
            const k = Math.min(1, Math.max(0, (shownMs / total - sweep[0]) / (sweep[1] - sweep[0])));
            const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            W.style.clipPath = e >= 1 ? 'none' : INSET.r(e);
            edge.style.top = '0'; edge.style.height = '100%'; lineX(edge, 100 * e);
            edge.classList.toggle('on', k > 0 && k < 1);
          }
        }
        frame(tick);
      };
      frame(tick);
    });
    edge.classList.remove('on');
  }

  // 0. Best, standard in 0.8.0: two of the developer's own photos as small copies, enlarged four times by LocalSR's
  // Best preset (RealPLKSR NomosWebPhoto). Tokyo at night first; then the result gives way to a daylight copy of a
  // ridge above Lenk, and the line goes over that one too.
  async function best() {
    focus = [0.5, 0.5]; push = [1, 1.05];
    if (!await pictures([[A, 'tokyo-small.webp'], [C, 'tokyo.webp']])) return;
    place(); say('Tokyo at night: a small copy of the photo');
    await enter(); await sleep(420);
    say('Four times the size with Best (RealPLKSR NomosWebPhoto), standard from 0.8.0');
    await reveal(C, 'r', 900); await sleep(1900);
    if (!await pictures([[B, 'lenk.webp']])) return;
    const lenkSmall = new Image(); lenkSmall.src = BASE + 'lenk-small.webp';
    try { await lenkSmall.decode(); } catch { return; }
    A.src = lenkSmall.src;                    // under the Tokyo result, which now gives way to it
    hide(B); say('A ridge above Lenk: a small copy of the photo');
    await tween(520, (k) => { C.style.opacity = String(1 - k); });
    hide(C); await sleep(380);
    say('Four times the size with Best');
    await reveal(B, 'r', 900); await sleep(1900);
  }

  // 1. Expand (0.8.0, Labs): an 800 x 833 middle crop of the ridge above Lenk, expanded 400 pixels on the left and 400
  // on the right by FLUX.2 klein 4B and its Expand add-on, with Photo S enlarging the new sides and the original pixels
  // untouched.
  const EXPAND_ORIG = [0.25, 0, 0.5, 1];
  async function expand() {
    focus = [0.5, 0.5]; push = [1, 1];
    if (!await pictures([[B, 'lenk-expand.webp']])) return;
    place(); A.style.visibility = 'hidden'; cam.style.background = '#000';
    const l = Math.max(4, pct(EXPAND_ORIG)[0]);
    const start = Math.min(0.92, Math.max(0.2, 1 - (2 * l) / 100));
    B.style.clipPath = INSET.c(start);
    say('A ridge above Lenk, as photographed');
    await enter();
    lensPct([l, 0, 100 - 2 * l, 100], true);
    await sleep(800);
    say('LocalSR fills in both sides. The original pixels stay untouched.');
    await reveal(B, 'c', 1200, start, 1);
    await sleep(680);
    lens.classList.add('out');
    await sleep(1600);
  }

  // 1. Colour: a trail-camera fox. Inside the lens the noise goes, then the colour comes; the lens opens and the clip runs on.
  const HEAD = [0.225, 0.13, 0.26, 0.58];
  const FOX = [[A, 'fox-camera.webp'], [B, 'fox-denoised.webp'], [C, 'fox-colour.webp']];
  async function fox() {
    focus = [0.36, 0.3]; push = [1, 1.07];
    if (!await pictures(FOX)) return;
    place(); clip(B, HEAD, 0); clip(C, HEAD, 0);
    say('A fox on a trail camera, October 2021');
    await enter();
    lensTo(HEAD, true); await sleep(260);               // the lens is there at once, and the work starts
    await wipe(B, HEAD, 400); await sleep(100);
    say('Noise removed, then colour. The colours are the model’s guess.');
    await wipe(C, HEAD, 560); await sleep(300);
    if (small) lens.classList.add('out');
    await tween(600, (k) => { const R = lerp(HEAD, FULL, k); clip(C, R, 1); if (!small) lensPct(pct(R), true); });
    lens.classList.add('out');
    await sleep(160);
    // LocalSR's own video colour: the model colours key frames, and the colour is held through the shot.
    if (await clipReady(V, 'fox-walk.mp4')) { say('The clip runs on, and the colour holds from frame to frame.'); await play(V, null, 1.15, null, 120); await sleep(120); }
    else await sleep(900);
  }

  // 2. Upscale: a 480-pixel copy fills the frame. The line stops on the butterfly, the copy on one side and the result
  // of LocalSR's own model on the other, then goes on.
  const BODY = 0.545;                      // where the butterfly's body is in the picture
  async function upscale() {
    focus = [0.5, 0.45]; push = [1, 1.06];
    if (!await pictures([[A, 'butterfly-small.webp'], [B, 'butterfly.webp']])) return;
    place(); say('A copy of a photo, 480 pixels wide');
    await enter(); await sleep(380);
    const g = geom(), rest = Math.min(0.72, Math.max(0.28, (BODY - g.ox) / g.vx));
    say('Four times the size with LocalSR’s own model');
    await reveal(B, 'r', 560, 0, rest); await sleep(700);
    await reveal(B, 'r', 560, rest, 1); await sleep(1250);
  }

  // 3. Faces: a small synthetic portrait clip enlarged four times with LocalSR Faces, frame by frame.
  async function faces() {
    focus = [0.5, 0.42]; push = [1, 1.04];
    if (!(await clipReady(V, 'faces-small.mp4') && await clipReady(W, 'faces.mp4'))) return;
    place(); say('A 400-pixel synthetic portrait clip (Google Flow)');
    clipFirst();
    await enter();
    later(1600, faces, 'Enlarged four times with LocalSR Faces, frame by frame');
    await play(V, W, 1, [0.16, 0.44]);
  }

  // 4. Anime: a small copy of a clip and the result, running together.
  async function anime() {
    focus = [0.5, 0.45]; push = [1, 1.04];
    if (!(await clipReady(V, 'anime-small.mp4') && await clipReady(W, 'anime.mp4'))) return;
    place(); say('A 412-pixel copy of a scene from Hero (Blender Studio, CC BY 4.0)');
    clipFirst();
    await enter();
    later(1500, anime, 'Four times the size, frame by frame');
    await play(V, W, 1, [0.24, 0.52]);
  }

  // 4. Blur: a blurred copy of a photo, repaired from the middle outwards.
  async function blur() {
    focus = [0.42, 0.4]; push = [1.05, 1];
    if (!await pictures([[A, 'pub-blurred.webp'], [B, 'pub.webp']])) return;
    place(); say('A blurred copy of a photo: The Temple Bar, Dublin');
    await enter(); await sleep(620);
    say('Blur repaired');
    await reveal(B, 'c', 760); await sleep(1650);
  }

  // 5. Old scans: repaired and enlarged first, then coloured, from the top down like a scanner.
  async function scan() {
    focus = [0.5, 0.5]; push = [1, 1.06];
    if (!await pictures([[A, 'scan.webp'], [B, 'scan-clean.webp'], [C, 'scan-colour.webp']])) return;
    place(); say('Basel in 1913: a small JPEG copy of a scan from the Swiss National Library');
    await enter(); await sleep(560);
    await reveal(B, 'd', 620); await sleep(260);
    say('JPEG damage removed, enlarged, then coloured. The colours are the model’s guess.');
    await reveal(C, 'd', 900); await sleep(1700);
  }

  // 6. Edit with a prompt: the words are typed, the picture changes.
  const ASK = 'Make it a snowy winter day';
  async function edit() {
    focus = [0.5, 0.55]; push = [1.05, 1];
    if (!await pictures([[A, 'edit-before.webp'], [B, 'edit-after.webp']])) return;
    place(); say('Beatenberg above Lake Thun, in May'); promptText.textContent = '';
    await enter(); await sleep(420);
    prompt.classList.add('on');
    await tween(900, (k) => { promptText.textContent = ASK.slice(0, Math.round(ASK.length * k)); });
    promptText.textContent = ASK; await sleep(380);
    say('Edited with Qwen Image Edit in LocalSR’s edit runtime, then enlarged. The original stays as it was.');
    B.style.clipPath = 'none'; B.style.opacity = '0';
    await tween(1000, (k) => { B.style.opacity = String(k); });
    await sleep(1500); prompt.classList.remove('on'); await sleep(220);
  }

  // 7. Noise: a dune under the stars, phone photo at ISO 10,000.
  async function night() {
    focus = [0.45, 0.5]; push = [1, 1.06];
    if (!await pictures([[A, 'night-before.webp'], [B, 'night-after.webp']])) return;
    place(); say('A phone photo at ISO 10,000');
    await enter(); await sleep(620);
    say('Noise removed');
    await reveal(B, 'l', 820); await sleep(1600);
  }

  // 8. Video: a small copy of a clip and the result, frame by frame.
  async function video() {
    focus = [0.5, 0.5]; push = [1.04, 1];
    if (!(await clipReady(V, 'street-small.mp4') && await clipReady(W, 'street.mp4'))) return;
    place(); say('A 640-pixel copy of a clip, Seoul at dusk');
    clipFirst();
    await enter();
    later(1300, video, 'Four times the size, frame by frame');
    await play(V, W, 0.9, [0.26, 0.56]);
  }

  const CHAPTERS = [
    { run: best, title: 'Best, now standard', ms: 8400, files: ['tokyo-small.webp', 'tokyo.webp', 'lenk-small.webp', 'lenk.webp'] },
    { run: expand, title: 'Expand a photo', ms: 4800, files: ['lenk-expand.webp'] },
    { run: fox, title: 'Add colour', ms: 6240, files: ['fox-camera.webp', 'fox-denoised.webp', 'fox-colour.webp', 'fox-walk.mp4'] },
    { run: upscale, title: 'Enlarge four times', ms: 3970, files: ['butterfly-small.webp', 'butterfly.webp'] },
    { run: faces, title: 'Restore faces', ms: 9900, files: ['faces-small.mp4', 'faces.mp4'] },
    { run: anime, title: 'Anime and line art', ms: 4360, files: ['anime-small.mp4', 'anime.mp4'] },
    { run: blur, title: 'Unblur photos', ms: 3550, files: ['pub-blurred.webp', 'pub.webp'] },
    { run: scan, title: 'Restore old photos', ms: 4560, files: ['scan.webp', 'scan-clean.webp', 'scan-colour.webp'] },
    { run: edit, title: 'Edit with a prompt', ms: 4940, files: ['edit-before.webp', 'edit-after.webp'] },
    { run: night, title: 'Remove noise', ms: 3560, files: ['night-before.webp', 'night-after.webp'] },
    { run: video, title: 'Upscale video', ms: 4300, files: ['street-small.mp4', 'street.mp4'] },
  ].slice(0, rail.length || 11);

  function mark(i) {
    index = i; clock = 0; length = CHAPTERS[i].ms;
    rail.forEach((b, n) => { b.setAttribute('aria-current', String(n === i)); b.classList.toggle('done', n < i); b.style.setProperty('--p', '0'); });
    warm(CHAPTERS[i].files); warm(CHAPTERS[(i + 1) % CHAPTERS.length].files);
  }
  async function run() {
    if (running) return; running = true;
    let first = true;
    for (;;) {
      try {
        if (first) empty(S); else begin();
        first = false; mark(index);
        await CHAPTERS[index].run();
        if (clock > 1000) CHAPTERS[index].ms = clock;      // as long as it really took here
        index = (index + 1) % CHAPTERS.length;
      } catch (error) {
        if (error !== CANCEL) throw error;
        index = jump; jump = null;
      }
    }
  }

  function setPaused(p) {
    userPaused = p;
    btn.classList.toggle('is-paused', p);
    btn.setAttribute('aria-label', p ? 'Play the film' : 'Pause the film');
    if (!p) { run(); wake(); }
  }
  btn.addEventListener('click', () => setPaused(!userPaused));
  btn.hidden = false;
  rail.forEach((b, n) => b.addEventListener('click', () => {
    if (n >= CHAPTERS.length) return;
    if (running) { jump = n; if (userPaused) setPaused(false); else wake(); } else { index = n; setPaused(false); }
  }));
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; if (onScreen) wake(); }, { threshold: 0.15 }).observe(stage);
  let resizeTimer = 0;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(place, 120); });

  root.classList.add('film-live');
  if (calm) {                             // reduced motion or data saver: Best's Tokyo result as a still, and a Play button
    focus = [0.5, 0.5]; pictures([[A, 'tokyo-small.webp'], [C, 'tokyo.webp']]).then(() => { place(); hide(B); C.style.clipPath = 'none'; });
    lens.classList.add('out'); index = 0; rail.forEach((b, n) => b.setAttribute('aria-current', String(n === 0)));
    title.textContent = CHAPTERS[0].title;
    cap.textContent = 'Tokyo at night: a small copy, enlarged four times with Best.';
    btn.classList.add('is-paused'); btn.setAttribute('aria-label', 'Play the film');
  } else if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { near.disconnect(); run(); } }, { rootMargin: '600px 0px' });
    near.observe(stage);
  } else {
    run();
  }
})();
