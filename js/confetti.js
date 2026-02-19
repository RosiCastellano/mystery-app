/* ═══════════════════════════════════════════════════════════
   confetti.js — Canvas-based confetti particle animation
   ═══════════════════════════════════════════════════════════ */

const Confetti = (function () {
  const COLORS = ['#d4a843', '#f0d78a', '#7a5a0a', '#48bb78', '#f2efe8', '#9e3030', '#fff'];
  const PARTICLE_COUNT = 110;
  const MAX_FRAMES = 300;

  function launch() {
    const canvas = document.querySelector('#confetti-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Create particles
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x:  Math.random() * canvas.width,
      y:  Math.random() * -canvas.height,
      w:  Math.random() * 8 + 3,
      h:  Math.random() * 5 + 2,
      c:  COLORS[Math.floor(Math.random() * COLORS.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 3 + 1.5,
      r:  Math.random() * 360,
      rs: (Math.random() - 0.5) * 8,
      o:  1   // opacity
    }));

    let frame = 0;

    function draw() {
      if (frame > MAX_FRAMES) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        // Physics
        p.x  += p.vx;
        p.y  += p.vy;
        p.vy += 0.035;   // gravity
        p.r  += p.rs;

        // Fade out near end
        if (frame > MAX_FRAMES - 60) {
          p.o = Math.max(0, (MAX_FRAMES - frame) / 60);
        }

        // Draw
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.r * Math.PI) / 180);
        ctx.globalAlpha = p.o;
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      frame++;
      requestAnimationFrame(draw);
    }

    draw();
  }

  return { launch };
})();
