// A scripted stand-in for the LocalSR desktop host, so the real interface runs in a browser.
//
// It answers every command the interface calls (list: desktop/src/lib/api.ts) and plays one rule:
// the settings are free, only recorded setups play. The manifest (media/manifest.json) is the only
// source for what a recorded run is. A run plays the worker events recorded for it, at their
// recorded times, and nothing else: no invented pixels, no invented pauses.
import { mockIPC, mockWindows } from '@tauri-apps/api/mocks';
import { emit } from '@tauri-apps/api/event';
import { demoSnapshot } from '../lib/demo';
import { displayName, FIX_LABELS } from '../lib/plan';
import { applyWorkerEnvelope } from '../lib/workerEvents';
import type {
  AppSnapshot,
  ComparePick,
  CompareSlot,
  ComparisonSlot,
  EditModel,
  FixKind,
  JobRecord,
  MediaResults,
  Recipe,
  ResultSummary,
  StartBatchInput,
  StartEditInput,
  TrialEstimate,
  UiSettings,
  WorkerEnvelope,
} from '../lib/types';
import {
  captionOf,
  fixedOf,
  fixLabel,
  formatTime,
  matchRun,
  modelLabelOf,
  nearestRun,
  qualityLabel,
  stagesOf,
  type Manifest,
  type Run,
  type Setup,
} from './manifest';

const GiB = 1024 ** 3;
/** A run longer than this is played back faster (one factor for all its events). */
export const MAX_PLAYBACK_SECONDS = 20;
const GESTURE_MS = 600;

interface RecordedEvent {
  t: number;
  type: string;
  data: Record<string, unknown>;
}

export type NoteKind =
  | 'add'
  | 'remove'
  | 'models'
  | 'reveal'
  | 'useinput'
  | 'desktop'
  | 'generic'
  | 'unrecorded';

export interface Current {
  run?: Run;
  setup: Setup;
  /** Why nothing plays; empty when a run matches. */
  reason: string;
  nearest?: Run;
}

export interface ShowcaseHost {
  manifest: Manifest;
  /** Resolves when the manifest is loaded and the snapshot is built. */
  ready: Promise<void>;
  /** What the current setup plays, or why not. */
  current(): Current;
  /** Work out a setup for the selected photo from the saved settings. */
  setup(): Setup;
  /** The settings the interface saved (for capture and tests). */
  settings(): UiSettings;
  /** What the current settings play on a given photo. */
  currentFor(inputId: string): Current;
  /** Status title and line as the interface shows them while idle. */
  status(): { title: string; detail: string };
  busy(): boolean;
  /** Called after every change of what the setup plays or of the playback state. */
  subscribe(listener: () => void): () => void;
  /** Called when a host action needs the desktop app. */
  onNote(listener: (kind: NoteKind, detail?: string) => void): void;
  /** Set the interface up as this run and play it, one after the other. */
  play(runs: Run[]): Promise<void>;
  /** Only set the interface up (settings and photo). */
  apply(run: Run): void;
  /** The line for a replay, for the live region. */
  playingCaption(): string;
  failed(): boolean;
  /** Models the Run N models button could not take: those without a recording for this setup. */
  trialProblem(modelNames: string[]): string;
  unhandled: string[];
  note(kind: NoteKind, detail?: string): void;
}

/** An engine message that reads as work on the visitor's machine (loading, preparing, timeouts) is dropped; neutral facts stay. */
const neutralStatus = (message: string): boolean => message.trim() !== '' && !/reading|preparing|loading|stops in|starts on|so far/i.test(message);

const mediaUrl = (file: string): string => `media/${file}`;
const OUTPUT_FOLDER = 'LocalSR Results';

/** The recording Mac's snapshot parts, if a captured file sits next to this one. */
const captured = Object.values(
  import.meta.glob('./snapshot-m1pro.json', { eager: true, import: 'default' }),
)[0] as Partial<AppSnapshot> | undefined;

function emptyUpdateStatus() {
  return {
    configured: false,
    managed_by_store: false,
    managed_by_package_manager: false,
    channel: 'beta',
    target: '',
    stage: 'idle',
    version: '',
    notes: '',
    size: 0,
    downloaded: 0,
    message: '',
    settings_recovery: false,
  };
}

