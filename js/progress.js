/* ═══════════════════════════════════════════════════════════
   progress.js — Team progress visibility across sessions
   Stores each team's progress in a shared localStorage registry
   so all teams can see each other's stage on the game screen.
   ═══════════════════════════════════════════════════════════ */

const Progress = (function () {
  const STORAGE_KEY = 'allTeamProgress';
  let pollInterval = null;

  /** Read the shared progress registry from localStorage. */
  function readAll() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  /** Write a team's progress into the shared registry. */
  function update(teamCode, stage, finished) {
    const all = readAll();
    all[teamCode] = {
      stage: stage,
      finished: !!finished,
      updatedAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    render();
  }

  /** Render the progress panel with all teams' statuses. */
  function render() {
    const panel = document.querySelector('#team-progress-list');
    if (!panel) return;

    const all = readAll();
    const myCode = localStorage.getItem('teamCode');

    // Build sorted list: own team first, then by stage desc, then alphabetical
    const entries = Object.keys(TEAMS).map(function (code) {
      const data = all[code];
      return {
        code: code,
        name: TEAMS[code],
        stage: data ? data.stage : 0,
        finished: data ? data.finished : false,
        active: !!data
      };
    });

    entries.sort(function (a, b) {
      // Own team first
      if (a.code === myCode) return -1;
      if (b.code === myCode) return 1;
      // Active teams before inactive
      if (a.active !== b.active) return a.active ? -1 : 1;
      // Higher stage first
      if (a.stage !== b.stage) return b.stage - a.stage;
      // Alphabetical
      return a.name.localeCompare(b.name);
    });

    let html = '';
    for (let i = 0; i < entries.length; i++) {
      var t = entries[i];
      var isMe = t.code === myCode;
      var rowClass = 'tp-row';
      if (isMe) rowClass += ' tp-row--me';
      if (!t.active) rowClass += ' tp-row--inactive';

      html += '<div class="' + rowClass + '">';
      html += '<div class="tp-name">' + t.name + (isMe ? ' <span class="tp-you">(You)</span>' : '') + '</div>';
      html += '<div class="tp-dots">';

      for (var s = 1; s <= TOTAL_STAGES; s++) {
        var dotClass = 'tp-dot';
        if (t.finished || s < t.stage) {
          dotClass += ' tp-dot--done';
        } else if (s === t.stage && t.active && !t.finished) {
          dotClass += ' tp-dot--current';
        }
        html += '<span class="' + dotClass + '"></span>';
      }

      html += '</div>';

      if (t.finished) {
        html += '<span class="tp-status tp-status--done">Solved</span>';
      } else if (t.active) {
        html += '<span class="tp-status tp-status--active">Stage ' + t.stage + '</span>';
      } else {
        html += '<span class="tp-status tp-status--waiting">Waiting</span>';
      }

      html += '</div>';
    }

    panel.innerHTML = html;
  }

  /** Start polling for updates from other tabs/sessions. */
  function startPolling() {
    if (pollInterval) clearInterval(pollInterval);
    render();
    pollInterval = setInterval(render, 2000);

    // Also listen for storage events from other tabs
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY) render();
    });
  }

  /** Stop polling. */
  function stopPolling() {
    if (pollInterval) {
      clearInterval(pollInterval);
      pollInterval = null;
    }
  }

  /** Toggle the progress panel open/closed. */
  function toggle() {
    var panel = document.querySelector('#team-progress-panel');
    if (panel) panel.classList.toggle('tp-collapsed');
  }

  return { update, render, startPolling, stopPolling, toggle, readAll };
})();
