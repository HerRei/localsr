/* Question options and print arithmetic for Find yours on /models/.
   Nothing here says anything about a model: picks come from upscalerPicker.ts,
   times from upscalerEstimator.ts. Sizes below are paper, screen and sensor arithmetic. */
import type { PickerCondition, PickerSubjectKey, PickerTier } from './upscalerPicker';

export const SUBJECT_OPTIONS: { key: PickerSubjectKey; label: string }[] = [
  { key: 'portraits', label: 'Portrait, close-up face' },
  { key: 'groups', label: 'Group, small or shadowed faces' },
  { key: 'fur', label: 'Pets, fur, feathers' },
  { key: 'buildings', label: 'Buildings, straight lines' },
  { key: 'foliage', label: 'Landscape, foliage, bokeh' },
  { key: 'sky', label: 'Sky, smooth gradients' },
  { key: 'astro', label: 'Night sky, stars' },
  { key: 'text', label: 'Text, signs, documents' },
  { key: 'ui', label: 'Screenshot, web UI, map' },
  { key: 'anime', label: 'Anime, drawing, woodblock print' },
  { key: 'scans', label: 'Old film or print scan' },
  { key: 'jpeg_low', label: 'Low-light or compressed web photo' },
];

export const CONDITION_OPTIONS: { key: PickerCondition; label: string; hint: string }[] = [
  { key: 'clean', label: 'Clean', hint: 'Sharp and tidy, just too small' },
  { key: 'damaged', label: 'Damaged', hint: 'JPEG blocks, noise or blur' },
  {
    key: 'already_upscaled',
    label: 'Big but soft',
    hint: 'Already enlarged in another app, or soft at full size',
  },
];

export const TIER_OPTIONS: { key: PickerTier; label: string; hint: string }[] = [
  { key: 'high', label: 'Strong', hint: '10 GB+ CUDA/ROCm graphics card, or Apple Silicon Mac with 16 GB+' },
  { key: 'mid', label: 'Mid', hint: '4–8 GB graphics card, or Mac with 8 GB' },
  { key: 'cpu', label: 'CPU only', hint: 'No supported graphics card' },
];

/** Estimator hardware classes shown for each picker tier. */
export const TIER_HW: Record<PickerTier, string[]> = {
  high: ['rx9060xt', 'm1pro'],
  mid: ['gpu8', 'gpu4', 'm_base8'],
  cpu: ['cpu_desk', 'cpu_lap'],
};

export const SIZE_PRESETS: { key: string; label: string; w: number; h: number }[] = [
  { key: 'web', label: 'Old web image', w: 640, h: 480 },
  { key: 'hd', label: 'Full HD image', w: 1920, h: 1080 },
  { key: 'scan300', label: '10 × 15 cm print scanned at 300 dpi', w: 1772, h: 1181 },
  { key: 'scan600', label: '10 × 15 cm print scanned at 600 dpi', w: 3543, h: 2362 },
  { key: 'phone', label: 'Phone photo, 12 MP', w: 4032, h: 3024 },
  { key: 'camera', label: 'Camera photo, 24 MP', w: 6000, h: 4000 },
];

export interface Purpose {
  key: string;
  label: string;
  /** Short name used in the arithmetic line */
  name: string;
  kind: 'screen' | 'print';
  /** screen: pixels; print: centimetres */
  long: number;
  short: number;
  /** Customary inch size, shown next to the centimetres */
  inches?: string;
}

export const PURPOSES: Purpose[] = [
  { key: 'fhd', label: 'Full HD screen', name: 'A Full HD screen', kind: 'screen', long: 1920, short: 1080 },
  { key: '4k', label: '4K screen', name: 'A 4K screen', kind: 'screen', long: 3840, short: 2160 },
  { key: '10x15', label: '10 × 15 cm', name: '10 × 15 cm', kind: 'print', long: 15, short: 10, inches: '4 × 6 in' },
  { key: '13x18', label: '13 × 18 cm', name: '13 × 18 cm', kind: 'print', long: 18, short: 13, inches: '5 × 7 in' },
  { key: 'a4', label: 'A4', name: 'A4', kind: 'print', long: 29.7, short: 21, inches: '8.3 × 11.7 in' },
  { key: 'a3', label: 'A3', name: 'A3', kind: 'print', long: 42, short: 29.7, inches: '11.7 × 16.5 in' },
  { key: 'a2', label: 'A2', name: 'A2', kind: 'print', long: 59.4, short: 42, inches: '16.5 × 23.4 in' },
  { key: '50x70', label: 'Poster 50 × 70 cm', name: 'A 50 × 70 cm poster', kind: 'print', long: 70, short: 50, inches: '20 × 28 in' },
];

export const PPI_OPTIONS: { ppi: number; hint: string }[] = [
  { ppi: 300, hint: 'standard, viewed up close' },
  { ppi: 200, hint: 'large print on a wall' },
  { ppi: 150, hint: 'poster seen from a distance' },
];

export const CM_PER_INCH = 2.54;

export interface Target {
  kind: 'screen' | 'print';
  name: string;
  /** Pixels needed, long and short side */
  long: number;
  short: number;
  /** Print only: paper size in cm and the ppi used */
  longCm?: number;
  shortCm?: number;
  ppi?: number;
}

export function printTarget(name: string, longCm: number, shortCm: number, ppi: number): Target {
  return {
    kind: 'print',
    name,
    long: Math.round((longCm / CM_PER_INCH) * ppi),
    short: Math.round((shortCm / CM_PER_INCH) * ppi),
    longCm,
    shortCm,
    ppi,
  };
}

