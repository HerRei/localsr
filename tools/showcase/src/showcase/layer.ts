// The page around the real interface: the two controls in the top line, the notes, the state of the
// main button, the fixed edit prompt, the live region, the Fit guard and the drop handler.
//
// Nothing of the app's DOM is rewritten except what is named here: attributes on the start buttons
// (the label "Not recorded" is drawn by CSS), and the edit prompt's value and read-only state.
import type { NoteKind, ShowcaseHost } from './host';
import { captionOf, modelLabelOf, stagesOf, type Run } from './manifest';

const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document): T | null => root.querySelector<T>(selector);
const $$ = <T extends HTMLElement>(selector: string, root: ParentNode = document): T[] => Array.from(root.querySelectorAll<T>(selector));

const NOTES: Record<Exclude<NoteKind, 'unrecorded'>, string> = {
  add: 'The showcase has its two example photos. Your own photos and videos open in the desktop app.',
  remove: 'The two example photos stay in the showcase.',
  models: 'Models are downloaded and managed in the desktop app. Here, the models with a recorded run are listed as installed.',
  reveal: 'In the desktop app this opens the saved file. Here the result is a picture in the page: a WebP copy of the recorded PNG.',
  useinput: 'Running a result again was not recorded. It works in the desktop app.',
  desktop: 'This belongs to the desktop app and does nothing in the showcase.',
  generic: 'This runs in the desktop app.',
};

interface MenuEntry {
  runs: string[];
  title: string;
  /** Show the second run against the first in Split when the sequence ends. */
  split?: [string, string];
}

/** The entries of "Recorded runs", in this order. An entry whose runs are not all in the manifest is not shown. */
const MENU: { runs: string[]; label: (r: Run[], names: Map<string, string>) => [string, string]; split?: [string, string] }[] = [
  { runs: ['L-Q4'], label: ([a], n) => ['Quick, 4×', `${stagesOf(a).upscaler?.label} · ${n.get(a.input)}`] },
  { runs: ['L-B4'], label: ([a], n) => ['Best, 4×', `${stagesOf(a).upscaler?.label} · ${n.get(a.input)}`] },
  {
    runs: ['L-Q4', 'L-M4', 'L-B4'],
    label: (r) => ['Three upscalers, one photo', `${r.map((x) => stagesOf(x).upscaler?.label.replace(/^LocalSR /, '').replace(/ ×4.*$/, '')).join(', ').replace(/, ([^,]*)$/, ' and $1')} at 4×`],
    split: ['L-B4', 'L-Q4'],
  },
  {
    runs: ['C-B4', 'C-B4N'],
    label: (r, n) => ['Noise fix on a noisy photo', `Best, Noise, 4× · ${n.get(r[0].input)}, ISO 6400`],
    split: ['C-B4N', 'C-B4'],
  },
  { runs: ['L-B2'], label: ([a], n) => ['Half the size, 2×', `Best · ${n.get(a.input)}`] },
  { runs: ['E-L'], label: ([a], n) => ['Edit with a prompt', `${stagesOf(a).upscaler?.label} · fixed prompt · ${n.get(a.input)}`] },
];
void (null as unknown as MenuEntry);

export function startLayer(host: ShowcaseHost): void {
  void host.ready.then(() => run(host));
}

