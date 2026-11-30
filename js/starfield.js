// Céu estrelado do topo: estrelas piscando, paralaxe com o mouse e estrelas cadentes.
export function initStarfield(canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, dpr, stars = [];
  let mx = 0, my = 0, tx = 0, ty = 0;
  const shooting = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    dpr = Math.min(devicePixelRatio, 2);
    W = canvas.width = canvas.clientWidth * dpr;
    H = canvas.height = canvas.clientHeight * dpr;
    const n = Math.round((W * H) / (2600 * dpr * dpr));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      z: Math.random() ** 2,            // profundidade (0 = longe)
      r: (Math.random() ** 3 * 1.4 + 0.3) * dpr,
      tw: Math.random() * Math.PI * 2,
      sp: 0.5 + Math.random() * 2,
      hue: Math.random() < 0.12 ? '255,214,170' : Math.random() < 0.2 ? '180,205,255' : '235,240,255',
    }));
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; });

  let t0 = performance.now();
  (function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min((t - t0) / 1000, 0.1) || 0; t0 = t;
    if (canvas.getBoundingClientRect().bottom < 0) return;
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.tw += dt * s.sp;
      const a = reduce ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(s.tw));
      const x = (s.x - mx * s.z * 30 * dpr + W) % W, y = (s.y - my * s.z * 30 * dpr + H) % H;
      ctx.fillStyle = `rgba(${s.hue},${a})`;
      ctx.beginPath(); ctx.arc(x, y, s.r * (0.6 + s.z), 0, Math.PI * 2); ctx.fill();
    }
    if (!reduce && Math.random() < dt * 0.25) {
      shooting.push({ x: Math.random() * W, y: Math.random() * H * 0.5, vx: (300 + Math.random() * 300) * dpr, vy: (120 + Math.random() * 120) * dpr, life: 1 });
    }
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 1.2;
      if (s.life <= 0) { shooting.splice(i, 1); continue; }
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.15, s.y - s.vy * 0.15);
      g.addColorStop(0, `rgba(255,255,255,${s.life})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.4 * dpr;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.15, s.y - s.vy * 0.15); ctx.stroke();
    }
  })(t0);
}
