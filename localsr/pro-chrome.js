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
    document.addEventListener('click', (event) => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  }
  const button = document.querySelector('[data-theme-toggle]');
  if (!button) return;
  const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const label = () => button.setAttribute('aria-label', dark() ? 'Switch to light appearance' : 'Switch to dark appearance');
  button.hidden = false; label();
  button.addEventListener('click', () => { root.dataset.theme = dark() ? 'light' : 'dark'; label(); });
})();