function run(host: ShowcaseHost): void {
  const manifest = host.manifest;
  const app = $('#app');
  if (!app) return;
  const live = $('#sc-live');
  const noteEl = $<HTMLDivElement>('#sc-note');
  const runsEl = $<HTMLDivElement>('#sc-runs');
  const aboutEl = $<HTMLDivElement>('#sc-about');
  const runsBtn = $<HTMLButtonElement>('#sc-runs-btn');
  const aboutBtn = $<HTMLButtonElement>('#sc-about-btn');
  const names = new Map(manifest.inputs.map((input) => [input.id, input.name]));
  const hasPopover = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;
  let lastTarget: HTMLElement | null = null;
  let userZoomed = false;

  // ---- popovers ------------------------------------------------------------------------------

  /** Below the trigger, else above; clamped 8 px inside the viewport. No CSS anchor positioning (Firefox lacks it). */
  function place(box: HTMLElement, trigger: HTMLElement | null): void {
    const margin = 8;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    box.style.position = 'fixed';
    box.style.inset = 'auto';
    box.style.margin = '0';
    box.style.maxHeight = `${vh - 2 * margin}px`;
    const width = box.offsetWidth;
    const height = box.offsetHeight;
    const rect = trigger?.getBoundingClientRect() ?? new DOMRect(vw - 24, 90, 0, 0);
    let top = rect.bottom + 6;
    if (top + height > vh - margin && rect.top - 6 - height >= margin) top = rect.top - 6 - height;
    let left = rect.right - width;
    if (rect.left < vw / 2) left = rect.left;
    left = Math.min(Math.max(margin, left), Math.max(margin, vw - width - margin));
    top = Math.min(Math.max(margin, top), Math.max(margin, vh - height - margin));
    box.style.top = `${top}px`;
    box.style.left = `${left}px`;
  }

  const openers = new Map<HTMLElement, HTMLElement | null>();

  function isOpen(box: HTMLElement): boolean {
    return hasPopover ? box.matches(':popover-open') : !box.hidden;
  }

  function open(box: HTMLElement, trigger: HTMLElement | null, focus: HTMLElement | null): void {
    openers.set(box, trigger);
    if (hasPopover) {
      if (!box.matches(':popover-open')) box.showPopover();
    } else {
      for (const other of [noteEl, runsEl, aboutEl]) if (other && other !== box) close(other, false);
      box.hidden = false;
    }
    place(box, trigger);
    trigger?.setAttribute('aria-expanded', 'true');
    (focus ?? box).focus({ preventScroll: true });
    if (!hasPopover) {
      setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
    }
  }

  function outside(event: Event): void {
    for (const box of [noteEl, runsEl, aboutEl]) {
      if (!box || box.hidden) continue;
      if (!box.contains(event.target as Node) && !openers.get(box)?.contains(event.target as Node)) close(box, false);
    }
  }

  function close(box: HTMLElement, returnFocus: boolean): void {
    const trigger = openers.get(box) ?? null;
    if (hasPopover) {
      if (box.matches(':popover-open')) box.hidePopover();
    } else {
      box.hidden = true;
    }
    trigger?.setAttribute('aria-expanded', 'false');
    if (returnFocus && trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
  }

  function trap(box: HTMLElement): void {
    box.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close(box, true);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = $$<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]', box).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === box || box.contains(document.activeElement) === false)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    box.addEventListener('toggle', (event) => {
      if ((event as ToggleEvent).newState === 'closed') openers.get(box)?.setAttribute('aria-expanded', 'false');
    });
    $$<HTMLElement>('[data-close]', box).forEach((button) => button.addEventListener('click', () => close(box, true)));
  }
  // With the Popover API the browser hides the boxes until they open; without it the hidden attribute does.
  for (const box of [noteEl, runsEl, aboutEl]) if (box) trap(box);
  if (hasPopover) for (const box of [noteEl, runsEl, aboutEl]) if (box) box.hidden = false;

  function toggle(box: HTMLElement | null, trigger: HTMLElement | null, focus: string): void {
    if (!box || !trigger) return;
    if (isOpen(box)) {
      close(box, true);
      return;
    }
    open(box, trigger, $(focus, box));
  }

  // ---- Recorded runs ---------------------------------------------------------------------------

  const runList = $('#sc-runs-list');
  const byId = (id: string): Run | undefined => manifest.runs.find((r) => r.id === id);
  if (runsBtn) {
    const count = $('[data-runs-count]', runsBtn);
    if (count) count.textContent = String(manifest.runs.length);
    runsBtn.hidden = false;
    runsBtn.addEventListener('click', () => toggle(runsEl, runsBtn, '#sc-runs-title'));
  }
  if (aboutBtn) {
    aboutBtn.hidden = false;
    aboutBtn.addEventListener('click', () => {
      void fillAbout();
      toggle(aboutEl, aboutBtn, '#sc-about-title');
    });
  }
  if (runList) {
    runList.replaceChildren();
    for (const entry of MENU) {
      const runs = entry.runs.map(byId);
      if (runs.some((r) => !r)) continue;
      const [title, second] = entry.label(runs as Run[], names);
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('data-count', 'showcase-play-menu');
      button.innerHTML = '<span class="sc-entry-title"></span><span class="sc-entry-sub"></span>';
      button.firstElementChild!.textContent = title;
      button.lastElementChild!.textContent = second;
      button.addEventListener('click', () => {
        if (runsEl) close(runsEl, false);
        void playEntry(entry.runs.map((id) => byId(id)!), entry.split);
      });
      li.append(button);
      runList.append(li);
    }
  }

  async function playEntry(runs: Run[], split?: [string, string]): Promise<void> {
    await host.play(runs);
    if (split) pendingSplit = split;
  }
  let pendingSplit: [string, string] | undefined;

  // ---- About -----------------------------------------------------------------------------------

  let aboutDone = false;
  async function fillAbout(): Promise<void> {
    if (aboutDone || !aboutEl) return;
    aboutDone = true;
    const version = $('[data-version]', aboutEl);
    if (version) version.textContent = manifest.app_version.replace(/^v/, '');
    const mac = $('[data-mac]', aboutEl);
    if (mac && manifest.recorded_on) mac.textContent = manifest.recorded_on.split(',').slice(0, 3).join(',').trim();
    try {
      const release = (await (await fetch('../release.json')).json()) as { version?: string };
      const newer = release.version && cmp(release.version, manifest.app_version) > 0;
      const slot = $('[data-release]', aboutEl);
      if (newer && slot) {
        slot.textContent = `The current release is ${release.version!.replace(/^v/, '')}; these runs were recorded with ${manifest.app_version.replace(/^v/, '')}.`;
        slot.hidden = false;
      }
    } catch {
      // The sentence is optional.
    }
  }
  function cmp(a: string, b: string): number {
    const n = (v: string) => (/(\d+)\.(\d+)\.(\d+)/.exec(v) ?? []).slice(1).map(Number);
    const [x, y] = [n(a), n(b)];
    for (let i = 0; i < 3; i += 1) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  }

  // ---- the note ---------------------------------------------------------------------------------

  function showNote(kind: NoteKind, detail?: string): void {
    if (!noteEl) return;
    const text = $('#sc-note-text', noteEl);
    const actions = $('#sc-note-actions', noteEl);
    if (!text || !actions) return;
    const opener = (lastTarget && document.contains(lastTarget) ? lastTarget : null) ?? ($('.status-bar .start') as HTMLElement | null);
    $$('[data-nearest]', actions).forEach((el) => el.remove());
    if (kind === 'unrecorded') {
      const cur = host.current();
      text.textContent = cur.reason || 'This setup was not recorded. It runs in the desktop app.';
      if (cur.nearest) {
        const target = cur.nearest;
        const other = target.input !== cur.setup.input ? ` on ${names.get(target.input)}` : '';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sc-act';
        button.setAttribute('data-nearest', '');
        button.setAttribute('data-count', 'showcase-nearest');
        button.textContent = `Play ${captionOf(target)}${other}`;
        button.addEventListener('click', () => {
          close(noteEl, false);
          void host.play([target]);
        });
        actions.prepend(button);
      }
    } else {
      text.textContent = detail || NOTES[kind];
    }
    open(noteEl, opener, noteEl);
  }
  host.onNote((kind, detail) => showNote(kind, detail));

  // ---- the main button ---------------------------------------------------------------------------

  function syncButtons(): void {
    const buttons = $$<HTMLButtonElement>('.status-bar .start');
    const scoped = buttons.some((b) => b.classList.contains('scope-one'));
    for (const button of buttons) {
      const all = scoped && !button.classList.contains('scope-one');
      let ok: boolean;
      if (all) ok = manifest.inputs.every((input) => Boolean(host.currentFor(input.id).run));
      else ok = Boolean(host.current().run);
      const appBlocked = button.disabled && !button.hasAttribute('data-showcase-off');
      if (!ok && !appBlocked && !host.busy()) {
        button.setAttribute('data-showcase-off', '');
        button.setAttribute('aria-disabled', 'true');
        button.setAttribute('aria-label', 'Not recorded');
        button.setAttribute('data-count', 'showcase-not-recorded');
      } else {
        if (button.hasAttribute('data-showcase-off')) {
          button.removeAttribute('data-showcase-off');
          button.removeAttribute('aria-disabled');
          button.removeAttribute('aria-label');
        }
        if (ok && !appBlocked && !button.classList.contains('danger')) {
          button.setAttribute('data-count', all ? 'showcase-play' : 'showcase-play');
        } else button.removeAttribute('data-count');
      }
    }
    // Run N models counts as a comparison.
    $$<HTMLButtonElement>('.trial-summary button').forEach((b) => b.setAttribute('data-count', 'showcase-compare'));
  }

  let queued = false;
  const schedule = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      syncButtons();
      ensurePrompt();
      guardFit();
      runPendingSplit();
    });
  };
  new MutationObserver(schedule).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class'] });
  host.subscribe(() => {
    schedule();
    announce();
    const open = noteEl && isOpen(noteEl);
    if (open && keyChanged()) close(noteEl!, false);
  });
  let lastKey = JSON.stringify(host.setup());
  function keyChanged(): boolean {
    const key = JSON.stringify([host.setup(), host.busy()]);
    const changed = key !== lastKey;
    lastKey = key;
    return changed;
  }

  // The click guard sits on #app, not on document: the counter (capture, on document) sees the click first.
  app.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement | null;
      lastTarget = target?.closest<HTMLElement>('button, a, input, summary, select') ?? lastTarget;
      const off = target?.closest<HTMLElement>('.start[data-showcase-off]');
      if (off) {
        event.preventDefault();
        event.stopImmediatePropagation();
        lastTarget = off;
        showNote('unrecorded');
        return;
      }
      const trial = target?.closest<HTMLElement>('.trial-summary button');
      if (trial) {
        const picked = $$<HTMLInputElement>('.trial-row input:checked').map((input) => $('.name', input.closest('label') as HTMLElement)?.textContent?.trim() ?? '');
        const problem = host.trialProblem(picked);
        if (problem) {
          event.preventDefault();
          event.stopImmediatePropagation();
          lastTarget = trial;
          showNote('generic', problem);
        }
      }
    },
    true,
  );
  app.addEventListener('keydown', (event) => {
    lastTarget = (event.target as HTMLElement | null) ?? lastTarget;
  });
  document.addEventListener('pointerdown', (event) => {
    const target = event.target as HTMLElement | null;
    if (target && !target.closest('#sc-note, #sc-runs, #sc-about')) lastTarget = target.closest<HTMLElement>('button, a, input, summary, select') ?? lastTarget;
  }, true);

  // ---- the fixed edit prompt ----------------------------------------------------------------------

  const edit = manifest.runs.find((r) => r.match.task === 'edit');
  function ensurePrompt(): void {
    const area = $<HTMLTextAreaElement>('textarea.edit-prompt');
    if (!area || !edit) return;
    const prompt = edit.match.prompt ?? edit.caption.prompt ?? '';
    if (prompt && area.value !== prompt) {
      area.value = prompt;
      area.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (!area.readOnly) area.readOnly = true;
    area.setAttribute('aria-description', 'Fixed prompt in the showcase');
    area.closest('.control-section')?.classList.add('sc-fixed-prompt');
  }

  // ---- announcements -------------------------------------------------------------------------------

  let announced = '';
  function say(text: string): void {
    if (!live || text === announced) return;
    announced = text;
    live.textContent = '';
    requestAnimationFrame(() => (live.textContent = text));
  }
  let wasBusy = false;
  let lastTitle = '';
  let interacted = false;
  document.addEventListener('pointerdown', () => (interacted = true), { capture: true, once: true });
  document.addEventListener('keydown', () => (interacted = true), { capture: true, once: true });
  function announce(): void {
    const busy = host.busy();
    const { title, detail } = host.status();
    if (busy && !wasBusy) say(`Replaying a recorded run: ${host.playingCaption()}`);
    else if (!busy && title !== lastTitle) {
      if (title === 'Recorded result') say(`Recorded result: ${detail}`);
      else if (title === 'Not recorded' && interacted) say(`Not recorded: ${detail}`);
      else if (title === 'Could not load the recording') say('Could not load the recording');
    }
    wasBusy = busy;
    lastTitle = title;
  }

  // ---- Fit on load -----------------------------------------------------------------------------------

  const fitButton = (): HTMLButtonElement | undefined => $$<HTMLButtonElement>('.zoom-hud button').find((b) => b.textContent?.trim() === 'Fit');
  app.addEventListener('wheel', () => (userZoomed = true), { capture: true, passive: true });
  app.addEventListener('pointerdown', (event) => {
    if ((event.target as HTMLElement).closest('.zoom-hud, .preview-stage, .canvas, .viewer')) userZoomed = true;
  }, true);
  let fitTimer: ReturnType<typeof setTimeout> | undefined;
  function guardFit(): void {
    // Runs on the next change; the resize observer below calls it after a quiet 150 ms.
  }
  new ResizeObserver(() => {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(() => {
      if (userZoomed || host.busy()) return;
      const fit = fitButton();
      if (fit && !fit.classList.contains('active')) fit.click();
    }, 150);
  }).observe(app);

  // ---- a sequence that ends in Split ---------------------------------------------------------------------

  function runPendingSplit(): void {
    if (!pendingSplit || host.busy()) return;
    const [showing, against] = pendingSplit;
    pendingSplit = undefined;
    void showSplit(byId(showing), byId(against));
  }

  /** Compare the two results the way a visitor would: Outputs, the two pick boxes, "Compare these 2", then Split. */
  async function showSplit(showing?: Run, against?: Run): Promise<void> {
    if (!showing || !against) return;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const tab = $$<HTMLElement>('[role="tab"]').find((t) => /^Outputs/.test(t.textContent?.trim() ?? ''));
    tab?.click();
    for (let i = 0; i < 20 && !$('.outputs-list'); i += 1) await wait(100);
    const box = (run: Run) => $$<HTMLButtonElement>('.outputs-list .pick-box').find((b) => b.getAttribute('aria-label')?.startsWith(`${modelLabelOf(run)}, `));
    box(against)?.click();
    await wait(120);
    box(showing)?.click();
    await wait(120);
    $$<HTMLButtonElement>('.compare-bar button').find((b) => /^Compare these/.test(b.textContent?.trim() ?? ''))?.click();
    await wait(300);
    $$<HTMLButtonElement>('button').find((b) => b.textContent?.trim() === 'Split' && app!.contains(b))?.click();
  }

  // ---- the app's single-letter keys (M for the original, zoom) must not act while focus is in the header, the strip or a popover

  window.addEventListener(
    'keydown',
    (event) => {
      const target = event.target as Element | null;
      if (!target || target === document.body || target === document.documentElement || app!.contains(target)) return;
      if (event.key.length === 1 && event.key !== ' ' && !event.metaKey && !event.ctrlKey && !event.altKey) event.stopImmediatePropagation();
    },
    true,
  );

  // ---- dropping a file on the page ------------------------------------------------------------------------

  for (const type of ['dragover', 'dragenter'] as const) document.addEventListener(type, (event) => event.preventDefault());
  document.addEventListener('drop', (event) => {
    event.preventDefault();
    lastTarget = (event.target as HTMLElement | null) ?? lastTarget;
    showNote('add');
  });

  // ---- start --------------------------------------------------------------------------------------------------

  schedule();
  lastTitle = host.status().title;
}
