/* ═══════════════════════════════════════════════════════════
   stages.js — Stage progression, UI updates, track management
   ═══════════════════════════════════════════════════════════ */

const Stages = (function () {
  const $ = (s) => document.querySelector(s);

  /** Restore all stages up to the current one (used on page reload). */
  function restore(currentStage) {
    for (let i = 1; i < currentStage; i++) {
      completeUI(i);
    }
    if (currentStage <= TOTAL_STAGES) {
      unlock(currentStage);
    }
  }

  /** Unlock a stage card — remove lock, set active, update progress track. */
  function unlock(n) {
    const card = $(`#stage-${n}`);
    if (!card) return;

    card.classList.remove('locked');
    card.classList.add('active');
    card.style.animation = 'card-enter 0.5s ease-out both';

    const lock = card.querySelector('.s-lock');
    if (lock) lock.style.display = 'none';

    updateTrack(n);

    // Auto-focus the text input if present
    const input = card.querySelector('.s-input');
    if (input) setTimeout(() => input.focus(), 300);
  }

  /** Mark a stage as completed in the UI. */
  function completeUI(n) {
    const card = $(`#stage-${n}`);
    if (!card) return;

    card.classList.remove('active', 'locked');
    card.classList.add('done');

    const lock = card.querySelector('.s-lock');
    if (lock) lock.style.display = 'none';

    const success = $(`#success-stage-${n}`);
    if (success) success.classList.remove('hidden');

    const row = card.querySelector('.s-row');
    if (row) row.style.display = 'none';

    const desc = card.querySelector('.s-desc');
    if (desc) desc.style.display = 'none';

    const error = $(`#error-stage-${n}`);
    if (error) error.classList.add('hidden');

    // Update progress track node
    const node = $(`#node-${n}`);
    if (node) {
      node.classList.add('done');
      node.classList.remove('now');
    }

    // Light up the connecting line
    if (n >= 1) {
      const line = $(`#line-${n - 1}${n}`);
      if (line) line.classList.add('lit');
    }
  }

  /** Update the progress track dots/lines up to the current stage. */
  function updateTrack(current) {
    for (let i = 0; i < current; i++) {
      const node = $(`#node-${i}`);
      if (node) {
        node.classList.add('done');
        node.classList.remove('now');
      }
      if (i > 0) {
        const line = $(`#line-${i - 1}${i}`);
        if (line) line.classList.add('lit');
      }
    }

    const currentNode = $(`#node-${current}`);
    if (currentNode) currentNode.classList.add('now');
  }

  /**
   * Handle a stage submission.
   * @param {number} n — Stage number
   * @param {function} onVictory — Callback when final stage is correct
   */
  function submit(n, onVictory) {
    const current = parseInt(localStorage.getItem('currentStage')) || 1;
    if (n !== current) return; // Prevent skipping

    let correct = false;

    if (n === 4) {
      // Final accusation — dropdown
      correct = $('#suspect-select').value === STAGES[4].answer;
    } else {
      // Text input stages
      const value = $(`#input-stage-${n}`).value.trim().toUpperCase();
      correct = value === STAGES[n].password;
    }

    if (correct) {
      if (n === 4) {
        // Game won
        const finishTime = Date.now();
        localStorage.setItem('finishTime', finishTime.toString());
        Progress.update(localStorage.getItem('teamCode'), TOTAL_STAGES, true);
        Timer.stop();
        onVictory(finishTime);
      } else {
        // Advance to next stage
        completeUI(n);
        const next = n + 1;
        localStorage.setItem('currentStage', next.toString());
        Progress.update(localStorage.getItem('teamCode'), next, false);

        setTimeout(() => {
          unlock(next);
          $(`#stage-${next}`).scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 500);
      }
    } else {
      // Show error with shake animation
      const error = $(`#error-stage-${n}`);
      error.classList.remove('hidden');
      error.style.animation = 'none';
      error.offsetHeight; // reflow to restart animation
      error.style.animation = '';

      const card = $(`#stage-${n}`);
      card.style.animation = 'shake 0.4s ease-out';
      setTimeout(() => { card.style.animation = ''; }, 500);

      // Auto-hide error after 3 seconds
      setTimeout(() => error.classList.add('hidden'), 3000);
    }
  }

  return { restore, unlock, completeUI, submit };
})();