function initialSnapshot(manifest: Manifest): AppSnapshot {
  const snapshot = demoSnapshot();
  snapshot.app_version = manifest.app_version;
  const used = new Set<string>();
  for (const run of manifest.runs) for (const stage of run.caption.stages) used.add(stage.model_id);
  // A model counts as installed exactly when a recording uses it.
  for (const model of snapshot.catalog.models) model.installed = used.has(model.model_id);
  for (const model of snapshot.edit.models as EditModel[]) model.installed = used.has(model.model_id);
  const first = manifest.runs[0];
  const edit = manifest.runs.find((run) => run.match.task === 'edit');
  Object.assign(snapshot.settings, {
    task: 'upscale',
    content: 'photo',
    quality: 'quick',
    device_id: 'mps',
    neural_engine: true,
    output_scale: 4,
    output_directory: '',
    privacy_choice_made: true,
    check_updates_at_launch: false,
    anonymous_update_count: false,
    crash_reports: false,
    edit_model_id: edit?.match.model_id ?? '',
    edit_max_dimension: edit?.match.max_dimension ?? 512,
    edit_steps: 0,
    edit_seed: edit?.match.seed ?? 42,
  });
  // What the recording Mac's defaults were, so a setup made by hand carries the same values.
  // The page opens as the first recorded run, so the first line is "Recorded run", never a flash of "Not recorded".
  if (first?.apply) Object.assign(snapshot.settings, first.apply);
  const fixed = first?.fixed ?? {};
  for (const [key, setting] of [
    ['tile_size', 'tile_size'],
    ['precision', 'precision'],
    ['output_format', 'output_format'],
  ] as const) {
    const value = fixed[key];
    if (value !== undefined && value !== 0 && value !== '') (snapshot.settings as unknown as Record<string, unknown>)[setting] = value;
  }
  snapshot.capabilities = {
    ...snapshot.capabilities,
    system_ram_total: 16 * GiB,
    system_ram_available: 8 * GiB,
    system_memory_pressure_percent: 30,
    system_memory_pressure_level: 'normal',
    devices: [
      {
        id: 'mps',
        type: 'mps',
        name: 'Apple GPU (Metal)',
        total_memory: 16 * GiB,
        free_memory: 8 * GiB,
        supports_fp16: true,
        is_integrated: true,
        neural_engine: true,
        recommended_tile_sizes: [128, 192, 256, 384],
      },
      {
        id: 'cpu',
        type: 'cpu',
        name: 'CPU',
        total_memory: 16 * GiB,
        free_memory: 8 * GiB,
        supports_fp16: false,
        is_integrated: true,
        recommended_tile_sizes: [64, 128, 192, 256],
      },
    ],
    media: {
      system_codecs: { label: 'macOS', decode: ['h264', 'hevc'], encode: ['h264', 'hevc', 'prores'], containers: ['mp4', 'mov'] },
      image_output: ['heic'],
      external_ffmpeg: { detected: [], candidates: [] },
    },
    gpu_suggestion: null,
    npu_hint: null,
  };
  snapshot.engine = {
    protocol_version: 1,
    minimum_protocol_version: 1,
    engine_id: first?.worker ?? 'macos-arm64-mps',
    engine_version: snapshot.app_version,
    features: ['image', 'video', 'image_edit', 'image_multi_fix', 'video_interpolation'],
    model_formats: ['safetensors', 'pth'],
    video_engines: ['seedvr2'],
  };
  snapshot.gpu_download_notice = null;
  snapshot.linux_menu_offer = false;
  snapshot.linux_menu_installed = false;
  snapshot.linux_menu_available = false;
  snapshot.default_model_directory = '';
  // The page's theme is the visitor's: the interface follows the site's own switch (both use <html data-theme>).
  snapshot.settings.appearance = siteTheme();
  // The interface asks for a runtime path before it lets an edit start; the page owns the answer.
  snapshot.edit.runtime_path = 'showcase';
  snapshot.engines = {
    supported: false,
    managed_by_store: false,
    configured: false,
    active_backend: 'mps',
    active_engine_id: first?.worker ?? 'macos-arm64-mps',
    bundled_backend: 'mps',
    installed: [],
    recommendation: { backend: '' },
    catalog: [],
    catalog_error: null,
    download: { stage: 'idle', backend: '', engine_id: '', downloaded: 0, total: 0, error: null },
  };
  snapshot.media = manifest.inputs.map((input, index) => ({
    id: input.id,
    path: input.name,
    name: input.name,
    kind: 'image' as const,
    width: input.width,
    height: input.height,
    frame_count: 1,
    fps: 0,
    duration_seconds: 0,
    preview_data_url: mediaUrl(input.file),
    probe_status: 'ready' as const,
    error: '',
    selected: index === 0,
  }));
  Object.assign(snapshot.runtime, {
    worker: 'ready',
    status_title: 'Ready',
    status_detail: '',
    comparison_pair: emptyPair(),
  });
  if (captured) Object.assign(snapshot, captured);
  return snapshot;
}

