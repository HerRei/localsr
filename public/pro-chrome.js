// Sub-pages: the light and dark switch in the header. Follows the system until it is pressed; the choice holds
// for this page view only and is not stored (the privacy page says the site stores nothing in the browser).
(() => {
  'use strict';
  const root = document.documentElement;
  // Blocks for features that have not shipped are hidden (data-state="held"). On this computer only,
  // ?preview=held shows them with their reason, the same switch the home page has.
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && /[?&]preview=held\b/.test(location.search)) {
    for (const el of document.querySelectorAll('[data-state="held"]')) { el.hidden = false; el.classList.add('held-shown'); }
  }
  // The small-screen menu closes on Escape and on a click outside it.
  const menu = document.querySelector('details.ph-menu');
  if (menu) {
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    document.addEventListener('click', (event) => { if (menu.open && (!menu.contains(event.target) || event.target === menu)) menu.open = false; });
  }
  kit();
  const buttons = Array.from(document.querySelectorAll('[data-theme-toggle]'));
  if (!buttons.length) return;
  const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const label = () => { for (const button of buttons) button.setAttribute('aria-label', dark() ? 'Switch to light appearance' : 'Switch to dark appearance'); };
  for (const button of buttons) { button.hidden = false; button.addEventListener('click', () => { root.dataset.theme = dark() ? 'light' : 'dark'; label(); }); }
  label();
  // ----- The kit (styles: pro-pages.css, classes k-…; reference: Notes/LocalSR-site-070/SUBPAGE-KIT.md) -----
  // k-js marks that this script runs; k-live that things may move (no reduced motion).
  function kit() {
    const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    root.classList.add('k-js');
    if (!still && 'IntersectionObserver' in window) root.classList.add('k-live');

    // A showpiece hero lies under the header; the header is see-through for as long as the hero is behind it.
    const hero = document.querySelector('.k-hero');
    const bar = document.querySelector('.ph');
    // Two observers tell it where it is, so nothing is measured while the page scrolls.
    if (hero && bar && 'IntersectionObserver' in window) {
      new IntersectionObserver((es) => root.classList.toggle('k-over', es[es.length - 1].isIntersecting), { rootMargin: '-57px 0px 0px 0px' }).observe(hero);
      const top = document.createElement('i');
      top.setAttribute('aria-hidden', 'true');
      top.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none';
      document.body.prepend(top);
      new IntersectionObserver((es) => root.classList.toggle('k-scrolled', !es[es.length - 1].isIntersecting)).observe(top);
    }

    // A video with steps: the steps follow the video, a click on a step jumps there, the caption names the step,
    // and the video only plays while it is on screen.
    for (const player of document.querySelectorAll('[data-k-player]')) {
      const video = player.querySelector('video');
      const steps = Array.from(player.querySelectorAll('[data-at]'));
      if (!video || !steps.length) continue;
      const starts = steps.map((b) => Number(b.dataset.at));
      const caption = player.querySelector('[data-k-caption]');
      const toggle = player.querySelector('[data-k-toggle]');
      const phone = matchMedia('(max-width: 700px)');
      let wanted = !still, onScreen = false, shown = -1, ticking = false;
      const mark = () => {
        let on = 0;
        for (let i = 0; i < starts.length; i++) if (video.currentTime >= starts[i]) on = i;
        const end = on + 1 < starts.length ? starts[on + 1] : (video.duration || starts[on] + 1);
        steps.forEach((b, i) => {
          b.setAttribute('aria-current', i === on ? 'step' : 'false');
          b.classList.toggle('done', i < on);
          const f = i < on ? 1 : i === on ? clamp((video.currentTime - starts[on]) / Math.max(0.1, end - starts[on]), 0, 1) : 0;
          b.style.setProperty('--p', (f * 100).toFixed(1) + '%');
          b.style.setProperty('--pn', f.toFixed(3));
        });
        if (caption && on !== shown) { shown = on; if (steps[on].dataset.say) caption.textContent = steps[on].dataset.say; }
      };
      const tick = () => { mark(); if (!video.paused) requestAnimationFrame(tick); else ticking = false; };
      const sync = () => {
        if (wanted && onScreen) video.play().catch(() => {}); else video.pause();
        if (toggle) { toggle.classList.toggle('is-paused', !wanted); toggle.setAttribute('aria-label', wanted ? 'Pause the recording' : 'Play the recording'); }
      };
      video.addEventListener('play', () => { if (!ticking && !phone.matches) { ticking = true; requestAnimationFrame(tick); } });
      video.addEventListener('timeupdate', mark);
      // A jump to a step needs a server that answers range requests (GitHub Pages does). On one that does not, the
      // whole clip is fetched once more and played from memory; on one that does, the video's own download is enough.
      const source = video.getAttribute('src');
      if (source) fetch(source, { method: 'HEAD' }).then((h) => (h.ok && /bytes/i.test(h.headers.get('accept-ranges') || '') ? Promise.reject() : fetch(source))).then((r) => (r.ok ? r.blob() : Promise.reject())).then((blob) => {
        const at = video.currentTime;
        video.addEventListener('loadedmetadata', () => { video.currentTime = at; sync(); }, { once: true });
        video.src = URL.createObjectURL(blob);
      }).catch(() => {});
      steps.forEach((b, i) => b.addEventListener('click', () => { video.currentTime = starts[i] + 0.05; wanted = true; mark(); sync(); }));
      if (toggle) { toggle.hidden = false; toggle.addEventListener('click', () => { wanted = !wanted; sync(); }); }
      if ('IntersectionObserver' in window) new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; sync(); }, { threshold: 0.3 }).observe(video);
      else onScreen = true;
      mark(); sync();
    }

    // Tiles: one whole picture, the result. Pointing, focusing or tapping shows what went in; the first time a tile
    // comes into view it changes once from what went in to the result.
    const tiles = Array.from(document.querySelectorAll('.k-tile')).filter((tile) => tile.querySelector('button.k-pic .k-in'));
    const buttons = tiles.map((tile) => tile.querySelector('button.k-pic'));
    const release = (except) => buttons.forEach((b) => { if (b !== except) b.setAttribute('aria-pressed', 'false'); });
    buttons.forEach((b) => {
      b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; release(b); b.setAttribute('aria-pressed', String(on)); });
      b.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') b.setAttribute('aria-pressed', 'false'); });
      b.addEventListener('blur', () => b.setAttribute('aria-pressed', 'false'));
    });
    if (buttons.length) document.addEventListener('pointerdown', (event) => { if (!(event.target instanceof Element) || !event.target.closest('button.k-pic')) release(null); });
    if (still || !('IntersectionObserver' in window)) return;
    tiles.forEach((tile) => tile.classList.add('is-wait'));
    const play = (tile) => {
      const done = () => tile.classList.remove('is-wait', 'is-play');
      tile.classList.replace('is-wait', 'is-play');
      tile.querySelector('.k-in').addEventListener('animationend', done, { once: true });
      setTimeout(done, 1700);
    };
    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.3) continue;
        const tile = entry.target;
        seen.unobserve(tile);
        const result = tile.querySelector('.k-out');
        const go = () => setTimeout(() => play(tile), 380);
        if (!result || result.complete) go();
        else { result.addEventListener('load', go, { once: true }); result.addEventListener('error', go, { once: true }); }
      }
    }, { threshold: [0.3] });
    tiles.forEach((tile) => seen.observe(tile));

    // Rows: each is a sideways scroller that the page scroll moves (data-dir -1 or 1) and that drifts a little by
    // itself. A row the visitor scrolls or tabs into is left alone.
    const rows = Array.from(document.querySelectorAll('[data-k-row]')).map((row, index) => ({
      row, direction: Number(row.dataset.dir) || -1, phase: index * 1.7, near: false, free: false, hover: false, calm: 1, last: -1,
    }));
    rows.forEach((item) => {
      item.row.addEventListener('scroll', () => { if (item.last >= 0 && Math.abs(item.row.scrollLeft - item.last) > 4) item.free = true; }, { passive: true });
      item.row.addEventListener('focusin', (event) => {
        if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return;
        item.free = true;
        const tile = event.target.closest('.k-tile');
        if (tile) tile.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      });
      item.row.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') item.hover = true; });
      item.row.addEventListener('pointerleave', () => { item.hover = false; });
    });
    let running = false;
    const narrow = matchMedia('(max-width: 860px)');     // up to here a CSS animation moves the rows (pro-pages.css), never script
    const frame = (now) => {
      if (narrow.matches) { running = false; return; }
      const viewHeight = window.innerHeight, viewWidth = document.documentElement.clientWidth;
      let any = false;
      for (const item of rows) {
        if (!item.near) continue;
        any = true;
        if (item.free) continue;
        const over = item.row.scrollWidth - item.row.clientWidth;
        if (over <= 0) continue;
        const box = item.row.getBoundingClientRect();
        const travel = Math.min(over, viewWidth * 1.25);
        const progress = clamp(((viewHeight - box.top) / (viewHeight + box.height) - 0.15) / 0.7, 0, 1);
        const held = item.hover || !!item.row.querySelector('.k-pic[aria-pressed="true"]');
        item.calm += ((held ? 0 : 1) - item.calm) * 0.06;
        const position = clamp((item.direction < 0 ? progress : 1 - progress) + 0.03 * item.calm * Math.sin(now / 3600 + item.phase), 0, 1);
        item.row.scrollLeft = item.direction < 0 ? position * travel : over - (1 - position) * travel;
        item.last = item.row.scrollLeft;
      }
      running = any;
      if (any) requestAnimationFrame(frame);
    };
    const near = new IntersectionObserver((entries) => {
      for (const entry of entries) { const item = rows.find((c) => c.row === entry.target); if (item) item.near = entry.isIntersecting; }
      if (!running && rows.some((item) => item.near)) { running = true; requestAnimationFrame(frame); }
    }, { rootMargin: '200px 0px' });
    rows.forEach((item) => near.observe(item.row));
    // A row's pictures stop being lazy well before the row is on screen: a CSS animation moves the row, and lazy
    // pictures inside a moving box keep the browser busy.
    const soon = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        soon.unobserve(entry.target);
        for (const img of entry.target.querySelectorAll('img[loading="lazy"]')) img.loading = 'eager';
      }
    }, { rootMargin: '800px 0px' });
    rows.forEach((item) => soon.observe(item.row));
    if (narrow.addEventListener) narrow.addEventListener('change', () => { if (!running && !narrow.matches && rows.some((item) => item.near)) { running = true; requestAnimationFrame(frame); } });
  }
})();
