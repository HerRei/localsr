(() => {
  'use strict';

  function clamp(value, min, max) {
    if (value === null || value === '' || typeof value === 'boolean') return min;
    const number = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(number)) return min;
    return Math.min(max, Math.max(min, number));
  }

  function modeFor(scrollHeight, innerHeight, reducedMotion, override) {
    if (override === 'live' || override === 'static') return override;
    if (scrollHeight > innerHeight + 200 && innerHeight < 3000 && !reducedMotion) {
      return 'live';
    }
    return 'static';
  }

  function platformOf(platform, maxTouchPoints) {
    const p = String(platform || '').toLowerCase();
    if (p.includes('android') || p.includes('iphone') || p.includes('ipad') || p.includes('ipod')) {
      return '';
    }
    if (p.includes('mac')) {
      return (maxTouchPoints || 0) > 1 ? '' : 'macos';
    }
    if (p.includes('win')) return 'windows';
    if (p.includes('linux')) return 'linux';
    return '';
  }

  function nextTab(index, key, count) {
    if (count <= 0) return -1;
    if (key === 'ArrowRight') return (index + 1) % count;
    if (key === 'ArrowLeft') return (index + count - 1) % count;
    if (key === 'Home') return 0;
    if (key === 'End') return count - 1;
    return -1;
  }

  function loupeMove(lx, ly, dxPercent, dyPercent, lw, lh) {
    const x = Math.round(clamp(lx + dxPercent, 0, 100 - lw) * 10) / 10;
    const y = Math.round(clamp(ly + dyPercent, 0, 100 - lh) * 10) / 10;
    return [x, y];
  }

  function splitText(position) {
    const left = clamp(Math.round(Number(position)), 0, 100);
    return `${left}% original, ${100 - left}% result`;
  }

  function isLocalHost(hostname) {
    return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '[::1]' || hostname === '';
  }

  if (typeof document === 'undefined') {
    globalThis.LocalSRPro = { clamp, modeFor, platformOf, nextTab, loupeMove, splitText, isLocalHost };
    return;
  }

  const site = document.querySelector('.site');
  if (!site) return;

  const params = new URLSearchParams(location.search);
  const themeParam = params.get('theme');
  const modeParam = params.get('mode');
  const previewParam = params.get('preview');

  function initTheme() {
    const button = site.querySelector('[data-theme-toggle]');
    const syncLabel = () => {
      if (!button) return;
      const dark = site.classList.contains('t-dark');
      button.setAttribute('aria-label', dark ? 'Switch to light appearance' : 'Switch to dark appearance');
    };
    const setDark = (dark) => {
      site.classList.toggle('t-dark', dark);
      site.classList.toggle('t-light', !dark);
      syncLabel();
    };
    syncLabel();

    let userToggled = false;
    if (button) {
      button.addEventListener('click', () => {
        userToggled = true;
        setDark(!site.classList.contains('t-dark'));
      });
    }

    if (!themeParam && window.matchMedia) {
      const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = (event) => {
        if (!userToggled) setDark(event.matches);
      };
      if (typeof darkQuery.addEventListener === 'function') {
        darkQuery.addEventListener('change', onChange);
      }
    }
  }

  function initMode() {
    const reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const apply = () => {
      const se = document.scrollingElement || document.documentElement;
      const scrollHeight = se ? se.scrollHeight : 0;
      const reduced = !!(reducedQuery && reducedQuery.matches);
      const next = 'm-' + modeFor(scrollHeight, window.innerHeight, reduced, modeParam);
      site.classList.remove('m-live', 'm-static');
      site.classList.add(next);
    };
    apply();
    window.addEventListener('load', apply);
    setTimeout(apply, 800);
    window.addEventListener('resize', apply);
    if (reducedQuery && typeof reducedQuery.addEventListener === 'function') {
      reducedQuery.addEventListener('change', apply);
    }
  }

  function setSplitValue(frame, range, value) {
    const position = clamp(value, 0, 100);
    range.value = String(position);
    frame.style.setProperty('--split', `${position}%`);
    range.setAttribute('aria-valuetext', splitText(position));
  }

  function initTabs() {
    const tabs = [...site.querySelectorAll('#examples [role="tab"]')];
    if (!tabs.length) return;
    const viewer = site.querySelector('#viewer');
    const pairs = [...site.querySelectorAll('#examples [data-pair]')];
    const sheets = [...site.querySelectorAll('#examples [data-sheet]')];
    const splitFrame = viewer ? viewer.querySelector('[data-split]') : null;
    const splitRange = splitFrame ? splitFrame.querySelector('.split-range') : null;

    const activate = (tab) => {
      const key = tab.dataset.tab;
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute('aria-selected', selected ? 'true' : 'false');
        item.setAttribute('tabindex', selected ? '0' : '-1');
      });
      pairs.forEach((pair) => {
        const active = pair.dataset.pair === key;
        pair.classList.toggle('on', active);
        pair.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      sheets.forEach((sheet) => {
        sheet.classList.toggle('on', sheet.dataset.sheet === key);
      });
      if (viewer && tab.id) {
        viewer.setAttribute('aria-labelledby', tab.id);
      }
      if (splitFrame && splitRange) {
        setSplitValue(splitFrame, splitRange, 50);
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        const nextIndex = nextTab(index, event.key, tabs.length);
        if (nextIndex === -1) return;
        event.preventDefault();
        const target = tabs[nextIndex];
        target.focus();
        activate(target);
      });
    });
  }

  function initSplits() {
    site.querySelectorAll('[data-split]').forEach((frame) => {
      const range = frame.querySelector('.split-range');
      if (!range) return;
      const sync = () => setSplitValue(frame, range, range.value);
      sync();
      range.addEventListener('input', sync);
      range.addEventListener('change', sync);
    });
  }

  function initLoupeHold() {
    const frame = site.querySelector('.hero-frame');
    const loupe = frame && frame.querySelector('.loupe');
    if (!frame || !loupe) return;

    const setHeld = (held) => {
      frame.classList.toggle('is-held', held);
      loupe.setAttribute('aria-pressed', held ? 'true' : 'false');
    };

    loupe.addEventListener('pointerdown', () => setHeld(true));
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((name) => {
      loupe.addEventListener(name, () => setHeld(false));
    });
    loupe.addEventListener('keydown', (event) => {
      if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
        event.preventDefault();
        setHeld(true);
      }
    });
    loupe.addEventListener('keyup', (event) => {
      if (event.key === ' ' || event.key === 'Enter') {
        setHeld(false);
      }
    });
  }

  function initLoupeMove() {
    const frame = site.querySelector('.hero-frame');
    const handle = frame && frame.querySelector('.loupe-handle');
    if (!frame || !handle) return;

    let lx = 22;
    let ly = 16;
    const lw = 58;
    const lh = 68;
    let drag = null;

    const applyPos = (x, y) => {
      lx = x;
      ly = y;
      frame.style.setProperty('--lx', `${x}%`);
      frame.style.setProperty('--ly', `${y}%`);
    };

    handle.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      drag = { x: event.clientX, y: event.clientY, lx, ly, w: rect.width, h: rect.height };
      try { handle.setPointerCapture(event.pointerId); } catch {}
    });

    handle.addEventListener('pointermove', (event) => {
      if (!drag) return;
      const dx = ((event.clientX - drag.x) / drag.w) * 100;
      const dy = ((event.clientY - drag.y) / drag.h) * 100;
      const [nx, ny] = loupeMove(drag.lx, drag.ly, dx, dy, lw, lh);
      applyPos(nx, ny);
    });

    const endDrag = () => { drag = null; };
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);

    handle.addEventListener('keydown', (event) => {
      const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[event.key];
      if (!step) return;
      event.preventDefault();
      const [nx, ny] = loupeMove(lx, ly, step[0], step[1], lw, lh);
      applyPos(nx, ny);
    });
  }

  function initWallPins() {
    site.querySelectorAll('.dr-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const pressed = tile.getAttribute('aria-pressed') === 'true';
        tile.setAttribute('aria-pressed', pressed ? 'false' : 'true');
      });
    });
  }

  function copyFallback(text) {
    return new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      document.body.removeChild(area);
      if (ok) resolve();
      else reject(new Error('Copy failed'));
    });
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => copyFallback(text));
    }
    return copyFallback(text);
  }

  function initCopy() {
    let timer = 0;
    site.querySelectorAll('[data-copy]').forEach((button) => {
      button.addEventListener('click', () => {
        const chip = button.closest('.codechip');
        const source = (chip && chip.querySelector('[data-copy-text]')) || site.querySelector('[data-copy-text]');
        if (!source) return;
        const container = button.closest('.card-tint') || site;
        const status = container.querySelector('[data-copy-status]');
        copyText(source.textContent || '').then(() => {
          button.classList.add('is-copied');
          if (status) status.textContent = 'Copied';
          clearTimeout(timer);
          timer = setTimeout(() => {
            button.classList.remove('is-copied');
            if (status) status.textContent = '';
          }, 1600);
        }).catch(() => {});
      });
    });
  }

  function initPlatform() {
    const plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const detected = platformOf(plat, navigator.maxTouchPoints || 0);
    if (!detected) return;
    const card = site.querySelector(`article.platform[data-platform="${detected}"]`);
    if (card) card.classList.add('is-yours');
  }

  function initPreview() {
    if (!isLocalHost(location.hostname)) return;
    const ribbon = site.querySelector('[data-ribbon]');
    if (ribbon) ribbon.removeAttribute('hidden');
    if (previewParam === 'held') {
      site.querySelectorAll('[data-state="held"], [data-held-container]').forEach((el) => {
        el.removeAttribute('hidden');
      });
      site.classList.add('preview-held');
      const toggle = site.querySelector('[data-held-toggle]');
      if (toggle) {
        toggle.textContent = 'Hide held blocks';
        toggle.setAttribute('href', location.pathname);
      }
    }
  }

  for (const init of [
    initTheme,
    initMode,
    initTabs,
    initSplits,
    initLoupeHold,
    initLoupeMove,
    initWallPins,
    initCopy,
    initPlatform,
    initPreview,
  ]) {
    try { init(); } catch {}
  }
})();

// The header stays at the top. Over the hero film it is transparent with light text; below the film it takes
// the page's own colours. The small-screen menu closes on Escape and on a click outside it.
(() => {
  'use strict';
  if (typeof document === 'undefined') return;
  const bar = document.querySelector('[data-hdr]');
  if (!bar) return;
  const film = document.querySelector('.film');
  let queued = false;
  const update = () => {
    queued = false;
    const past = film ? film.getBoundingClientRect().bottom < bar.offsetHeight + 8 : true;
    bar.classList.toggle('over-film', !past);
    bar.classList.toggle('is-stuck', past);
    bar.classList.toggle('is-scrolled', scrollY > 24);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
  const menu = bar.querySelector('details.hdr-menu');
  if (menu) {
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    document.addEventListener('click', (event) => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  }
})();
