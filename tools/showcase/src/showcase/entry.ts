import { host } from './install';
import '../main';
import './layer.css';
import { startLayer } from './layer';

(window as unknown as { __showcase: typeof host }).__showcase = host;
startLayer(host);
document.documentElement.setAttribute('data-showcase-ready', '');
