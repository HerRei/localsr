// Anonymous counts described on privacy/. Never affects the page: no cookies, nothing stored in the
// browser, nothing sent with Do Not Track or Global Privacy Control. The Mac mini keeps daily totals only.
(() => {
  try {
    const nav = navigator;
    if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return;
    const own = ['localsr.com', 'www.localsr.com', 'herrei.github.io'];
    if (location.protocol !== 'https:' || !own.includes(location.hostname)) return;
    // Pages keep the /localsr prefix they had on herrei.github.io, so the totals stay continuous.
    const page = (location.hostname === 'herrei.github.io' ? '' : '/localsr').concat(location.pathname).slice(0, 200);
    const send = (params) => {
      fetch(`https://macmini-ci.tail34a4e0.ts.net/hit?${new URLSearchParams(params)}`, {
        mode: 'no-cors',
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
      }).catch(() => {});
    };

    // The visit: the page, the website that linked here, the kind of device and a campaign tag.
    let referrer = '';
    try {
      const host = document.referrer ? new URL(document.referrer).hostname : '';
      if (!own.includes(host)) referrer = host;
    } catch {
      referrer = '';
    }
    // Only one of three words leaves the browser, never the screen size itself.
    const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const short = Math.min(screen.width || 0, screen.height || 0);
    const device = !touch ? 'desktop' : short && short < 600 ? 'phone' : 'tablet';
    const search = new URLSearchParams(location.search);
    const tag = (search.get('ref') || search.get('utm_source') || '').toLowerCase();
    const visit = { p: page, r: referrer, d: device };
    if (/^[a-z0-9][a-z0-9._-]{0,39}$/.test(tag)) visit.c = tag;
    send(visit);

    // Clicks on a few named buttons: one count per button and page, nothing about the visitor.
    const named = [
      ['[data-count]', (el) => el.dataset.count],
      ['[data-download]', (el) => 'download-' + el.dataset.download],
      ['[data-store]', (el) => 'store-' + el.dataset.store],
      ['a[href*="apps.apple.com"]', () => 'store-ios'],
      ['a[href$=".apk"]', () => 'store-android'],
      ['.ph-app, .hdr-app', () => 'get-app'],
      ['.ph-dl', () => 'header-download'],
      ['[data-share]', () => 'share-link'],
      ['a[href$="#card"]', () => 'which-file'],
      ['a[href^="https://github.com/"]', () => 'github'],
      ['.film-rail button', () => 'film-chapter'],
    ];
    const once = new WeakSet();
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const question = target.closest('#faq summary');
      if (question) {
        // Only the opening of a question counts, once per page view.
        const details = question.parentElement;
        if (details && !details.open && !once.has(details)) {
          once.add(details);
          const index = Array.from(details.parentElement.querySelectorAll(':scope > details')).indexOf(details);
          send({ e: `faq-${index + 1}`, w: page });
        }
        return;
      }
      for (const [selector, name] of named) {
        const element = target.closest(selector);
        if (!element) continue;
        const event = String(name(element) || '');
        if (/^[a-z0-9][a-z0-9-]{0,39}$/.test(event)) send({ e: event, w: page });
        return;
      }
    }, { capture: true, passive: true });
  } catch {
    // Counting is best effort only.
  }
})();