export type ScaleKind = 'none' | 'x2' | 'x4' | 'beyond';

export interface ScaleResult {
  kind: ScaleKind;
  /** Enlargement needed so the photo, kept whole, fits the target (LocalSR's print-size rule: no cropping) */
  factor: number;
  /** Scale to set in LocalSR for an enlarging pick */
  scale: 1 | 2 | 4;
  outW: number;
  outH: number;
  /** Set when photo and target shapes differ: what the uncropped photo fills of the target */
  fills: string | null;
}

function fittedSize(pLong: number, pShort: number, factor: number, target: Target): string {
  const fl = (pLong * factor) / target.long;
  const fs = (pShort * factor) / target.short;
  if (target.kind === 'print' && target.longCm && target.shortCm) {
    return formatPrintSize(target.longCm * fl, target.shortCm * fs);
  }
  return `${Math.round(target.long * fl)} × ${Math.round(target.short * fs)} px`;
}

export function neededScale(w: number, h: number, target: Target): ScaleResult {
  const pLong = Math.max(w, h);
  const pShort = Math.min(w, h);
  const factor = Math.min(target.long / pLong, target.short / pShort);
  const kind: ScaleKind = factor <= 1 ? 'none' : factor <= 2 ? 'x2' : factor <= 4 ? 'x4' : 'beyond';
  const scale = kind === 'none' ? 1 : kind === 'x2' ? 2 : 4;
  const aspectP = pLong / pShort;
  const aspectT = target.long / target.short;
  return {
    kind,
    factor,
    scale,
    outW: w * scale,
    outH: h * scale,
    fills: Math.abs(aspectP - aspectT) / aspectT > 0.02 ? fittedSize(pLong, pShort, factor, target) : null,
  };
}

const trim1 = (x: number): string => String(Math.round(x * 10) / 10);

/** "21.7 × 15.3 cm (8.5 × 6 in)" */
export function formatPrintSize(longCm: number, shortCm: number): string {
  return `${trim1(longCm)} × ${trim1(shortCm)} cm (${trim1(longCm / CM_PER_INCH)} × ${trim1(shortCm / CM_PER_INCH)} in)`;
}

/** Largest print in the target's shape that `pixelScale` × the photo, kept whole, is enough for at `ppi`. */
export function reachablePrint(
  target: Target,
  result: ScaleResult,
  pixelScale: number,
  ppi: number,
): string | null {
  if (target.kind !== 'print' || !target.longCm || !target.shortCm || !target.ppi) return null;
  const k = (pixelScale / result.factor) * (target.ppi / ppi);
  return formatPrintSize(target.longCm * k, target.shortCm * k);
}

const px = (a: number, b: number): string => `${a} × ${b} px`;

/** The arithmetic, one sentence per line. */
export function mathLines(w: number, h: number, target: Target, r: ScaleResult): string[] {
  const portrait = h > w;
  const need = portrait ? px(target.short, target.long) : px(target.long, target.short);
  const lines: string[] = [];
  lines.push(
    target.kind === 'print'
      ? `${target.name} at ${target.ppi} ppi = ${need}.`
      : `${target.name} = ${need}.`,
  );
  const f = `×${r.factor.toFixed(2)}`;
  if (r.kind === 'none') {
    lines.push(`Your photo is ${px(w, h)}: that is already enough.`);
  } else if (r.kind === 'beyond') {
    lines.push(`Your photo is ${px(w, h)}, so it would need ${f}. ×4 reaches ${px(w * 4, h * 4)}.`);
  } else {
    lines.push(`Your photo is ${px(w, h)}, so it needs ${f}: ×${r.scale} reaches ${px(r.outW, r.outH)}.`);
  }
  if (r.fills) {
    lines.push(
      target.kind === 'print'
        ? `The photo fits inside the print without cropping, as LocalSR’s print size does: it fills ${r.fills}.`
        : `The photo fits inside the screen without cropping: it fills ${r.fills}.`,
    );
  }
  return lines;
}

/* Estimator model keys named in a pick's `model` text, in the order they appear.
   Used only to choose which estimator rows to show; each row prints the estimator's own model name. */
const MODEL_PATTERNS: [RegExp, string][] = [
  [/HAT-L/g, 'hat_l'],
  [/HAT-S/g, 'hat_s'],
  [/DAT2 (?:×4 )?BHI/g, 'dat2_bhi'],
  [/DAT2 (?:×4 )?RealWebPhoto/g, 'dat2_rwp'],
  [/RealPLKSR/g, 'realplksr'],
  [/Photo M/g, 'photo_m'],
  [/Photo S/g, 'photo_s'],
  [/SPAN/g, 'span'],
  [/SwinIR/g, 'swinir'],
  [/Real-ESRGAN ×4 Anime/g, 'anime6b'],
  [/Real-ESRGAN ×4(?! Anime)/g, 'esrgan'],
  [/Kandinsky/g, 'kandinsky_q8'],
];

export function estimatorKeysInPick(modelText: string, max = 2): string[] {
  /* "skip Kandinsky 1×" names a model the pick tells you not to run */
  const text = modelText.replace(/skip Kandinsky[^,)]*/g, '');
  const hits: { at: number; key: string }[] = [];
  for (const [re, key] of MODEL_PATTERNS) {
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m) hits.push({ at: m.index, key });
  }
  hits.sort((a, b) => a.at - b.at);
  return hits.slice(0, max).map((x) => x.key);
}
