// What the showcase page does on top of its recorded run.
//
// The page replays one recorded upscale through a scripted stand-in for the desktop host (built into
// assets/tour-*.js). That stand-in answers every command with the same recording, whatever the
// settings. This file sits in front of it, as a classic script that runs before the app, and keeps the page
// honest: it lets only the recorded run play, and says so in plain words for everything else.
//
// To add a recorded run, add an entry to RECORDED (and its files to media/). To add a note, add an entry
// to NOTES and call show() for it.
(function () {
  'use strict';

  // What was recorded. A run plays only when the current settings match one entry.
  var RECORDED = [
    {
      task: 'upscale',
      model: 'realplksr_nomoswebphoto_x4',
      scale: 4,
      content: 'photo',
      fixes: 0,
      summary: 'Best, Photo, 4×, no fixes, made by RealPLKSR ×4 NomosWebPhoto',
    },
  ];

  var NOTES = {
    settings:
      'Only one run was recorded for this page: ' + RECORDED[0].summary + '. Set it up like that to play it. Other settings run in the desktop app.',
    edit: 'Prompt editing runs in the desktop app. No edit was recorded for this page.',
    compare: 'Comparing models side by side runs in the desktop app. No comparison was recorded for this page.',
  };

  var settings = null;
  var transient = '';
  var noteEl = null;

  function matches(s, input) {
    // `input` is the start_jobs payload when there is one, else the saved settings.
    var task = input ? input.task : s.task;
    var model = input ? input.model_id : s.selected_model_id;
    var scale = input ? input.output_scale : s.output_scale;
    var content = input ? input.ui && input.ui.content : s.content;
    var fixes = (input ? input.fix_stages : s.fix_stages) || [];
    return RECORDED.some(function (r) {
      return r.task === task && r.model === model && r.scale === scale && r.content === content && r.fixes === fixes.length;
    });
  }

  function key(s) {
    s = s || {};
    return [s.task, s.selected_model_id, s.output_scale, s.content, (s.fix_stages || []).length].join('|');
  }

  // 'edit', 'settings' (an upscale that was not recorded) or '' (nothing to say).
  function lockKind() {
    if (!settings) return '';
    if (settings.task === 'edit') return 'edit';
    return matches(settings) ? '' : 'settings';
  }

  function ensureNote() {
    if (noteEl) return noteEl;
    var host = document.querySelector('.pp-demo-main');
    if (!host) return null;
    noteEl = document.createElement('div');
    noteEl.className = 'showcase-note';
    noteEl.setAttribute('role', 'status');
    noteEl.hidden = true;
    noteEl.innerHTML =
      '<p></p><div class="showcase-note-actions"><a href="../download/">Get LocalSR</a><button type="button">Close</button></div>';
    noteEl.querySelector('button').addEventListener('click', function () {
      transient = '';
      dismissed = lockKind();
      render();
    });
    host.appendChild(noteEl);
    return noteEl;
  }

  // The first screen carries no note of its own: the button says "Not recorded" and a click explains.
  var dismissed = 'settings';

  function show(kind) {
    transient = kind;
    dismissed = '';
    render();
  }

  function render() {
    var kind = lockKind();
    document.body.setAttribute('data-showcase', kind);
    // Edit has its own line in the panel, so only an upscale that was not recorded gets the note.
    var shown = transient || (kind === 'settings' ? kind : '');
    if (shown && shown !== dismissed) {
      var el = ensureNote();
      if (el) {
        el.querySelector('p').textContent = NOTES[shown];
        el.hidden = false;
      }
    } else if (noteEl) {
      noteEl.hidden = true;
    }
    patchApp(kind);
  }

  // Elements the app owns are only hidden or disabled, never rewritten: the app keeps updating them.
  function patchApp(kind) {
    var start = document.querySelector('.status-bar .start');
    if (start) {
      if (kind === 'settings') {
        // Not really disabled: a click still reaches wrapped() below, which explains why nothing runs.
        start.setAttribute('aria-disabled', 'true');
        start.setAttribute('data-showcase-off', '');
      } else if (start.hasAttribute('data-showcase-off')) {
        start.removeAttribute('aria-disabled');
        start.removeAttribute('data-showcase-off');
      }
    }
    var warning = document.querySelector('.inline-warning:not([data-showcase])');
    if (warning && /editing runtime/i.test(warning.textContent)) {
      warning.style.display = 'none';
      warning.setAttribute('data-showcase', 'hidden');
      var own = document.createElement('p');
      own.className = 'model-note';
      own.setAttribute('data-showcase', 'inline');
      own.textContent = NOTES.edit;
      warning.parentNode.insertBefore(own, warning);
    }
  }

  function watch() {
    var app = document.getElementById('app');
    if (!app) return;
    var busy = false;
    new MutationObserver(function () {
      if (busy) return;
      busy = true;
      requestAnimationFrame(function () {
        busy = false;
        patchApp(lockKind());
      });
    }).observe(app, { childList: true, subtree: true });
    render();
  }

  // Stand in front of the scripted host: the app's calls go through here first.
  var inner;
  var internals = (window.__TAURI_INTERNALS__ = window.__TAURI_INTERNALS__ || {});
  Object.defineProperty(internals, 'invoke', {
    configurable: true,
    enumerable: true,
    get: function () {
      return wrapped;
    },
    set: function (fn) {
      inner = fn;
    },
  });

  function wrapped(cmd, args, options) {
    args = args || {};
    switch (cmd) {
      case 'save_settings':
        var before = key(settings);
        var started = settings && settings.selected_model_id; // at startup the app first fills in its defaults
        settings = Object.assign({}, settings, args.settings);
        if (started && key(settings) !== before) {
          // The visitor changed something that matters: say again whether it was recorded.
          transient = '';
          dismissed = '';
        }
        render();
        break;
      case 'set_preference':
        settings = Object.assign({}, settings);
        settings[args.name] = args.value;
        render();
        break;
      case 'start_jobs':
        if (!matches(settings || {}, args.input)) {
          show(args.input && args.input.task === 'edit' ? 'edit' : 'settings');
          return Promise.resolve(null);
        }
        break;
      case 'download_model':
        show('settings');
        return Promise.resolve(null);
      case 'start_model_trials':
        show('compare');
        return Promise.resolve([]);
      default:
        break;
    }
    var result = inner.call(this, cmd, args, options);
    if (cmd === 'get_snapshot' || cmd === 'bootstrap') {
      return Promise.resolve(result).then(function (snapshot) {
        if (snapshot && snapshot.settings) {
          settings = Object.assign({}, snapshot.settings);
          if (document.readyState !== 'loading') render();
        }
        return snapshot;
      });
    }
    return result;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
})();
