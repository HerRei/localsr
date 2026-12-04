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
    const buttons = Array.from(site.querySelectorAll('[data-theme-toggle]'));
    const syncLabel = () => {
      const dark = site.classList.contains('t-dark');
      for (const button of buttons) button.setAttribute('aria-label', dark ? 'Switch to light appearance' : 'Switch to dark appearance');
    };
    const setDark = (dark) => {
      site.classList.toggle('t-dark', dark);
      site.classList.toggle('t-light', !dark);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      syncLabel();
    };
    syncLabel();

    let userToggled = false;
    for (const button of buttons) {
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

  // The app window: nothing ticked, Noise, Noise and Colour, hold, and again, for as long as it is on screen.
  // Without this the page shows the last step.
  function initSteps() {
    const group = site.querySelector('[data-steps]');
    if (!group || !('IntersectionObserver' in window)) return;
    const still = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || modeParam === 'static';
    if (still) return;
    const order = [0, 1, 2, 2, 2];
    let at = 0;
    let timer = 0;
    const show = () => {
      group.dataset.step = String(order[at]);
      at = (at + 1) % order.length;
    };
    new IntersectionObserver((entries) => {
      const on = entries[entries.length - 1].isIntersecting;
      clearInterval(timer);
      timer = 0;
      group.classList.toggle('is-stepping', on);
      if (on) {
        at = 0;
        show();
        timer = setInterval(show, 1500);
      } else {
        group.dataset.step = '2';
      }
    }, { threshold: 0.25 }).observe(group);
  }

  // The wall. A tile shows one whole picture, LocalSR's result. The first time it comes into view it changes once
  // from what went in to the result. Pointing at it, focusing it or tapping it shows what went in.
  // The rows drift against each other with the scroll, and a little by themselves.
  function initWall() {
    const tiles = Array.from(site.querySelectorAll('.wt'));
    if (!tiles.length) return;
    const still = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || modeParam === 'static';
    const buttons = tiles.map((tile) => tile.querySelector('.wt-pic'));
    const release = (except) => {
      buttons.forEach((button) => {
        if (button !== except) button.setAttribute('aria-pressed', 'false');
      });
    };
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const on = button.getAttribute('aria-pressed') !== 'true';
        release(button);
        button.setAttribute('aria-pressed', String(on));
      });
      button.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'mouse') button.setAttribute('aria-pressed', 'false');
      });
      button.addEventListener('blur', () => button.setAttribute('aria-pressed', 'false'));
    });
    document.addEventListener('pointerdown', (event) => {
      if (!(event.target instanceof Element) || !event.target.closest('.wt-pic')) release(null);
    });
    if (still || !('IntersectionObserver' in window)) return;

    tiles.forEach((tile) => tile.classList.add('is-wait'));
    const play = (tile) => {
      const before = tile.querySelector('.wt-in');
      const done = () => tile.classList.remove('is-wait', 'is-play');
      tile.classList.replace('is-wait', 'is-play');
      before.addEventListener('animationend', done, { once: true });
      setTimeout(done, 1700);
    };
    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.3) continue;
        const tile = entry.target;
        seen.unobserve(tile);
        const result = tile.querySelector('.wt-out');
        const go = () => setTimeout(() => play(tile), 380);
        if (result.complete) go();
        else {
          result.addEventListener('load', go, { once: true });
          result.addEventListener('error', go, { once: true });
        }
      }
    }, { threshold: [0.3] });
    tiles.forEach((tile) => seen.observe(tile));

    // Each row is a sideways scroller. While the page scrolls, the row is moved along with it (odd and even rows
    // in opposite directions) and drifts a little by itself. A row the visitor scrolls or tabs into is left alone.
    const rows = Array.from(site.querySelectorAll('[data-row]')).map((row, index) => ({
      row, direction: Number(row.dataset.dir) || -1, phase: index * 1.7, near: false, free: false, hover: false, calm: 1, last: -1,
    }));
    rows.forEach((item) => {
      item.row.addEventListener('scroll', () => {
        if (item.last >= 0 && Math.abs(item.row.scrollLeft - item.last) > 4) item.free = true;
      }, { passive: true });
      item.row.addEventListener('focusin', (event) => {
        if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return;
        item.free = true;
        const tile = event.target.closest('.wt');
        if (tile) tile.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      });
      item.row.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') item.hover = true; });
      item.row.addEventListener('pointerleave', () => { item.hover = false; });
    });
    // Up to 860 px wide the rows are moved by CSS (a scroll-driven animation in pro.css) or not at all, never from
    // here: setting scrollLeft on every frame stuttered on phones.
    const narrow = window.matchMedia ? window.matchMedia('(max-width: 860px)') : { matches: false };
    let running = false;
    const frame = (now) => {
      const live = site.classList.contains('m-live') && !narrow.matches;
      const viewHeight = window.innerHeight;
      const viewWidth = document.documentElement.clientWidth;
      let any = false;
      for (const item of rows) {
        if (!live || !item.near) continue;
        any = true;
        if (item.free) continue;
        const over = item.row.scrollWidth - item.row.clientWidth;
        if (over <= 0) continue;
        const box = item.row.getBoundingClientRect();
        const travel = Math.min(over, viewWidth * 1.25);
        // The row travels while it is well inside the window, so the pictures at its ends are seen too.
        const progress = clamp(((viewHeight - box.top) / (viewHeight + box.height) - 0.15) / 0.7, 0, 1);
        const held = item.hover || !!item.row.querySelector('.wt-pic[aria-pressed="true"]');
        item.calm += ((held ? 0 : 1) - item.calm) * 0.06;
        const position = clamp((item.direction < 0 ? progress : 1 - progress) + 0.03 * item.calm * Math.sin(now / 3600 + item.phase), 0, 1);
        item.row.scrollLeft = item.direction < 0 ? position * travel : over - (1 - position) * travel;
        item.last = item.row.scrollLeft;
      }
      running = any;
      if (any) requestAnimationFrame(frame);
    };
    const near = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const item = rows.find((candidate) => candidate.row === entry.target);
        if (item) item.near = entry.isIntersecting;
      }
      if (!running && rows.some((item) => item.near)) {
        running = true;
        requestAnimationFrame(frame);
      }
    }, { rootMargin: '200px 0px' });
    rows.forEach((item) => near.observe(item.row));
    // A row's pictures stop being lazy well before the row is on screen: up to 860 px wide the row is then moved by
    // a CSS animation, and lazy pictures inside a moving box keep the browser busy.
    const soon = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        soon.unobserve(entry.target);
        for (const img of entry.target.querySelectorAll('img[loading="lazy"]')) img.loading = 'eager';
      }
    }, { rootMargin: '800px 0px' });
    rows.forEach((item) => soon.observe(item.row));
    if (narrow.addEventListener) {
      narrow.addEventListener('change', () => {
        if (!running && rows.some((item) => item.near)) {
          running = true;
          requestAnimationFrame(frame);
        }
      });
    }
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

  // Phones: pass the download link on (to the visitor's own computer, for example) through the system's share sheet.
  function initShare() {
    const button = site.querySelector('[data-share]');
    if (!button) return;
    const url = button.dataset.shareUrl || location.href;
    const status = site.querySelector('[data-share-status]');
    const canShare = typeof navigator.share === 'function';
    if (!canShare && !(navigator.clipboard && navigator.clipboard.writeText)) return;
    if (!canShare) button.textContent = 'Copy the download link';
    button.hidden = false;
    button.addEventListener('click', () => {
      if (canShare) { navigator.share({ title: 'LocalSR', text: 'LocalSR: free AI image and video upscaler for macOS, Windows and Linux', url }).catch(() => {}); return; }
      copyText(url).then(() => { if (status) status.textContent = 'Link copied'; }).catch(() => {});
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
    initSteps,
    initWall,
    initCopy,
    initShare,
    initPlatform,
    initPreview,
  ]) {
    try { init(); } catch {}
  }
})();

