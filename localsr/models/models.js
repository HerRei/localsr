// Models page. Three small things; the page works without them.
(() => {
  'use strict';
  // 1. A link to a model's sheet (#m-…) opens that row.
  const openTarget = () => {
    let target = null;
    try { target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch (error) { target = null; }
    if (target && target.matches('details.mm-row') && !target.open) {
      target.open = true;
      target.scrollIntoView({ block: 'start' });
    }
  };
  addEventListener('hashchange', openTarget);
  openTarget();

  // 2. Open or close every row at once.
  const all = document.querySelector('[data-mm-all]');
  const rows = Array.from(document.querySelectorAll('details.mm-row'));
  if (all && rows.length) {
    const label = () => {
      const open = rows.some((row) => row.open);
      all.textContent = open ? 'Close all' : 'Open all';
      all.setAttribute('aria-pressed', String(open));
    };
    all.hidden = false;
    all.addEventListener('click', () => { const open = !rows.some((row) => row.open); rows.forEach((row) => { row.open = open; }); label(); });
    rows.forEach((row) => row.addEventListener('toggle', label));
    label();
  }

  // 3. The hero. A tap on a band keeps that model's whole picture until the next tap; pointing, focus and the
  //    one change from the plain copy to the bands when the page opens are done by the stylesheet.
  const bands = Array.from(document.querySelectorAll('[data-mm-stage] .mm-band'));
  const release = (except) => bands.forEach((band) => { if (band !== except) band.setAttribute('aria-pressed', 'false'); });
  bands.forEach((band) => {
    band.addEventListener('click', () => { const on = band.getAttribute('aria-pressed') !== 'true'; release(band); band.setAttribute('aria-pressed', String(on)); });
    band.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') band.setAttribute('aria-pressed', 'false'); });
    band.addEventListener('blur', () => band.setAttribute('aria-pressed', 'false'));
  });
  if (bands.length) document.addEventListener('pointerdown', (event) => { if (!(event.target instanceof Element) || !event.target.closest('.mm-band')) release(null); });
})();
