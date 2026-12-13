/* "Find yours" on /models/: five questions, the guide's pick, the scale and the arithmetic.
   Every pick comes from upscalerPicker.ts, every time from upscalerEstimator.ts and every size
   from upscalerFind.ts; this file only reads the form, draws the answer and keeps the URL in step.
   Answers live in the URL only. Nothing is stored and nothing is requested. */
import { PICKER, pickerJump } from '../data/upscalerPicker';
import type { PickerCondition, PickerSubjectKey, PickerTier } from '../data/upscalerPicker';
import { HW_CLASSES, estimatePhoto, formatUnitRange } from '../data/upscalerEstimator';
import {
  CM_PER_INCH,
  PURPOSES,
  TIER_HW,
  estimatorKeysInPick,
  mathLines,
  neededScale,
  printTarget,
  reachablePrint,
} from '../data/upscalerFind';
import type { ScaleResult, Target } from '../data/upscalerFind';
import type { EstCatalogMeta } from '../data/upscalerEstimatorCatalog';

const GUIDE = '/guide/upscalers/';
const CONDITIONS: PickerCondition[] = ['clean', 'damaged', 'already_upscaled'];
const TIERS: PickerTier[] = ['high', 'mid', 'cpu'];
const KICKER: Record<PickerCondition, string> = {
  clean: 'Recommended model (clean input)',
  damaged: 'Recommended model (damaged input)',
  already_upscaled: 'Recommended setup (already-upscaled / soft, 1×)',
};
/* The ruler runs from ×1 to ×8 and doubles every third of its length. */
const RULER_MAX = 8;

const $ = <T extends HTMLElement = HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;

const form = $<HTMLFormElement>('mf-form');
const outEl = $('mf-out');
const scaleEl = $('mf-scale');
const bigEl = $('mf-big');
const scaleBodyEl = $('mf-scale-body');
const pinEl = $('mf-pin');
const pinLabelEl = $('mf-pin-l');
const pickEl = $('mf-pick');
const timeEl = $('mf-time');
const actionsEl = $('mf-actions');
const statusEl = $('mf-status');
const customRow = $('mf-custom-row');
const ppiWrap = $('mf-ppi');
const mpEl = $('mf-mp');
const barEl = $('mf-bar');
const barTextEl = $('mf-bar-text');
const catalogEl = $('mf-est-catalog');
const CATALOG: Record<string, EstCatalogMeta> = catalogEl ? JSON.parse(catalogEl.textContent || '{}') : {};

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const field = (name: string): HTMLInputElement | HTMLSelectElement | null =>
  form ? (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null) : null;
const radio = (name: string): string =>
  form ? ((form.elements.namedItem(name) as RadioNodeList | null)?.value ?? '') : '';
