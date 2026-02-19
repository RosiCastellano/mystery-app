/* ═══════════════════════════════════════════════════════════
   timer.js — Count-up timer with localStorage persistence
   ═══════════════════════════════════════════════════════════ */

const Timer = (function () {
  let interval = null;

  /**
   * Start the count-up timer from a given epoch timestamp.
   * Updates the #timer-display element every 250ms.
   */
  function start(startTime) {
    if (interval) clearInterval(interval);

    const display = document.querySelector('#timer-display');

    function tick() {
      display.textContent = format(Date.now() - startTime);
    }

    tick();
    interval = setInterval(tick, 250);
  }

  /** Stop the timer. */
  function stop() {
    if (interval) {
      clearInterval(interval);
      interval = null;
    }
  }

  /**
   * Format milliseconds as MM:SS.
   * @param {number} ms
   * @returns {string}
   */
  function format(ms) {
    const totalSec = Math.floor(ms / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    return `${min}:${sec}`;
  }

  return { start, stop, format };
})();
