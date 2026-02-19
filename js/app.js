/* ═══════════════════════════════════════════════════════════
   app.js — Main application controller
   Initialization, screen routing, event binding
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  // ── Initialization ────────────────────────────────────
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    // Check for existing session in localStorage
    const savedCode   = localStorage.getItem('teamCode');
    const savedStart  = localStorage.getItem('startTime');
    const savedStage  = parseInt(localStorage.getItem('currentStage')) || 1;
    const savedFinish = localStorage.getItem('finishTime');

    if (savedCode && savedStart && TEAMS[savedCode]) {
      if (savedFinish) {
        // Already finished — show victory
        Progress.update(savedCode, TOTAL_STAGES, true);
        showVictory(savedCode, +savedStart, +savedFinish);
      } else {
        // Resume game in progress
        Progress.update(savedCode, savedStage, false);
        showGame(savedCode, +savedStart, savedStage);
      }
    } else {
      // Fresh start
      showScreen('login');
    }

    bindEvents();
  }

  // ── Event Binding ─────────────────────────────────────
  function bindEvents() {
    // Login
    $('#btn-login').addEventListener('click', handleLogin);
    $('#team-code').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleLogin();
    });

    // Stage submit buttons
    $$('.s-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stage = parseInt(btn.dataset.stage);
        Stages.submit(stage, handleVictory);
      });
    });

    // Enter key on stage text inputs
    $$('.s-input').forEach((input) => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          input.closest('.s-inner').querySelector('.s-btn').click();
        }
      });
    });

    // Team progress toggle
    const tpToggle = $('#tp-toggle');
    if (tpToggle) tpToggle.addEventListener('click', Progress.toggle);
  }

  // ── Screen Management ─────────────────────────────────
  function showScreen(name) {
    $$('.screen').forEach((s) => s.classList.remove('active'));
    $(`#screen-${name}`).classList.add('active');
  }

  // ── Login Handler ─────────────────────────────────────
  function handleLogin() {
    const input = $('#team-code');
    const code  = input.value.trim().toUpperCase();
    const error = $('#login-error');

    if (!TEAMS[code]) {
      // Invalid code — show error with shake
      error.classList.remove('hidden');
      error.style.animation = 'none';
      error.offsetHeight; // reflow
      error.style.animation = '';
      input.style.borderColor = 'var(--blood)';
      setTimeout(() => { input.style.borderColor = ''; }, 1200);
      return;
    }

    // Valid code — save session and start game
    error.classList.add('hidden');
    const startTime = Date.now();

    localStorage.setItem('teamCode', code);
    localStorage.setItem('startTime', startTime.toString());
    localStorage.setItem('currentStage', '1');
    localStorage.removeItem('finishTime');

    Progress.update(code, 1, false);
    showGame(code, startTime, 1);
  }

  // ── Game Screen ───────────────────────────────────────
  function showGame(teamCode, startTime, currentStage) {
    showScreen('game');
    $('#team-name-display').textContent = TEAMS[teamCode];
    Timer.start(startTime);
    Stages.restore(currentStage);
    Progress.startPolling();
  }

  // ── Victory Handler ───────────────────────────────────
  function handleVictory(finishTime) {
    const teamCode  = localStorage.getItem('teamCode');
    const startTime = parseInt(localStorage.getItem('startTime'));
    showVictory(teamCode, startTime, finishTime);
  }

  function showVictory(teamCode, startTime, finishTime) {
    Timer.stop();
    Progress.stopPolling();
    Progress.update(teamCode, TOTAL_STAGES, true);
    showScreen('victory');

    const elapsed = finishTime - startTime;
    $('#victory-time').textContent = Timer.format(elapsed);
    $('#victory-team-name').textContent = TEAMS[teamCode] || '';

    // Launch confetti after a brief delay
    setTimeout(() => Confetti.launch(), 200);
  }
})();