const setRadio = (name: string, value: string): void => {
  form?.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`).forEach((el) => {
    el.checked = el.value === value;
  });
};
const num = (name: string): number => {
  const v = Number(field(name)?.value);
  return Number.isFinite(v) && v > 0 ? v : 0;
};

/* Replace a block only when its content changed, so the entrance animation runs once per new answer. */
const shown = new WeakMap<HTMLElement, string>();
function setHtml(el: HTMLElement, html: string): void {
  if (shown.get(el) === html) return;
  shown.set(el, html);
  el.innerHTML = html;
  el.classList.remove('mf-swap');
  void el.offsetWidth;
  el.classList.add('mf-swap');
}

interface Answers {
  subject: PickerSubjectKey | null;
  condition: PickerCondition | null;
  tier: PickerTier | null;
  w: number;
  h: number;
  target: Target | null;
}

function readTarget(): Target | null {
  const key = radio('for');
  const ppi = Number(radio('ppi')) || 300;
  if (key === 'custom') {
    const a = num('pw');
    const b = num('ph');
    if (!a || !b) return null;
    const unit = field('u')?.value === 'in' ? 'in' : 'cm';
    const k = unit === 'in' ? CM_PER_INCH : 1;
    return printTarget(`${a} × ${b} ${unit}`, Math.max(a, b) * k, Math.min(a, b) * k, ppi);
  }
  const p = PURPOSES.find((x) => x.key === key);
  if (!p) return null;
  if (p.kind === 'screen') return { kind: 'screen', name: p.name, long: p.long, short: p.short };
  return printTarget(p.name, p.long, p.short, ppi);
}

function readAnswers(): Answers {
  const s = radio('s');
  const c = radio('c') as PickerCondition;
  const t = radio('hw') as PickerTier;
  const w = Math.min(32768, Math.round(num('w')));
  const h = Math.min(32768, Math.round(num('h')));
  return {
    subject: s in PICKER ? (s as PickerSubjectKey) : null,
    condition: CONDITIONS.includes(c) ? c : null,
    tier: TIERS.includes(t) ? t : null,
    w: w >= 16 ? w : 0,
    h: h >= 16 ? h : 0,
    target: readTarget(),
  };
}

/* Position on the ruler, in percent: ×1 = 0, ×2 = 33.3, ×4 = 66.7, ×8 and more = 100. */
const rulerAt = (factor: number): number =>
  Math.max(0, Math.min(1, Math.log2(Math.max(1, factor)) / Math.log2(RULER_MAX))) * 100;

function drawRuler(a: Answers, r: ScaleResult | null): void {
  if (!scaleEl || !pinEl || !pinLabelEl) return;
  const soft = a.condition === 'already_upscaled';
  if (!r) {
    scaleEl.dataset.kind = 'wait';
    scaleEl.style.setProperty('--fill', '0%');
    return;
  }
  const pin = rulerAt(r.factor);
  const reach = soft || r.kind === 'none' ? 1 : r.scale;
  scaleEl.dataset.kind = soft && r.kind !== 'none' ? 'short' : r.kind;
  scaleEl.style.setProperty('--pin', `${pin.toFixed(2)}%`);
  scaleEl.style.setProperty('--fill', `${rulerAt(reach).toFixed(2)}%`);
  pinEl.dataset.align = pin < 16 ? 'start' : pin > 84 ? 'end' : 'mid';
  pinLabelEl.textContent = r.kind === 'none' ? 'enough as it is' : `needs ×${r.factor.toFixed(2)}`;
  scaleEl.querySelectorAll<HTMLElement>('.mf-ruler-ticks > span').forEach((t) => {
    t.toggleAttribute('data-on', Number(t.dataset.x) === reach);
  });
}

/* The print or screen with the uncropped photo inside it, drawn from the same numbers as the third line. */
function fitDrawing(a: Answers, r: ScaleResult, target: Target): string {
  const pLong = Math.max(a.w, a.h);
  const pShort = Math.min(a.w, a.h);
  const fl = Math.min(1, (pLong * r.factor) / target.long);
  const fs = Math.min(1, (pShort * r.factor) / target.short);
  const portrait = a.h > a.w;
  const ar = portrait ? target.short / target.long : target.long / target.short;
  const iw = (portrait ? fs : fl) * 100;
  const ih = (portrait ? fl : fs) * 100;
  return `<span class="mf-fit" aria-hidden="true" style="--far:${ar.toFixed(3)};--fw:${portrait ? 30 : 46}px;--iw:${iw.toFixed(1)}%;--ih:${ih.toFixed(1)}%"></span>`;
}

function scaleHtml(a: Answers, r: ScaleResult, target: Target): { html: string; headline: string } {
  const soft = a.condition === 'already_upscaled';
  let headline: string;
  if (soft) headline = r.kind === 'none' ? 'Same size (1×)' : 'Same size (1×), too few pixels';
  else if (r.kind === 'none') headline = 'No upscale needed';
  else if (r.kind === 'beyond') headline = '×4 is not enough';
  else headline = `Upscale ×${r.scale}`;

  const lines = mathLines(a.w, a.h, target, r);
  if (soft && r.kind !== 'none') {
    /* a same-size pick: drop the "×N reaches" half of the sentence */
    lines[1] = `Your photo is ${a.w} × ${a.h} px, so it would need ×${r.factor.toFixed(2)}.`;
  }
  let html = `<ol class="mf-math">${lines
    .map((l, i) =>
      i === 2 && r.fills
        ? `<li class="mf-fitline">${fitDrawing(a, r, target)}<span>${esc(l)}</span></li>`
        : `<li>${esc(l)}</li>`,
    )
    .join('')}</ol>`;

  if (soft && r.kind !== 'none') {
    const at300 = reachablePrint(target, r, 1, 300);
    const at200 = reachablePrint(target, r, 1, 200);
    const fills =
      at300 && at200 && target.ppi
        ? ` As it is, the photo is enough for a print of ${at300} at 300 ppi or ${at200} at 200 ppi; at the size you chose it prints at about ${Math.floor(target.ppi / r.factor)} ppi.`
        : '';
    html += `<p class="mf-note">The guide’s pick for a soft photo works at the same size and adds no pixels.${esc(fills)}</p>
      <p class="mf-note">If the photo is small and blurry rather than enlarged, that is damage, and the damaged picks enlarge 2× or 4×.</p>
      <p class="mf-actions"><button type="button" class="mf-btn" data-set-c="damaged">Answer “Damaged” instead</button>
      <a class="k-link" href="${GUIDE}#same-size-x1">If you still have the smaller original</a></p>`;
  } else if (r.kind === 'beyond') {
    const at300 = reachablePrint(target, r, 4, 300);
    const at200 = reachablePrint(target, r, 4, 200);
    const reach =
      at300 && at200
        ? `×4 is enough for a print of ${at300} at 300 ppi, or ${at200} at 200 ppi.`
        : `×4 stops short of that screen size.`;
    html += `<p class="mf-note">${esc(reach)} Models add detail only up to ×4. LocalSR’s exact output size (pixels, or a print size in cm or inches at a PPI) can still make the full size: it runs ×4 and enlarges the rest with Lanczos resampling, which adds no detail.</p>`;
  }
  return { html, headline };
}

function timeHtml(modelText: string, a: Answers, scale: 1 | 2 | 4): string {
  if (!a.tier || !a.w || !a.h) return '';
  let keys = estimatorKeysInPick(modelText);
  if (scale === 1) keys = keys.filter((k) => k.startsWith('kandinsky'));
  const link = `<p class="mf-run"><a class="k-link" href="${GUIDE}#estimator">Open the full estimator</a></p>`;
  if (keys.length === 0) {
    return scale === 1
      ? `<p class="mf-kicker">How long</p><p class="mf-note">The guide’s estimator times upscalers and Kandinsky 1×; it has no timings for the same-size fix steps.</p>${link}`
      : '';
  }
  const blocks = keys
    .map((key) => {
      const cat = CATALOG[key];
      if (!cat) return '';
      const rows = TIER_HW[a.tier as PickerTier]
        .map((hwKey) => {
          const est = estimatePhoto(key, hwKey, a.w, a.h, scale, cat);
          if (!est) return '';
          const value = est.runs
            ? `${esc(formatUnitRange(est.seconds))} <small>${est.basis.toLowerCase()}</small>`
            : `<small>${esc(est.reason)}</small>`;
          return `<dt>${esc(HW_CLASSES[hwKey].label)}</dt><dd>${value}</dd>`;
        })
        .join('');
      if (!rows) return '';
      const mem = cat.memLabel ? ` <small>${esc(cat.memLabel)} memory (app estimate)</small>` : '';
      return `<div><h4>${esc(cat.name)}${mem}</h4><dl>${rows}</dl></div>`;
    })
    .join('');
  if (!blocks) return '';
  return `<p class="mf-kicker">How long for ${a.w} × ${a.h} px at ${scale}×, from the guide’s estimator</p>
    <div class="mf-time">${blocks}</div>
    ${scale === 1 ? '' : '<p class="mf-hint">Upscale step only; fix steps are not timed.</p>'}${link}`;
}

function markDone(done: boolean[]): void {
  done.forEach((d, i) => {
    document.getElementById(`q${i + 1}`)?.toggleAttribute('data-done', d);
    const step = outEl?.querySelector<HTMLElement>(`[data-step="${i + 1}"]`);
    if (step) {
      step.toggleAttribute('data-done', d);
      const state = step.querySelector('.mf-vh');
      if (state) state.textContent = d ? ', answered' : ', not answered yet';
    }
  });
}

function render(): void {
  if (!form || !scaleEl || !bigEl || !scaleBodyEl || !pickEl || !timeEl || !actionsEl || !statusEl) return;
  const a = readAnswers();
  const forKey = radio('for');
  const isPrint = forKey === 'custom' || PURPOSES.some((p) => p.key === forKey && p.kind === 'print');
  if (customRow) customRow.hidden = forKey !== 'custom';
  if (ppiWrap) ppiWrap.hidden = !isPrint;
  form.querySelectorAll<HTMLButtonElement>('.mf-size').forEach((b) => {
    b.setAttribute('aria-pressed', String(Number(b.dataset.w) === a.w && Number(b.dataset.h) === a.h));
  });
  if (mpEl) {
    const mp = (a.w * a.h) / 1e6;
    mpEl.textContent = a.w && a.h ? `= ${mp >= 10 ? mp.toFixed(0) : mp.toFixed(1)} MP` : '';
  }

  const done = [Boolean(a.subject), Boolean(a.condition), Boolean(a.w && a.h), Boolean(a.target), Boolean(a.tier)];
  const answered = done.filter(Boolean).length;
  markDone(done);

  const status: string[] = [];

  /* Scale */
  let r: ScaleResult | null = null;
  if (a.w && a.h && a.target) {
    r = neededScale(a.w, a.h, a.target);
    const s = scaleHtml(a, r, a.target);
    if (bigEl.textContent !== s.headline) {
      bigEl.textContent = s.headline;
      bigEl.classList.remove('mf-pop');
      void bigEl.offsetWidth;
      bigEl.classList.add('mf-pop');
    }
    bigEl.hidden = false;
    setHtml(scaleBodyEl, s.html);
    status.push(s.headline);
  } else {
    const missing = [!(a.w && a.h) ? '3' : '', !a.target ? '4' : ''].filter(Boolean);
    bigEl.hidden = true;
    bigEl.textContent = '';
    setHtml(
      scaleBodyEl,
      `<p class="mf-wait">Answer question${missing.length > 1 ? 's' : ''} ${missing.join(' and ')} to see how much enlargement the photo needs.</p>`,
    );
  }
  drawRuler(a, r);

  /* Pick */
  let timeBlock = '';
  if (a.subject && a.condition && a.tier) {
    const subj = PICKER[a.subject];
    const entry = subj[a.condition][a.tier];
    const noUpscale = r !== null && r.kind === 'none' && a.condition !== 'already_upscaled';
    if (noUpscale && a.condition === 'clean') {
      setHtml(
        pickEl,
        `<p class="mf-kicker">Nothing to run</p>
        <h4 class="mf-model">Use the photo as it is</h4>
        <p class="mf-why">It is clean and already has the pixels for this. The guide’s picks are for photos that need enlarging or repair.</p>
        <p class="mf-actions"><a class="k-link" href="${GUIDE}#picker">All picks in the full guide</a></p>`,
      );
      status.push('Use the photo as it is');
    } else if (noUpscale) {
      setHtml(
        pickEl,
        `<p class="mf-kicker">Same-size fixes (1×)</p>
        <h4 class="mf-model">Keep the size, fix the damage</h4>
        <p class="mf-why">In LocalSR choose Same size and tick what is wrong: Blur, JPEG artifacts or Noise (the guide’s same-size picks use Noise at Light). The guide lists the model behind each fix; Dust &amp; scratches has a brush and Find marks. Text does nothing at Same size.</p>
        <dl class="mf-meta"><div><dt>For this subject</dt><dd>${subj.fixes}</dd></div></dl>
        <p class="mf-actions"><a class="k-link" href="${GUIDE}#all-models">The fix steps in the guide</a>
        <button type="button" class="mf-btn" data-set-c="already_upscaled">It is soft, not damaged</button></p>`,
      );
      status.push('Keep the size and run the same-size fixes');
    } else {
      const jump = pickerJump(a.subject, a.condition);
      const jumpText =
        jump === '#same-size-x1'
          ? 'See the same-size (1×) test results in the guide'
          : `${subj.jumpText.replace(/ below$/, '')} in the guide`;
      const scale: 1 | 2 | 4 = a.condition === 'already_upscaled' ? 1 : r ? r.scale : 4;
      const runAt =
        a.condition !== 'already_upscaled' && r
          ? `<p class="mf-run"><span class="k-tag k-tag-solid">Run it at ${scale}×</span></p>`
          : '';
      const textNote =
        a.condition === 'already_upscaled' && /\bText\b/.test(subj.fixes)
          ? '<p class="mf-note">At Same size the Text step does nothing; it needs an enlargement.</p>'
          : '';
      setHtml(
        pickEl,
        `<p class="mf-kicker">${esc(KICKER[a.condition])}</p>
        <h4 class="mf-model">${esc(entry.model)}</h4>
        ${runAt}
        <p class="mf-why">${esc(entry.why)}</p>
        <dl class="mf-meta">
          <div><dt>Runner-up</dt><dd>${entry.runner}</dd></div>
          <div><dt>Fixes to pair</dt><dd>${subj.fixes}</dd></div>
          <div><dt>Watch out for</dt><dd>${esc(entry.watch)}</dd></div>
        </dl>${textNote}
        <p class="mf-run"><a class="k-link" href="${GUIDE}${jump}">${esc(jumpText)}</a></p>`,
      );
      status.push(entry.model);
      if (r) timeBlock = timeHtml(entry.model, a, scale);
    }
  } else {
    const missing = [!a.subject ? '1' : '', !a.condition ? '2' : '', !a.tier ? '5' : ''].filter(Boolean);
    const list =
      missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}` : missing[0];
    setHtml(
      pickEl,
      `<p class="mf-wait"><strong>Model.</strong> Answer question${missing.length > 1 ? 's' : ''} ${list} to see the guide’s pick.</p>`,
    );
  }

  setHtml(timeEl, timeBlock);
  timeEl.hidden = !timeBlock;

  const any = answered > 0 || Boolean(forKey);
  actionsEl.hidden = !any;
  const text = status.length ? `Answer: ${status.join('. ')}.` : '';
  if (statusEl.textContent !== text) statusEl.textContent = text;
  if (barTextEl) barTextEl.textContent = status.length ? status.join(' · ') : `${answered} of 5 answered`;
  writeUrl();
}

