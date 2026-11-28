// Download page: name the visitor's system. The button in the hero takes its link and size from the
// generated download cards, so no number is written twice. Without script the page lists all three.
(() => {
  'use strict';
  const main = document.querySelector('[data-dl-main]');
  const meta = document.querySelector('[data-dl-meta]');
  if (!main) return;
  const ua = navigator.userAgent || '';
  const plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  const touch = navigator.maxTouchPoints || 0;
  let os = '';
  if (/iPhone|iPad|iPod/.test(ua) || (/Mac/i.test(plat) && touch > 1) || /Android/i.test(ua)) os = 'phone';
  else if (/Mac/i.test(plat)) os = 'macos';
  else if (/Win/i.test(plat)) os = 'windows';
  else if (/Linux|X11/i.test(plat)) os = 'linux';
  if (os === 'phone') {
    main.textContent = 'LocalSR for your phone';
    main.setAttribute('href', '../phone/');
    if (meta) meta.textContent = 'The desktop app below is for macOS, Windows and Linux.';
    return;
  }
  const card = os && document.querySelector('article.platform[data-platform="' + os + '"]');
  const link = card && card.querySelector('a.download-link');
  if (!link) return;
  const name = (card.querySelector('h3') || {}).textContent || '';
  main.textContent = 'Download for ' + name + (card.dataset.size ? ' · ' + card.dataset.size : '');
  main.setAttribute('href', link.getAttribute('href'));
  if (link.getAttribute('aria-label')) main.setAttribute('aria-label', link.getAttribute('aria-label'));
  card.classList.add('is-yours');
  const mark = document.createElement('span');
  mark.className = 'k-tag k-tag-solid dl-yours'; mark.textContent = 'This computer';
  const h = card.querySelector('h3'); if (h) h.append(' ', mark);
  const req = card.querySelector('.platform-req');
  if (meta && req) meta.innerHTML = 'Needs ' + req.textContent.replace(/</g, '&lt;') + '. <a href="#links">Windows, Linux and other files</a> are below.'.replace('Windows, Linux', os === 'macos' ? 'Windows, Linux' : os === 'windows' ? 'macOS, Linux' : 'macOS, Windows');
})();
