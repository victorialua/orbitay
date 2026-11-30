// Texturas procedurais em canvas: o site não depende de imagens externas
// (com exceção da Terra, que tem foto e um fallback procedural).

function makeNoise(seed = 1) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const size = 256;
  const grid = Array.from({ length: size * size }, rand);
  const smooth = (t) => t * t * (3 - 2 * t);
  const at = (x, y) => grid[((y & 255) * size) + (x & 255)];
  const value = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = smooth(x - xi), yf = smooth(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
  const fbm = (x, y, oct = 5) => {
    let v = 0, amp = 0.5, f = 1;
    for (let i = 0; i < oct; i++) { v += amp * value(x * f, y * f); f *= 2; amp *= 0.5; }
    return v;
  };
  return { rand, fbm };
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function mixPalette(cols, t) {
  t = Math.max(0, Math.min(0.9999, t));
  const p = t * (cols.length - 1);
  const i = Math.floor(p), f = p - i;
  const a = cols[i], b = cols[Math.min(i + 1, cols.length - 1)];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

export function planetCanvas(spec, seed = 7) {
  const W = 512, H = 256;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(W, H);
  const { fbm, rand } = makeNoise(seed);
  const cols = spec.cores.map(hex);

  for (let y = 0; y < H; y++) {
    const lat = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      // Ruído que dá a volta sem costura (usa cilindro).
      const ang = u * Math.PI * 2;
      const nx = Math.cos(ang) * 1.6 + 10, nz = Math.sin(ang) * 1.6 + 10;
      let t;
      if (spec.tipo === 'gasoso') {
        const turb = fbm(nx * 2 + lat * 3, nz * 2 + lat * 40, 4);
        const bands = spec.suave ? 0.25 : 1;
        t = 0.5 + 0.5 * Math.sin(lat * 38 * bands + turb * 4 + Math.sin(lat * 11) * 2);
        t = t * 0.75 + fbm(nx * 4, lat * 60 + nz, 3) * 0.25;
      } else if (spec.tipo === 'nuvens') {
        t = fbm(nx * 1.5 + lat * 6, nz * 1.5 + lat * 6, 6);
        t = (t - 0.2) * 1.6;
      } else if (spec.tipo === 'terra') {
        const n = fbm(nx * 1.2 + lat * 3, nz * 1.2 + lat * 3, 6);
        t = n > 0.52 ? 0.6 + (n - 0.52) : 0.1 + n * 0.3;
      } else {
        t = fbm(nx * 2 + lat * 4, nz * 2 + lat * 4, 6);
        t = (t - 0.25) * 1.8;
      }
      let [r, g, b] = mixPalette(cols, t);
      if (spec.polos && (lat < 0.06 || lat > 0.94)) {
        const k = lat < 0.5 ? 1 - lat / 0.06 : (lat - 0.94) / 0.06;
        r += (240 - r) * k; g += (235 - g) * k; b += (230 - b) * k;
      }
      const i = (y * W + x) * 4;
      img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  if (spec.tipo === 'rochoso') {
    // crateras
    for (let k = 0; k < 140; k++) {
      const x = rand() * W, y = H * (0.1 + rand() * 0.8), r = 1 + rand() ** 3 * 11;
      const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,0.18)');
      g.addColorStop(0.8, 'rgba(0,0,0,0.05)');
      g.addColorStop(1, 'rgba(255,255,255,0.08)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, r, r, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (spec.mancha) {
    ctx.save();
    ctx.translate(W * 0.62, H * 0.64);
    ctx.scale(1, 0.55);
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 17);
    g.addColorStop(0, 'rgba(170,70,40,0.95)');
    g.addColorStop(0.6, 'rgba(190,95,60,0.8)');
    g.addColorStop(1, 'rgba(190,120,80,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  return cv;
}

// Textura dos anéis de Saturno: a RingGeometry usa UV plano,
// então anéis concêntricos desenhados no centro do canvas funcionam direto.
export function ringCanvas(inner, outer) {
  const S = 1024;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d');
  const { rand } = makeNoise(3);
  const c = S / 2;
  for (let r = Math.floor((inner / outer) * c); r < c; r++) {
    const f = (r / c - inner / outer) / (1 - inner / outer); // 0..1
    let a = 0.35 + rand() * 0.35;
    if (f > 0.58 && f < 0.63) a = 0.04; // Divisão de Cassini
    if (f < 0.08) a *= f / 0.08;
    if (f > 0.92) a *= (1 - f) / 0.08;
    const tone = 190 + rand() * 50;
    ctx.strokeStyle = `rgba(${tone},${tone * 0.9},${tone * 0.72},${a})`;
    ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.stroke();
  }
  return cv;
}

// Brilho radial (sprite) usado no Sol, ISS e destaques.
export function glowCanvas(color = '255,190,110', size = 256) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(${color},1)`);
  g.addColorStop(0.2, `rgba(${color},0.55)`);
  g.addColorStop(0.5, `rgba(${color},0.12)`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return cv;
}

export function sunCanvas() {
  return planetCanvas({ tipo: 'nuvens', cores: ['#ff7a1a', '#ffb347', '#ffe08a', '#fff4d0'] }, 11);
}