const URL_KEYS = ['s', 'c', 'w', 'h', 'for', 'pw', 'ph', 'u', 'ppi', 'hw'];

function writeUrl(): void {
  if (!form) return;
  const q = new URLSearchParams(location.search);
  URL_KEYS.forEach((k) => q.delete(k));
  const forKey = radio('for');
  const put = (k: string, v: string) => {
    if (v) q.set(k, v);
  };
  put('s', radio('s'));
  put('c', radio('c'));
  put('w', field('w')?.value ?? '');
  put('h', field('h')?.value ?? '');
  put('for', forKey);
  if (forKey === 'custom') {
    put('pw', field('pw')?.value ?? '');
    put('ph', field('ph')?.value ?? '');
    put('u', field('u')?.value === 'in' ? 'in' : '');
  }
  if (forKey && forKey !== 'fhd' && forKey !== '4k' && radio('ppi') !== '300') put('ppi', radio('ppi'));
  put('hw', radio('hw'));
  const qs = q.toString();
  const next = `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`;
  if (next !== `${location.pathname}${location.search}${location.hash}`) history.replaceState(null, '', next);
}

function readUrl(): void {
  if (!form) return;
  const q = new URLSearchParams(location.search);
  (['s', 'c', 'for', 'hw'] as const).forEach((k) => {
    const v = q.get(k);
    if (v) setRadio(k, v);
  });
  const ppi = q.get('ppi');
  if (ppi && ['300', '200', '150'].includes(ppi)) setRadio('ppi', ppi);
  (['w', 'h', 'pw', 'ph'] as const).forEach((k) => {
    const v = Number(q.get(k));
    const el = field(k);
    if (el && Number.isFinite(v) && v > 0) el.value = String(v);
  });
  const u = field('u');
  if (u && q.get('u') === 'in') u.value = 'in';
}

