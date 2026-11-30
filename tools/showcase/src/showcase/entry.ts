import { host } from './install';
import './layer.css';
import { startLayer } from './layer';

// The visitor never sees the interface before the host state is in it. The interface's own built-in
// defaults (a Windows PC with an NVIDIA card, no media, "Starting") exist for a moment after it mounts.
// So: mount only when the host's manifest and snapshot are ready, keep the page's loading screen (the
// detail pair) over the frame, keep the interface itself hidden (visibility, so it is not read either),
// and take the screen away when the interface has booted and lists the example photos.
const app = document.getElementById('app');
const front = document.getElementById('sc-front');

host.ready.then(
  async () => {
    app?.classList.add('sc-booting');
    await import('../main');
    // Same task as the mount: no paint in between.
    if (front && app) app.prepend(front);
    (window as unknown as { __showcase: typeof host }).__showcase = host;
    startLayer(host);
    document.documentElement.setAttribute('data-showcase-ready', '');
    const live = (): boolean => Boolean(app?.querySelector('.app-shell:not(.booting) .media-select'));
    const reveal = (): void => {
      observer.disconnect();
      app?.classList.remove('sc-booting');
      front?.remove();
    };
    const observer = new MutationObserver(() => live() && reveal());
    if (app) observer.observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    if (live()) reveal();
    else setTimeout(reveal, 10000);
  },
  () => undefined,
);
