// Installs the scripted host before the app module runs (imports run in order).
import { installShowcaseHost } from './host';

try {
  localStorage.setItem('localsr.welcome.seen', '1');
} catch {
  // Private windows may refuse storage; the welcome note then shows once.
}

export const host = installShowcaseHost('media/manifest.json');
