// Mobile app page: the screen recording in the phone frame. The steps beside it follow the recording,
// a click on a step jumps there, and the recording only plays while it is on screen.
(() => {
  'use strict';
  const video = document.querySelector('[data-pm-video]');
  if (!video) return;
  const steps = [...document.querySelectorAll('[data-pm-steps] button')];
  const starts = steps.map((b) => Number(b.dataset.at));
  const toggle = document.querySelector('[data-pm-toggle]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let wanted = !calm, onScreen = false;

  function mark() {
    let on = 0;
    for (let i = 0; i < starts.length; i++) if (video.currentTime >= starts[i]) on = i;
    steps.forEach((b, i) => b.setAttribute('aria-current', i === on ? 'step' : 'false'));
  }
  function sync() {
    if (wanted && onScreen) video.play().catch(() => {}); else video.pause();
    if (toggle) { toggle.textContent = wanted ? 'Pause' : 'Play'; toggle.setAttribute('aria-pressed', String(!wanted)); }
  }
  video.addEventListener('timeupdate', mark);
  // The whole clip is fetched once and played from memory, so a jump to a step works on any server.
  fetch(video.getAttribute('src')).then((r) => (r.ok ? r.blob() : Promise.reject())).then((blob) => {
    const at = video.currentTime;
    video.addEventListener('loadedmetadata', () => { video.currentTime = at; sync(); }, { once: true });
    video.src = URL.createObjectURL(blob);
  }).catch(() => {});
  steps.forEach((b, i) => b.addEventListener('click', () => { video.currentTime = starts[i] + 0.05; wanted = true; mark(); sync(); }));
  if (toggle) { toggle.hidden = false; toggle.addEventListener('click', () => { wanted = !wanted; sync(); }); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; sync(); }, { threshold: 0.3 }).observe(video);
  } else { onScreen = true; }
  document.documentElement.classList.add('pm-live');
  mark(); sync();
})();