function siteTheme(): 'dark' | 'light' {
  const set = document.documentElement.dataset.theme;
  if (set === 'light' || set === 'dark') return set;
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function emptyPair() {
  return {
    media_id: '',
    generation: 0,
    showing: { target_id: '', preview_data_url: '' },
    against: { target_id: '', preview_data_url: '' },
  };
}

function emptyResults(mediaId: string): MediaResults {
  return { media_id: mediaId, results: [], total_count: 0, completed_count: 0, available_count: 0, default_result_id: null, next_before: null };
}

const deviceShort = (manifest: Manifest, run?: Run): string => {
  const text = `${run?.device_label ?? ''} ${manifest.recorded_on}`;
  return /M\d\s?(Pro|Max|Ultra)?/.exec(text)?.[0]?.trim() ?? 'the recording Mac';
};

export function installShowcaseHost(manifestUrl: string): ShowcaseHost {
  const loaded: { manifest: Manifest | undefined } = { manifest: undefined };
  const manifestReady = fetch(manifestUrl).then((response) => response.json() as Promise<Manifest>).then((m) => (loaded.manifest = m));

  let snapshot: AppSnapshot;
  let manifest: Manifest;
  const listeners = new Set<() => void>();
  const noteListeners: ((kind: NoteKind, detail?: string) => void)[] = [];
  const unhandled: string[] = [];
  const completed = new Map<string, number>(); // run id -> completed at (unix milliseconds, as the interface reads it)
  const runCache = new Map<string, Promise<RecordedEvent[]>>();
  const imageCache = new Map<string, Promise<void>>();
  let timers: ReturnType<typeof setTimeout>[] = [];
  let token = 0;
  let compareGeneration = 0;
  let lastGesture = 0;
  /** 'idle' follows the setup; 'result' and 'stopped' hold until the setup changes. */
  let mode: 'idle' | 'result' | 'stopped' | 'loadfail' = 'idle';
  let resultNote = '';
  let setupKey = '';
  let queue: Run[] = [];
  let playing: Run | undefined;
  let loadingRun = false;
  let sequenceTotal = 0;
  let replayedIn = 0;
  let failedLoad = false;

  const runById = (id: string): Run | undefined => manifest.runs.find((run) => run.id === id);
  const jobIdOf = (run: Run): string => `showcase-${run.id}`;
  const runOfJob = (jobId: string): Run | undefined => manifest.runs.find((run) => jobIdOf(run) === jobId);
  const inputOf = (id: string) => manifest.inputs.find((input) => input.id === id);
  const copy = (): AppSnapshot => structuredClone(snapshot);
  const changed = (): void => void emit('state-changed', null);
  const worker = (message: WorkerEnvelope): void => void emit('worker-message', message);
  const modelName = (id: string): string => {
    if (!id) return 'This model';
    const model = snapshot.catalog.models.find((entry) => entry.model_id === id);
    if (model) return displayName(model);
    return (snapshot.edit.models as EditModel[]).find((entry) => entry.model_id === id)?.name ?? id;
  };
  const notify = (): void => listeners.forEach((listener) => listener());

  // ---- setups and what they play -------------------------------------------------------------

  const selectedId = (): string => (snapshot.media.find((item) => item.selected) ?? snapshot.media[0])?.id ?? '';

  function setupFrom(settings: UiSettings, input: string): Setup {
    const edit = settings.task === 'edit';
    return {
      task: settings.task,
      model_id: edit ? settings.edit_model_id : settings.selected_model_id,
      output_scale: settings.output_scale,
      fix_stages: edit ? [] : settings.fix_stages.map((s) => ({ fix: s.fix, model_id: s.model_id })),
      max_dimension: edit ? settings.edit_max_dimension : undefined,
      fixed: fixedOf(settings as unknown as Record<string, unknown>),
      input,
    };
  }

  function setupFromRequest(request: StartBatchInput, input: string): Setup {
    return {
      task: request.task,
      model_id: request.model_id,
      output_scale: request.output_scale,
      fix_stages: request.fix_stages.map((s) => ({ fix: s.fix, model_id: s.model_id })),
      fixed: fixedOf(request as unknown as Record<string, unknown>),
      input,
    };
  }

  function reasonFor(setup: Setup): string {
    const runs = manifest.runs;
    const others = runs.filter((run) => run.input !== setup.input);
    const fixKinds = (run: Run) => (run.match.fix_stages ?? []).map((s) => s.fix);
    const settings = snapshot.settings;
    if (setup.task === 'edit') {
      const edits = runs.filter((run) => run.match.task === 'edit');
      if (!edits.length) return 'Prompt editing runs in the desktop app. No edit was recorded for this page.';
      if (!edits.some((run) => run.input === setup.input)) return `The edit was recorded on ${inputOf(edits[0].input)?.name ?? 'the other photo'}.`;
      if (!edits.some((run) => run.match.model_id === setup.model_id)) return `${modelName(setup.model_id)} was not recorded. It runs in the desktop app.`;
      return 'This setup was not recorded. It runs in the desktop app.';
    }
    // Everything else matches a run: only Advanced differs.
    const relaxed = runs.find(
      (run) =>
        run.input === setup.input &&
        matchRun({ ...manifest, runs: [{ ...run, fixed: {} }] }, setup),
    );
    if (relaxed) return 'The recorded runs used the default Advanced settings.';
    const wanted = setup.fix_stages.map((s) => s.fix);
    if (wanted.length) {
      const sameKinds = (run: Run) => fixKinds(run).length === wanted.length && fixKinds(run).every((f, i) => f === wanted[i]);
      const there = others.find(sameKinds);
      if (there && !runs.some((run) => run.input === setup.input && sameKinds(run))) {
        return `${wanted.map((f) => FIX_LABELS[f as FixKind] ?? f).join(' and ')} was recorded on ${inputOf(there.input)?.name ?? 'the other photo'}, not on this photo.`;
      }
      const unknown = wanted.find((f) => !runs.some((run) => fixKinds(run).includes(f)));
      if (unknown) return `The ${FIX_LABELS[unknown as FixKind] ?? unknown} fix was not recorded. It runs in the desktop app.`;
    }
    if (settings.content === 'illustration') return 'Illustration models were not recorded. They run in the desktop app.';
    if (![2, 4].includes(setup.output_scale)) return 'Only 2× and 4× were recorded. Other sizes run in the desktop app.';
    const upscalers = new Set(runs.map((run) => stagesOf(run).upscaler?.model_id).filter(Boolean));
    if (!upscalers.has(setup.model_id)) return `${modelName(setup.model_id)} was not recorded. It runs in the desktop app.`;
    if (wanted.length && !runs.some((run) => run.match.model_id === setup.model_id && fixKinds(run).length))
      return `${modelName(setup.model_id)} was recorded without fixes only.`;
    return 'This setup was not recorded. It runs in the desktop app.';
  }

  function currentFor(setup: Setup): Current {
    const run = matchRun(manifest, setup);
    if (run) return { run, setup, reason: '' };
    return { setup, reason: reasonFor(setup), nearest: nearestRun(manifest, setup) };
  }

  const current = (): Current => currentFor(setupFrom(snapshot.settings, selectedId()));

  const keyOf = (): string => JSON.stringify([setupFrom(snapshot.settings, selectedId()), snapshot.settings.content]);

  function idleLines(cur: Current): { title: string; detail: string } {
    if (cur.run) {
      const run = cur.run;
      const input = inputOf(run.input);
      // An edit's caption already names the size it was made at.
      const sizes = run.match.task === 'edit' ? '' : ` · ${input?.width} × ${input?.height} → ${run.output.width} × ${run.output.height}`;
      return { title: 'Recorded run', detail: `${captionOf(run)}${sizes} · took ${formatTime(run.seconds)} on the ${deviceShort(manifest, run)}` };
    }
    return { title: 'Not recorded', detail: cur.reason };
  }

  /** Put the status lines of the idle states into the snapshot; true when anything changed. */
  function refreshStatus(): boolean {
    if (snapshot.runtime.active_job_id || loadingRun) return false;
    const key = keyOf();
    if (key !== setupKey) {
      setupKey = key;
      if (mode !== 'loadfail') mode = 'idle';
    }
    const cur = current();
    let title: string;
    let detail: string;
    if (mode === 'result') ({ title, detail } = { title: 'Recorded result', detail: resultNote });
    else if (mode === 'stopped') ({ title, detail } = { title: cur.run ? 'Recorded run' : 'Not recorded', detail: cur.run ? 'Replay stopped.' : cur.reason });
    else if (mode === 'loadfail') ({ title, detail } = { title: 'Could not load the recording', detail: 'Check the connection and press the button again.' });
    else ({ title, detail } = idleLines(cur));
    const runtime = snapshot.runtime;
    if (runtime.status_title === title && runtime.status_detail === detail) return false;
    runtime.status_title = title;
    runtime.status_detail = detail;
    return true;
  }

  function touch(emitChange = true): void {
    const did = refreshStatus();
    if (did && emitChange) changed();
    notify();
  }

  // ---- results ---------------------------------------------------------------------------------

  function summaryOf(run: Run): ResultSummary {
    const { fixes, upscaler } = stagesOf(run);
    const edit = run.match.task === 'edit';
    return {
      job_id: jobIdOf(run),
      completed_at: completed.get(run.id) ?? 0,
      status: 'completed',
      kind: edit ? 'edit' : 'upscale',
      output_path: `${OUTPUT_FOLDER}/${run.output.name}`,
      output_name: run.output.name,
      size_bytes: 0,
      available: true,
      model_id: upscaler?.model_id ?? run.match.model_id,
      model_label: edit ? (upscaler?.label ?? '') : modelLabelOf(run),
      scale: edit ? 0 : (run.caption.scale ?? run.match.output_scale ?? 0),
      prompt: edit ? (run.match.prompt ?? run.caption.prompt ?? '') : '',
      max_dimension: edit ? (run.match.max_dimension ?? run.caption.max_dimension ?? 0) : 0,
      stages: run.caption.stages.map((s) => ({ kind: s.kind, model_id: s.model_id, model_label: s.label })),
      notes: '',
      elapsed_seconds: run.seconds,
      device: 'mps',
      neural_engine: true,
      ui: edit
        ? null
        : {
            quality: (run.caption.quality ?? 'custom').toLowerCase().replace('your pick', 'custom'),
            content: 'photo',
            recipe_name: '',
            fixes: fixes.map((s) => s.fix as FixKind),
          },
    };
  }

  function mediaResults(mediaId: string): MediaResults {
    const rows = manifest.runs
      .filter((run) => run.input === mediaId && completed.has(run.id))
      .sort((a, b) => (completed.get(b.id) ?? 0) - (completed.get(a.id) ?? 0) || manifest.runs.indexOf(b) - manifest.runs.indexOf(a))
      .map(summaryOf);
    if (!rows.length) return emptyResults(mediaId);
    return { media_id: mediaId, results: rows, total_count: rows.length, completed_count: rows.length, available_count: rows.length, default_result_id: rows[0].job_id, next_before: null };
  }

  function pairSlot(target: string, mediaId: string): ComparisonSlot {
    const input = inputOf(mediaId);
    if (target === 'original') return { target_id: 'original', preview_data_url: '', width: input?.width, height: input?.height };
    const run = runOfJob(target);
    if (!run) return { target_id: target, preview_data_url: '', error: 'This result is not in the showcase.' };
    return {
      target_id: target,
      preview_data_url: mediaUrl(run.output.file),
      error: '',
      width: run.output.width,
      height: run.output.height,
      preview_width: run.output.width,
      preview_height: run.output.height,
    };
  }

  function compareSlots(picks: ComparePick[]): CompareSlot[] {
    return picks.map((pick) => {
      const input = inputOf(pick.media_id);
      const run = pick.kind === 'output' ? runOfJob(pick.job_id) : undefined;
      const width = run ? run.output.width : (input?.width ?? 0);
      const height = run ? run.output.height : (input?.height ?? 0);
      return {
        pick,
        media_kind: 'image',
        status: 'ready' as const,
        preview_data_url: run ? mediaUrl(run.output.file) : mediaUrl(input?.file ?? ''),
        error: '',
        width,
        height,
        preview_width: width,
        preview_height: height,
      };
    });
  }

  // ---- playback ---------------------------------------------------------------------------------

  function loadEvents(run: Run): Promise<RecordedEvent[]> {
    let pending = runCache.get(run.id);
    if (!pending) {
      pending = fetch(mediaUrl(run.events)).then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<RecordedEvent[]>;
      });
      pending.catch(() => runCache.delete(run.id));
      runCache.set(run.id, pending);
    }
    return pending;
  }

  function loadImage(run: Run): Promise<void> {
    let pending = imageCache.get(run.id);
    if (!pending) {
      pending = new Promise<void>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('picture'));
        image.src = mediaUrl(run.output.file);
      });
      pending.catch(() => imageCache.delete(run.id));
      imageCache.set(run.id, pending);
    }
    return pending;
  }

  const preload = (run: Run): Promise<unknown> => Promise.all([loadEvents(run), loadImage(run)]);

  const reducedMotion = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  function jobFor(run: Run, status: JobRecord['status']): JobRecord {
    const input = inputOf(run.input);
    return {
      id: jobIdOf(run),
      media_id: run.input,
      media_name: input?.name ?? '',
      media_kind: 'image',
      model_id: stagesOf(run).upscaler?.model_id ?? run.match.model_id,
      model_label: run.match.task === 'edit' ? (stagesOf(run).upscaler?.label ?? '') : modelLabelOf(run),
      status,
      progress: 0,
      output_path: '',
      error: '',
      created_at: Date.now() / 1000,
    };
  }

  function clearTimers(): void {
    for (const timer of timers) clearTimeout(timer);
    timers = [];
  }

  /** The recorded events of a run, ready to send: our job id, and timings scaled when played faster. */
  function eventsFor(run: Run, events: RecordedEvent[]): { list: RecordedEvent[]; factor: number } {
    const last = events.reduce((max, event) => Math.max(max, event.t), 0);
    const factor = last > MAX_PLAYBACK_SECONDS ? MAX_PLAYBACK_SECONDS / last : 1;
    const caption = captionOf(run);
    const list = events
      .filter((event) => event.type !== 'log' && !(event.type === 'engine_status' && !neutralStatus(String(event.data.message ?? ''))))
      .map((event) => {
        const data: Record<string, unknown> = { ...event.data };
        if ('job_id' in data) data.job_id = jobIdOf(run);
        if (factor !== 1) {
          for (const key of ['elapsed_seconds', 'estimated_remaining_seconds', 'inference_seconds'])
            if (typeof data[key] === 'number') data[key] = (data[key] as number) * factor;
        }
        if (event.type === 'progress') {
          const done = Number(data.completed_tiles ?? 0);
          const total = Number(data.total_tiles ?? 0);
          const unit = data.unit === 'steps' ? 'steps' : 'tiles';
          data.detail = data.detail
            ? String(data.detail)
            : `Replaying a recorded run · ${done} of ${total} ${unit}`;
        }
        if (event.type === 'job_completed') {
          data.output_path = `${OUTPUT_FOLDER}/${run.output.name}`;
          data.notes = `Recorded result · ${caption}`;
        }
        return { t: event.t * factor, type: event.type, data };
      });
    return { list, factor };
  }

  function setRunning(run: Run): void {
    snapshot.jobs = [...snapshot.jobs.filter((job) => job.id !== jobIdOf(run)), jobFor(run, 'running')];
  }

  async function playNext(thisToken: number): Promise<void> {
    const run = queue[0];
    if (!run) return;
    playing = run;
    let events: RecordedEvent[];
    try {
      const wait = preload(run);
      const slow = setTimeout(() => {
        if (token !== thisToken) return;
        loadingRun = true;
        Object.assign(snapshot.runtime, { status_title: 'Loading the recording', status_detail: captionOf(run) });
        changed();
        notify();
      }, 300);
      await wait;
      clearTimeout(slow);
      events = await loadEvents(run);
    } catch {
      if (token !== thisToken) return;
      failPlayback();
      return;
    }
    if (token !== thisToken) return;
    loadingRun = false;
    // The next one of a sequence loads while this one plays.
    if (queue[1]) void preload(queue[1]).catch(() => undefined);
    const { list, factor } = eventsFor(run, events);
    replayedIn = factor < 1 ? MAX_PLAYBACK_SECONDS : 0;
    setRunning(run);
    snapshot.runtime.active_job_id = jobIdOf(run);
    snapshot.runtime.progress = 0;
    snapshot.runtime.status_title = 'Processing';
    snapshot.runtime.status_detail = `Replaying a recorded run · ${captionOf(run)}`;
    changed();
    notify();
    const instant = reducedMotion();
    for (const event of list) {
      const send = (): void => {
        if (token !== thisToken) return;
        // Tile pixels and progress are display only: the interface draws them. Everything is kept in step here.
        const envelope: WorkerEnvelope = { type: event.type, data: event.data };
        if (event.type === 'job_completed') {
          finishRun(run);
          // The interface's own handler must see the end after our snapshot knows it.
        } else if (instant && event.type !== 'job_started') {
          return;
        } else {
          snapshot = applyWorkerEnvelope(snapshot, envelope);
        }
        worker(envelope);
      };
      if (instant) {
        if (event.type === 'job_started' || event.type === 'job_completed') send();
        continue;
      }
      timers.push(setTimeout(send, event.t * 1000));
    }
  }

  function finishRun(run: Run): void {
    const id = jobIdOf(run);
    completed.set(run.id, Date.now());
    snapshot.jobs = snapshot.jobs.map((job) => (job.id === id ? { ...job, status: 'completed', progress: 100, output_path: `${OUTPUT_FOLDER}/${run.output.name}`, elapsed_seconds: run.seconds } : job));
    const url = mediaUrl(run.output.file);
    const shown = `${captionOf(run)}${run.match.task === 'edit' ? '' : ` · ${run.output.width} × ${run.output.height}`} · took ${formatTime(run.seconds)} on the ${deviceShort(manifest, run)}${replayedIn ? `, replayed in ${replayedIn} s` : ''}`;
    resultNote = shown;
    mode = 'result';
    queue.shift();
    playing = undefined;
    const next = queue[0];
    Object.assign(snapshot.runtime, {
      active_job_id: next ? jobIdOf(next) : '',
      progress: next ? 0 : 100,
      status_title: 'Recorded result',
      status_detail: shown,
      last_output_path: `${OUTPUT_FOLDER}/${run.output.name}`,
      result_preview_data_url: url,
      comparison_media_id: run.input,
      comparison_output_path: `${OUTPUT_FOLDER}/${run.output.name}`,
      comparison_preview_data_url: url,
      comparison_pair: { media_id: run.input, generation: ++compareGeneration, showing: pairSlot(id, run.input), against: pairSlot('original', run.input) },
    });
    setupKey = keyOf();
    notify();
    if (next) {
      const thisToken = token;
      snapshot.jobs = snapshot.jobs.map((job) => (job.id === jobIdOf(next) ? { ...job, status: 'running' } : job));
      setTimeout(() => void playNext(thisToken), 0);
    }
  }

  function failPlayback(): void {
    clearTimers();
    loadingRun = false;
    const failedRun = queue[0];
    queue = [];
    playing = undefined;
    failedLoad = true;
    snapshot.jobs = snapshot.jobs.filter((job) => !['queued', 'running'].includes(job.status));
    Object.assign(snapshot.runtime, { active_job_id: '', progress: 0 });
    mode = 'loadfail';
    setupKey = keyOf();
    void failedRun;
    refreshStatus();
    changed();
    notify();
  }

  async function startRuns(runs: Run[]): Promise<void> {
    token += 1;
    clearTimers();
    failedLoad = false;
    queue = [...runs];
    sequenceTotal = runs.length;
    snapshot.jobs = [
      ...snapshot.jobs.filter((job) => !runs.some((run) => jobIdOf(run) === job.id) && ['completed'].includes(job.status)),
      ...runs.map((run, i) => jobFor(run, i === 0 ? 'running' : 'queued')),
    ];
    mode = 'idle';
    Object.assign(snapshot.runtime, {
      active_job_id: jobIdOf(runs[0]),
      progress: 0,
      status_title: 'Processing',
      status_detail: `Replaying a recorded run · ${captionOf(runs[0])}`,
      comparison_media_id: '',
      comparison_output_path: '',
      comparison_preview_data_url: '',
      result_preview_data_url: '',
    });
    changed();
    notify();
    await playNext(token);
  }

  function cancelAll(): void {
    token += 1;
    clearTimers();
    loadingRun = false;
    const run = playing;
    queue = [];
    playing = undefined;
    snapshot.jobs = snapshot.jobs.filter((job) => job.status === 'completed');
    Object.assign(snapshot.runtime, { active_job_id: '', progress: 0, comparison_media_id: '', comparison_output_path: '', comparison_preview_data_url: '', result_preview_data_url: '' });
    if (run) worker({ type: 'job_cancelled', data: { job_id: jobIdOf(run) } });
    mode = 'stopped';
    setupKey = keyOf();
    refreshStatus();
    changed();
    notify();
  }

  // ---- applying a setup ---------------------------------------------------------------------------

  function applyPatch(run: Run): Record<string, unknown> {
    if (run.apply && Object.keys(run.apply).length) return run.apply;
    // Fallback when the capture step has not run: what choosing it by hand saves, as far as it is known.
    if (run.match.task === 'edit') return { task: 'edit', edit_model_id: run.match.model_id, edit_max_dimension: run.match.max_dimension ?? 512 };
    const quality = (run.caption.quality ?? '').toLowerCase();
    const model = snapshot.catalog.models.find((m) => m.model_id === run.match.model_id);
    return {
      task: 'upscale',
      content: 'photo',
      quality: quality === 'quick' || quality === 'best' ? quality : 'custom',
      selected_model_id: run.match.model_id,
      output_scale: run.match.output_scale,
      halo: model?.recommended_halo,
      fix_stages: run.match.fix_stages ?? [],
      fixes: (run.match.fix_stages ?? []).map((s) => s.fix),
    };
  }

  function apply(run: Run): void {
    Object.assign(snapshot.settings, applyPatch(run));
    for (const item of snapshot.media) item.selected = item.id === run.input;
    mode = 'idle';
    setupKey = '';
    refreshStatus();
    changed();
    notify();
  }

  // ---- notes and gestures -------------------------------------------------------------------------

  const gesture = (): boolean => Date.now() - lastGesture < GESTURE_MS;
  for (const type of ['pointerdown', 'keydown', 'click', 'drop', 'change'] as const) {
    window.addEventListener(type, () => (lastGesture = Date.now()), { capture: true, passive: true });
  }

  function note(kind: NoteKind, detail?: string): void {
    noteListeners.forEach((listener) => listener(kind, detail));
  }

  /** A host action that cannot exist in a browser: one note, but only after a click or key press. */
  function desktopOnly(kind: NoteKind, neutral: unknown = null): unknown {
    if (gesture()) note(kind);
    return neutral;
  }

  function openPage(path: string): null {
    if (gesture()) window.open(new URL(path, document.baseURI).href, '_blank', 'noopener');
    return null;
  }

  function openLink(url: string): null {
    if (gesture() && /^https?:\/\//.test(url)) window.open(url, '_blank', 'noopener');
    return null;
  }

  // ---- starting ---------------------------------------------------------------------------------

  function plan(setups: { setup: Setup; media: string }[]): Run[] | undefined {
    const runs: Run[] = [];
    for (const item of setups) {
      const run = matchRun(manifest, item.setup);
      if (!run) return undefined;
      runs.push(run);
    }
    return runs;
  }

  async function startJobs(input: StartBatchInput): Promise<null> {
    const runs = plan(input.media_ids.map((id) => ({ media: id, setup: setupFromRequest(input, id) })));
    if (!runs) {
      if (gesture()) note('unrecorded');
      return null;
    }
    await startRuns(runs);
    return null;
  }

  async function startEdit(input: StartEditInput): Promise<null> {
    const setup: Setup = {
      task: 'edit',
      model_id: input.model_id,
      output_scale: 0,
      fix_stages: [],
      prompt: input.prompt,
      max_dimension: input.max_dimension,
      steps: input.steps,
      seed: input.seed,
      fixed: {},
      input: input.media_id,
    };
    const run = matchRun(manifest, setup);
    if (!run) {
      if (gesture()) note('unrecorded');
      return null;
    }
    await startRuns([run]);
    return null;
  }

  function trialRuns(mediaId: string, modelIds: string[], base: StartBatchInput): { runs: Run[]; missing: string[] } {
    const runs: Run[] = [];
    const missing: string[] = [];
    for (const id of modelIds) {
      const run = matchRun(manifest, setupFromRequest({ ...base, model_id: id }, mediaId));
      if (run) runs.push(run);
      else missing.push(id);
    }
    return { runs, missing };
  }

  async function startTrials(mediaId: string, modelIds: string[], base: StartBatchInput): Promise<string[]> {
    const { runs, missing } = trialRuns(mediaId, modelIds, base);
    if (missing.length) {
      note('generic', `${modelName(missing[0])} was not recorded for this setup. Untick it to run the others.`);
      throw new Error('not recorded');
    }
    await startRuns(runs);
    return runs.map(jobIdOf);
  }

  // ---- the command switch -----------------------------------------------------------------------

  const host: ShowcaseHost = {
    get manifest() {
      return manifest;
    },
    ready: undefined as unknown as Promise<void>,
    current: () => current(),
    settings: () => structuredClone(snapshot.settings),
    currentFor: (inputId) => currentFor(setupFrom(snapshot.settings, inputId)),
    status: () => ({ title: snapshot.runtime.status_title, detail: snapshot.runtime.status_detail }),
    setup: () => setupFrom(snapshot.settings, selectedId()),
    busy: () => Boolean(snapshot.runtime.active_job_id) || loadingRun,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    onNote(listener) {
      noteListeners.push(listener);
    },
    async play(runs) {
      apply(runs[0]);
      await startRuns(runs);
    },
    apply,
    playingCaption: () => (playing ? captionOf(playing) : ''),
    failed: () => failedLoad,
    trialProblem(modelNames) {
      const media = selectedId();
      const base = {
        ...setupBaseRequest(),
      } as unknown as StartBatchInput;
      const ids = modelNames
        .map((name) => snapshot.catalog.models.find((model) => displayName(model) === name)?.model_id)
        .filter((id): id is string => Boolean(id));
      const { missing } = trialRuns(media, ids, base);
      return missing.length ? `${modelName(missing[0])} was not recorded for this setup. Untick it to run the others.` : '';
    },
    unhandled,
    note,
  };

  function setupBaseRequest(): Record<string, unknown> {
    const s = snapshot.settings;
    return {
      task: s.task,
      model_id: s.selected_model_id,
      output_scale: s.output_scale,
      fix_stages: s.fix_stages,
      device: s.device_id,
      tile_size: s.tile_size,
      halo: s.halo,
      precision: s.precision,
      neural_engine: s.neural_engine,
      output_format: s.output_format,
      enable_face_model: false,
      custom_model_path: s.custom_model_path,
    };
  }

  const wait = manifestReady.then((m) => {
    manifest = m;
    snapshot = initialSnapshot(m);
    setupKey = keyOf();
    refreshStatus();
  });

  host.ready = wait;
  // The site's light/dark switch changes <html data-theme>; the interface must keep what the visitor chose.
  new MutationObserver(() => {
    const theme = siteTheme();
    if (snapshot && snapshot.settings.appearance !== theme) {
      snapshot.settings.appearance = theme;
      changed();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  mockWindows('main');
  mockIPC(
    async (command, args) => {
      await wait;
      const input = (args ?? {}) as Record<string, unknown>;
      switch (command) {
        // ---- answered for real ----
        case 'bootstrap':
        case 'get_snapshot':
          return copy();
        case 'cache_size':
        case 'clear_cache':
          return 0;
        case 'save_settings': {
          const incoming = input.settings as UiSettings;
          // App-wide preferences are the host's own; a full save never changes them.
          const kept = {
            appearance: snapshot.settings.appearance,
            colour_blind_palette: snapshot.settings.colour_blind_palette,
            contrast: snapshot.settings.contrast,
            viewer_background: snapshot.settings.viewer_background,
            interface_scale: snapshot.settings.interface_scale,
          };
          snapshot.settings = { ...incoming, ...kept };
          touch();
          return null;
        }
        case 'set_preference':
          (snapshot.settings as unknown as Record<string, unknown>)[String(input.name)] = input.value;
          changed();
          return null;
        case 'set_privacy_choice': {
          const choices = input.choices as Record<string, unknown> | undefined;
          Object.assign(snapshot.settings, {
            appearance: choices?.appearance ?? input.appearance ?? snapshot.settings.appearance,
            privacy_choice_made: true,
          });
          return null;
        }
        case 'select_media':
          for (const media of snapshot.media) media.selected = media.id === input.id;
          touch(false);
          changed();
          return null;
        case 'clear_results':
          completed.clear();
          snapshot.jobs = snapshot.jobs.filter((job) => !['completed', 'failed', 'cancelled'].includes(job.status));
          Object.assign(snapshot.runtime, {
            last_output_path: '',
            result_preview_data_url: '',
            comparison_media_id: '',
            comparison_output_path: '',
            comparison_preview_data_url: '',
            comparison_pair: { media_id: '', generation: ++compareGeneration, showing: { target_id: '', preview_data_url: '' }, against: { target_id: '', preview_data_url: '' } },
          });
          mode = 'idle';
          setupKey = '';
          refreshStatus();
          changed();
          notify();
          return null;
        case 'start_jobs':
          return startJobs(input.input as StartBatchInput);
        case 'start_edit':
          return startEdit(input.input as StartEditInput);
        case 'start_model_trials':
          return startTrials(String(input.mediaId), input.modelIds as string[], input.baseSettings as StartBatchInput);
        case 'estimate_model_trials': {
          const { runs } = trialRuns(String(input.mediaId), input.modelIds as string[], input.baseSettings as StartBatchInput);
          return (input.modelIds as string[]).map((id): TrialEstimate => {
            const run = runs.find((r) => stagesOf(r).upscaler?.model_id === id);
            return { model_id: id, model_label: modelName(id), seconds: run ? run.seconds : null };
          });
        }
        case 'cancel_jobs':
        case 'cancel_jobs_for_media':
          cancelAll();
          return null;
        case 'list_all_media_results':
          return snapshot.media.map((m) => mediaResults(m.id)).filter((entry) => entry.results.length);
        case 'list_media_results':
          return mediaResults(String(input.mediaId ?? ''));
        case 'request_image_comparison': {
          const mediaId = String(input.mediaId ?? selectedId());
          if (input.showing) {
            snapshot.runtime.comparison_pair = {
              media_id: mediaId,
              generation: ++compareGeneration,
              showing: pairSlot(String(input.showing), mediaId),
              against: pairSlot(String(input.against ?? 'original'), mediaId),
            };
          }
          changed();
          return null;
        }
        case 'request_compare':
          snapshot.runtime.compare = { generation: ++compareGeneration, slots: compareSlots((input.picks as ComparePick[] | undefined) ?? []) };
          changed();
          return null;
        case 'request_compare_regions':
        case 'clear_compare_regions':
          return null;
        case 'prepare_video_comparison':
          return { playback_note: '', original_path: '', enhanced_path: '', original_url: '', enhanced_url: '' };
        case 'cancel_video_comparison':
          return null;
        case 'save_recipe': {
          const recipe = input.recipe as Recipe | undefined;
          if (recipe) {
            const index = snapshot.recipes.findIndex((item) => item.id === recipe.id);
            if (index >= 0) snapshot.recipes[index] = recipe;
            else snapshot.recipes.push(recipe);
            changed();
          }
          return null;
        }
        case 'delete_recipe':
          snapshot.recipes = snapshot.recipes.filter((recipe) => recipe.id !== input.id);
          changed();
          return null;
        case 'refresh_capabilities':
        case 'set_run_low_priority':
        case 'record_frontend_error':
        case 'dismiss_gpu_download_notice':
        case 'dismiss_linux_menu_prompt':
          return null;
        case 'checkpoint_consent':
          return Boolean(input.allow);
        case 'take_launch_intents':
        case 'detect_external_ffmpeg':
        case 'list_crash_reports':
        case 'refresh_engine_catalog':
          return [];
        case 'update_status':
        case 'check_update':
        case 'check_update_at_launch':
        case 'skip_update':
          return emptyUpdateStatus();
        case 'diagnostic_summary':
          return `LocalSR ${snapshot.app_version} showcase: recorded runs, no inference engine.`;
        case 'integration_status':
          return { platform: 'macos', installed: false, summary: 'File manager actions are available in the desktop app.', command_name: 'localsr' };
        case 'plugin:window|set_theme':
        case 'plugin:window|set_title':
          return null;
        case 'plugin:path|join':
          return Array.isArray(input.paths) ? (input.paths as string[]).join('/') : '';

        // ---- the website's own pages and links ----
        case 'open_user_guide':
          return openPage('../guide/');
        case 'open_download_page':
          return openPage('../download/');
        case 'open_privacy_page':
          return openPage('../privacy/');
        case 'open_custom_model_tutorial':
          return openPage('../help/#custom-model');
        case 'open_bug_report':
          return openPage('../help/#support');
        case 'open_model_license': {
          const model = snapshot.catalog.models.find((m) => m.model_id === input.modelId);
          return openLink(input.source ? (model?.source_url ?? '') : (model?.license_url ?? ''));
        }
        case 'open_edit_link': {
          const model = (snapshot.edit.models as (EditModel & Record<string, string>)[]).find((m) => m.model_id === input.modelId);
          return openLink(String(model?.[input.link === 'license' ? 'license_url' : 'source_url'] ?? ''));
        }

        // ---- answered with a note ----
        case 'choose_media_files':
        case 'choose_media_folder':
        case 'scan_media_folder':
        case 'add_media':
        case 'probe_path':
          return desktopOnly('add', command === 'add_media' || command === 'probe_path' || command === 'choose_media_folder' ? null : []);
        case 'remove_media':
        case 'clear_media':
          return desktopOnly('remove');
        case 'download_model':
        case 'remove_model':
        case 'cancel_download':
        case 'import_catalog_model':
        case 'choose_custom_model':
        case 'choose_edit_model_file':
        case 'choose_edit_runtime':
        case 'save_custom_edit_model':
        case 'choose_model_directory':
        case 'set_model_directory':
        case 'reset_model_directory':
          return desktopOnly('models');
        case 'open_result':
        case 'reveal_result':
        case 'open_output_directory':
        case 'choose_output_directory':
          return desktopOnly('reveal');
        case 'use_result_as_input':
          return desktopOnly('useinput');
        case 'start_benchmark':
        case 'choose_benchmark_export':
        case 'export_benchmark':
        case 'install_engine':
        case 'cancel_engine_install':
        case 'use_engine':
        case 'verify_engine':
        case 'remove_engine':
        case 'choose_engine_manifest':
        case 'import_engine':
        case 'retry_engine':
        case 'retry_job_on_cpu':
        case 'download_update':
        case 'install_update':
        case 'cancel_update':
        case 'discard_update':
        case 'recover_update_settings':
        case 'open_update_discover':
        case 'open_store_updates':
        case 'install_integrations':
        case 'uninstall_integrations':
        case 'install_linux_menu':
        case 'uninstall_linux_menu':
        case 'delete_crash_report':
        case 'delete_all_crash_reports':
        case 'choose_external_ffmpeg':
        case 'ffmpeg_install_hint':
        case 'open_ffmpeg_download_page':
        case 'open_terminal_with_install_command':
          return desktopOnly('desktop');
        default:
          // A command nobody listed: logged, and a note only when a click or key press caused it.
          unhandled.push(command);
          (window as unknown as { __showcaseUnhandled: string[] }).__showcaseUnhandled = unhandled;
          return desktopOnly('generic');
      }
    },
    { shouldMockEvents: true },
  );
  (window as unknown as { __showcaseUnhandled: string[] }).__showcaseUnhandled = unhandled;

  void fixLabel;
  void qualityLabel;
  void nearestRun;
  void runById;
  return host;
}
