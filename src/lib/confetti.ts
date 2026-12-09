// A short burst of confetti drawn on a full-screen canvas.

const COLOURS = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#b388ff', '#ff9f1c'];

export function confetti(pieces = 140): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  document.body.appendChild(canvas);
  const g = canvas.getContext('2d');
  if (!g) return canvas.remove();
  g.scale(dpr, dpr);

  const w = window.innerWidth;
  const h = window.innerHeight;
  const bits = Array.from({ length: pieces }, () => ({
    x: w / 2 + (Math.random() - 0.5) * w * 0.3,
    y: h * 0.35,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 14 - 4,
    size: 6 + Math.random() * 8,
    spin: Math.random() * Math.PI,
    vspin: (Math.random() - 0.5) * 0.3,
    colour: COLOURS[Math.floor(Math.random() * COLOURS.length)],
  }));

  const startTime = performance.now();
  const frame = (now: number) => {
    const elapsed = now - startTime;
    g.clearRect(0, 0, w, h);
    for (const b of bits) {
      b.vy += 0.35;
      b.vx *= 0.99;
      b.x += b.vx;
      b.y += b.vy;
      b.spin += b.vspin;
      g.save();
      g.globalAlpha = Math.max(0, 1 - elapsed / 3000);
      g.translate(b.x, b.y);
      g.rotate(b.spin);
      g.fillStyle = b.colour;
      g.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
      g.restore();
    }
    if (elapsed < 3000) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
