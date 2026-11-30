// The manifest is the only source for what the showcase plays: matching, captions, status text, the
// "Recorded runs" menu and provenance all come from localsr/showcase/media/manifest.json.
import { FIX_LABELS } from '../lib/plan';
import type { FixKind } from '../lib/types';

export interface ManifestInput {
  id: string;
  name: string;
  file: string;
  width: number;
  height: number;
  sha256?: string;
}

export interface CaptionStage {
  kind: string;
  model_id: string;
  label: string;
  fix?: string;
}

export interface RunMatch {
  task: 'upscale' | 'edit';
  model_id: string;
  output_scale?: number;
  fix_stages?: { fix: string; model_id: string }[];
  prompt?: string;
  max_dimension?: number;
  steps?: number;
  seed?: number;
}

export interface Run {
  id: string;
  input: string;
  match: RunMatch;
  /** Request fields that change the result and are not part of `match`; a setup that differs is not a match. */
  fixed?: Record<string, unknown>;
  /** The settings patch the interface saves for this setup (captured by capture.mjs). */
  apply?: Record<string, unknown>;
  caption: {
    quality?: string;
    stages: CaptionStage[];
    scale?: number;
    prompt?: string;
    max_dimension?: number;
  };
  output: { file: string; name: string; width: number; height: number; sha256?: string };
  events: string;
  seconds: number;
  device_label?: string;
  worker?: string;
}

export interface Manifest {
  app_version: string;
  recorded_on: string;
  inputs: ManifestInput[];
  runs: Run[];
}

/** What the page compares: the settings the interface saved, or the real request, plus the photo. */
export interface Setup {
  task: string;
  model_id: string;
  output_scale: number;
  fix_stages: { fix: string; model_id: string }[];
  prompt?: string;
  max_dimension?: number;
  steps?: number;
  seed?: number;
  fixed: Record<string, unknown>;
  input: string;
}

export const FIXED_KEYS = [
  'device',
  'tile_size',
  'halo',
  'precision',
  'neural_engine',
  'output_format',
  'enable_face_model',
  'custom_model_path',
] as const;

const SETTINGS_KEY: Record<string, string> = { device: 'device_id' };

/** The Advanced values of a settings object or a start request, under the manifest's names. */
export function fixedOf(source: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of FIXED_KEYS) {
    const value = key in source ? source[key] : source[SETTINGS_KEY[key] ?? key];
    if (value !== undefined) out[key] = value;
  }
  return out;
}

const sameStages = (a: { fix: string; model_id: string }[], b: { fix: string; model_id: string }[]) =>
  a.length === b.length && a.every((x, i) => x.fix === b[i].fix && x.model_id === b[i].model_id);

/** Zero and empty mean "chosen by the engine", so they never count as a difference. */
function fixedDiffers(run: Run, setup: Setup): boolean {
  for (const [key, value] of Object.entries(run.fixed ?? {})) {
    // The overlap between tiles follows the model and, for Run N models, the larger of two models'
    // values; the difference is a few levels out of 255. It is recorded but never compared.
    if (key === 'halo') continue;
    if (value === 0 || value === '' || value === null || value === undefined) continue;
    const mine = setup.fixed[key];
    if (mine === undefined || mine === 0 || mine === '') continue;
    if (mine !== value) return true;
  }
  return false;
}

/** How far a run is from a setup. The same photo comes first, then a missing fix, then a different model. */
function distance(run: Run, setup: Setup): number {
  let n = 0;
  if (run.input !== setup.input) n += 1.6;
  if (run.match.task !== setup.task) n += 4;
  if (run.match.model_id !== setup.model_id) n += 1;
  if ((run.match.output_scale ?? 0) !== (setup.output_scale ?? 0) && run.match.task === 'upscale') n += 1;
  const a = (run.match.fix_stages ?? []).map((s) => s.fix).join(',');
  const b = setup.fix_stages.map((s) => s.fix).join(',');
  if (a !== b) n += 1.5;
  else if (!sameStages(run.match.fix_stages ?? [], setup.fix_stages)) n += 0.25;
  return n;
}

/** The recorded run that plays for this setup, or none. The same function runs again on the real request. */
export function matchRun(manifest: Manifest, setup: Setup): Run | undefined {
  return manifest.runs.find((run) => {
    if (run.input !== setup.input || run.match.task !== setup.task) return false;
    if (run.match.model_id !== setup.model_id) return false;
    if (run.match.task === 'edit') {
      if (setup.prompt !== undefined && run.match.prompt !== undefined && run.match.prompt !== setup.prompt) return false;
      return !(run.match.max_dimension && setup.max_dimension && run.match.max_dimension !== setup.max_dimension);
    }
    return (
      (run.match.output_scale ?? 0) === setup.output_scale &&
      sameStages(run.match.fix_stages ?? [], setup.fix_stages) &&
      !fixedDiffers(run, setup)
    );
  });
}

/** The run with the fewest differences; the same photo first, then manifest order. */
export function nearestRun(manifest: Manifest, setup: Setup): Run | undefined {
  let best: Run | undefined;
  let bestScore = Infinity;
  for (const run of manifest.runs) {
    if (run.match.task === 'edit' && setup.task !== 'edit') continue;
    const score = distance(run, setup);
    if (score < bestScore) {
      best = run;
      bestScore = score;
    }
  }
  return best;
}

export function formatTime(seconds: number): string {
  if (seconds < 60) return `${seconds.toFixed(1)} s`;
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)} min ${String(whole % 60)} s`;
}

export const qualityLabel = (quality?: string): string =>
  quality === 'quick' || quality === 'Quick' ? 'Quick' : quality === 'best' || quality === 'Best' ? 'Best' : 'Your pick';

export const fixLabel = (fix?: string): string => FIX_LABELS[fix as FixKind] ?? fix ?? '';

/** The upscaler (the last upscale stage) and the fixes before it. */
export function stagesOf(run: Run): { upscaler?: CaptionStage; fixes: CaptionStage[] } {
  const upscaler = [...run.caption.stages].reverse().find((s) => s.kind === 'upscale' || s.kind === 'edit');
  const fixes = run.caption.stages.filter((s) => s !== upscaler);
  return { upscaler, fixes };
}

/** One caption grammar for the status line, the menu and the notes. */
export function captionOf(run: Run): string {
  const { upscaler, fixes } = stagesOf(run);
  if (run.match.task === 'edit') {
    return `Edit · ${upscaler?.label ?? 'edit model'} · ${run.output.width} × ${run.output.height}`;
  }
  const fixPart = fixes.map((s) => `${fixLabel(s.fix)}: ${s.label}`).join(', ');
  const model = upscaler?.label ?? '';
  return [qualityLabel(run.caption.quality), fixPart ? `${fixPart} → ${model}` : model, `${run.caption.scale ?? run.match.output_scale}×`].join(' · ');
}

/** The label the interface shows for a result: the fix models then the upscaler. */
export function modelLabelOf(run: Run): string {
  const { upscaler, fixes } = stagesOf(run);
  return [...fixes, ...(upscaler ? [upscaler] : [])].map((s) => s.label).join(' → ');
}

export function resultName(run: Run): string {
  return run.output.name;
}

export function shortTime(run: Run): string {
  return formatTime(run.seconds);
}