if (form && outEl) {
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', render);
  form.addEventListener('input', render);
  form.querySelectorAll<HTMLButtonElement>('.mf-size').forEach((b) => {
    b.addEventListener('click', () => {
      const w = field('w');
      const h = field('h');
      if (w && h) {
        w.value = b.dataset.w ?? '';
        h.value = b.dataset.h ?? '';
      }
      render();
    });
  });
  outEl.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const btn = target.closest<HTMLElement>('[data-set-c]');
    if (btn) {
      setRadio('c', btn.dataset.setC ?? '');
      render();
      form.querySelector<HTMLInputElement>('input[name="c"]:checked')?.focus();
      return;
    }
    /* A mark in the answer's head goes back to its question and puts the keyboard there. */
    const step = target.closest<HTMLAnchorElement>('[data-step]');
    if (step) {
      const q = document.getElementById(`q${step.dataset.step}`);
      if (!q) return;
      e.preventDefault();
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      q.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      const first =
        q.querySelector<HTMLElement>('input:checked') ?? q.querySelector<HTMLElement>('input, button');
      first?.focus({ preventScroll: true });
    }
  });
  $('mf-reset')?.addEventListener('click', () => {
    form.reset();
    render();
    form.querySelector<HTMLInputElement>('input[name="s"]')?.focus();
  });
  const copyBtn = $('mf-copy');
  copyBtn?.addEventListener('click', () => {
    const done = (msg: string) => {
      copyBtn.textContent = msg;
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy link to this answer';
      }, 2000);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(
        () => done('Link copied'),
        () => done('Copy the address bar instead'),
      );
    } else {
      done('Copy the address bar instead');
    }
  });

  /* Narrow screens: while the questions are on screen and the answer is not, a bar says what the answer is. */
  if (barEl && 'IntersectionObserver' in window) {
    let formSeen = false;
    let outSeen = false;
    const sync = () => barEl.toggleAttribute('data-on', formSeen && !outSeen);
    new IntersectionObserver((entries) => {
      formSeen = entries[entries.length - 1].isIntersecting;
      sync();
    }).observe(form);
    new IntersectionObserver((entries) => {
      outSeen = entries[entries.length - 1].isIntersecting;
      sync();
    }).observe(outEl);
  }

  readUrl();
  render();
  /* The first drawing is not a change: no entrance animation for it. */
  document.querySelectorAll('.mf-swap, .mf-pop').forEach((el) => el.classList.remove('mf-swap', 'mf-pop'));
}