// The header stays at the top. Over the dark opening (the hero film, and on phones the mobile app block above it)
// it is transparent with light text; below it takes the page's own colours. Observers tell it where it is, so
// nothing is measured while the page scrolls. The small-screen menu closes on Escape and on a tap outside it.
(() => {
  'use strict';
  if (typeof document === 'undefined') return;
  const bar = document.querySelector('[data-hdr]');
  if (!bar) return;
  const menu = bar.querySelector('details.hdr-menu');
  if (menu) {
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    document.addEventListener('click', (event) => { if (menu.open && (!menu.contains(event.target) || event.target === menu)) menu.open = false; });
  }
  if (!('IntersectionObserver' in window)) { bar.classList.remove('over-film'); bar.classList.add('is-stuck'); return; }
  const HEADER = 56;                       // --header-h
  // over-film while a dark opening block (the film, the mobile app block) reaches below the bar; is-stuck otherwise
  const dark = new Set();
  const behind = new IntersectionObserver((entries) => {
    for (const entry of entries) { if (entry.isIntersecting) dark.add(entry.target); else dark.delete(entry.target); }
    bar.classList.toggle('over-film', dark.size > 0);
    bar.classList.toggle('is-stuck', dark.size === 0);
  }, { rootMargin: `-${HEADER + 8}px 0px 0px 0px` });
  for (const block of document.querySelectorAll('.film, .mhero')) behind.observe(block);
  // is-scrolled once the first 24 px of the page have left the screen
  const top = document.createElement('i');
  top.setAttribute('aria-hidden', 'true');
  top.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none';
  document.body.prepend(top);
  new IntersectionObserver((entries) => { bar.classList.toggle('is-scrolled', !entries[entries.length - 1].isIntersecting); }).observe(top);
  // is-past-get once the two store buttons of the mobile app block have gone up behind the bar (phones)
  const stores = document.querySelector('.mhero [data-stores]');
  if (stores) {
    new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      bar.classList.toggle('is-past-get', !entry.isIntersecting && entry.boundingClientRect.height > 0 && entry.boundingClientRect.bottom < HEADER + 8);
    }, { rootMargin: `-${HEADER}px 0px 0px 0px` }).observe(stores);
  }
})();
