// Smaller copies (1080 px wide) of pictures that are shown at most about 1050 device pixels wide in
// the cards. The full-size files stay for the full-screen comparison and the hero film.
export const THUMBS: Record<string, string> = {
  '/assets/pro/wall-keller.webp': '/assets/pro/r/wall-keller-1080.webp',
  '/assets/pro/face-lobby-backrow.webp': '/assets/pro/r/face-lobby-backrow-1080.webp',
  '/assets/pro/film/edit-after.webp': '/assets/pro/film/r/edit-after-1080.webp',
  '/assets/pro/face-keller.webp': '/assets/pro/r/face-keller-1080.webp',
  '/assets/pro/film/edit-before.webp': '/assets/pro/film/r/edit-before-1080.webp',
  '/assets/pro/film/scan-colour.webp': '/assets/pro/film/r/scan-colour-1080.webp',
  '/assets/pro/wall-deer.webp': '/assets/pro/r/wall-deer-1080.webp',
  '/assets/pro/wall-waterfall.webp': '/assets/pro/r/wall-waterfall-1080.webp',
  '/assets/pro/wall-cliffs.webp': '/assets/pro/r/wall-cliffs-1080.webp',
  '/assets/pro/film/pub.webp': '/assets/pro/film/r/pub-1080.webp',
  '/assets/pro/wall-oeschinensee.webp': '/assets/pro/r/wall-oeschinensee-1080.webp',
  '/assets/pro/wall-deer-input.webp': '/assets/pro/r/wall-deer-input-1080.webp',
  '/assets/pro/film/pub-blurred.webp': '/assets/pro/film/r/pub-blurred-1080.webp',
  '/assets/pro/wall-malaga.webp': '/assets/pro/r/wall-malaga-1080.webp',
  '/assets/pro/wall-bridge.webp': '/assets/pro/r/wall-bridge-1080.webp',
  '/assets/pro/wall-turbines.webp': '/assets/pro/r/wall-turbines-1080.webp',
  '/assets/pro/wall-jungfrau.webp': '/assets/pro/r/wall-jungfrau-1080.webp',
  '/assets/pro/wall-ridge.webp': '/assets/pro/r/wall-ridge-1080.webp',
  '/assets/pro/film/night-before.webp': '/assets/pro/film/r/night-before-1080.webp',
  '/assets/models/river-photo-s.webp': '/assets/models/r/river-photo-s-1024.webp',
};

export const thumb = (path: string): string => THUMBS[path] ?? path;
