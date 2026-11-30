// Viagem de escala: um zoom contínuo da Terra até a borda do universo observável.
// Tudo é desenhado em km (coordenadas 2D) num canvas fixo; o scroll da página
// define o "raio da tela" em escala logarítmica (de ~10⁴ km a ~10²⁴ km).
import { STOPS, KM_LY, KM_AU } from './data/universe.js';
import { t, L, locale } from './i18n.js';

const LY = KM_LY, AU = KM_AU;

// ---------- gerador aleatório determinístico ----------
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

// ---------- cenário (posições em km) ----------
const P = (x, y) => ({ x, y });
const SUN = P(0, 0);
const EARTH = P(AU * Math.cos(0.6), AU * Math.sin(0.6));
const MOON = P(EARTH.x + 384400 * Math.cos(2.2), EARTH.y + 384400 * Math.sin(2.2));
const GC = P(-26000 * LY * Math.cos(0.35), -26000 * LY * Math.sin(0.35)); // centro galáctico
const M31 = P(GC.x + 2.5e6 * LY * Math.cos(0.75), GC.y + 2.5e6 * LY * Math.sin(0.75));
const M33 = P(GC.x + 2.73e6 * LY * Math.cos(0.62), GC.y + 2.73e6 * LY * Math.sin(0.62));
const LGC = P((GC.x + M31.x) / 2, (GC.y + M31.y) / 2);
const LMC = P(160000 * LY * Math.cos(-2.0), 160000 * LY * Math.sin(-2.0));
const SMC = P(200000 * LY * Math.cos(-2.25), 200000 * LY * Math.sin(-2.25));
const VIRGO = P(LGC.x + 54e6 * LY * Math.cos(2.3), LGC.y + 54e6 * LY * Math.sin(2.3));
const LANI = P(LGC.x + 160e6 * LY * Math.cos(2.6), LGC.y + 160e6 * LY * Math.sin(2.6));
const ORION = P(1344 * LY * Math.cos(-0.9), 1344 * LY * Math.sin(-0.9));
const VOYAGER = P(167 * AU * Math.cos(1.3), 167 * AU * Math.sin(1.3));
const R_OBS = 46.5e9 * LY;

const PLANETS = [
  { n: { pt: 'Mercúrio', en: 'Mercury', es: 'Mercurio' }, a: 0.387, r: 2440, c: '#a39b94', ang: 2.1 },
  { n: { pt: 'Vênus', en: 'Venus', es: 'Venus' }, a: 0.723, r: 6052, c: '#e3c47f', ang: 4.0 },
  { n: { pt: 'Terra', en: 'Earth', es: 'Tierra' }, a: 1, r: 6371, c: '#4f8fd6', ang: 0.6, earth: true },
  { n: { pt: 'Marte', en: 'Mars', es: 'Marte' }, a: 1.524, r: 3390, c: '#c1440e', ang: 1.2 },
  { n: { pt: 'Júpiter', en: 'Jupiter', es: 'Júpiter' }, a: 5.2, r: 69911, c: '#d8b48a', ang: 2.6 },
  { n: { pt: 'Saturno', en: 'Saturn', es: 'Saturno' }, a: 9.54, r: 58232, c: '#e3cf9c', ang: 0.2 },
  { n: { pt: 'Urano', en: 'Uranus', es: 'Urano' }, a: 19.2, r: 25362, c: '#9fd9e6', ang: 1.1 },
  { n: { pt: 'Netuno', en: 'Neptune', es: 'Neptuno' }, a: 30.1, r: 24622, c: '#3f63d8', ang: 0.1 },
].map((p) => ({ ...p, pos: p.earth ? EARTH : P(p.a * AU * Math.cos(p.ang), p.a * AU * Math.sin(p.ang)) }));

const NEAR_STARS = [
  ['Alfa Centauri', 4.37, 0.4, '#fff1d6'], ['Barnard', 5.96, 2.0, '#ffb38a'], ['Wolf 359', 7.9, 3.1, '#ff9f7a'],
  ['Sirius', 8.6, 4.2, '#cfe0ff'], ['Epsilon Eridani', 10.5, 5.0, '#ffd3a0'], ['Procyon', 11.5, 3.7, '#f4f1ff'],
  ['Tau Ceti', 11.9, 1.4, '#fff0cf'], ['Vega', 25, 5.6, '#d6e4ff'], ['Arcturus', 36.7, 2.6, '#ffc58a'],
].map(([n, d, a, c]) => ({ n, c, pos: P(d * LY * Math.cos(a), d * LY * Math.sin(a)) }));

// Galáxia espiral procedural (pontos relativos ao centro)
function spiral(n, radius, seed, { arms = 4, tilt = 1, rot = 0, bar = 0 } = {}) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    let x, y, col;
    if (r() < 0.16) { // bojo
      x = gauss(r) * radius * (0.08 + bar * 0.06); y = gauss(r) * radius * 0.07;
      col = 0;
    } else {
      const arm = Math.floor(r() * arms);
      const d = Math.pow(r(), 0.75);
      const rr = (0.08 + 0.92 * d) * radius;
      const th = (arm / arms) * Math.PI * 2 + Math.log(rr / radius * 8 + 1) * 2.4 + gauss(r) * 0.28 * (1 - d * 0.4);
      x = rr * Math.cos(th) + gauss(r) * radius * 0.025;
      y = rr * Math.sin(th) + gauss(r) * radius * 0.025;
      col = d;
    }
    y *= tilt;
    const c = Math.cos(rot), s = Math.sin(rot);
    pts.push([x * c - y * s, x * s + y * c, col, 0.3 + r() * 0.7]);
  }
  return pts;
}

function cloud(n, center, radius, seed, fn) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const p = fn ? fn(r) : [gauss(r) * radius, gauss(r) * radius];
    pts.push([center.x + p[0], center.y + p[1], r()]);
  }
  return pts;
}

const MW = spiral(9000, 50000 * LY, 7, { arms: 4, bar: 1 });
const ANDRO = spiral(4000, 110000 * LY, 11, { arms: 2, tilt: 0.32, rot: 0.65 });
const TRI = spiral(900, 30000 * LY, 13, { arms: 2, tilt: 0.7, rot: 1.9 });
const LMC_P = cloud(500, LMC, 9000 * LY, 3);
const SMC_P = cloud(250, SMC, 4500 * LY, 4);
const NEIGH = cloud(3500, SUN, 0, 5, (r) => { const a = r() * 6.283, d = Math.sqrt(r()) * 2500 * LY; return [d * Math.cos(a), d * Math.sin(a) * 0.9]; });
const OORT = cloud(1600, SUN, 0, 6, (r) => { const a = r() * 6.283, d = Math.pow(10, Math.log10(2000) + r() * (Math.log10(100000) - Math.log10(2000))) * AU; return [d * Math.cos(a), d * Math.sin(a)]; });
const DWARFS = cloud(70, LGC, 2.2e6 * LY, 8);
const VIRGO_P = cloud(450, VIRGO, 5e6 * LY, 9);
// Laniakea: grupos espalhados ao longo de "correntes" que convergem para o centro
const LANI_P = cloud(2600, LANI, 0, 10, (r) => {
  const stream = Math.floor(r() * 9), a0 = stream / 9 * 6.283 + r() * 0.3;
  const d = Math.pow(r(), 0.8) * 260e6 * LY;
  const a = a0 + (d / (260e6 * LY)) * 1.2 + gauss(r) * 0.12;
  return [d * Math.cos(a) + gauss(r) * 6e6 * LY, d * Math.sin(a) + gauss(r) * 6e6 * LY];
});
// Teia cósmica: nós aleatórios ligados aos vizinhos, com galáxias ao longo dos filamentos
const WEB = (() => {
  const r = rng(12), nodes = [], pts = [];
  for (let i = 0; i < 220; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * R_OBS * 0.97;
    nodes.push([LGC.x + d * Math.cos(a), LGC.y + d * Math.sin(a)]);
  }
  nodes.forEach((n, i) => {
    const near = nodes.map((m, j) => [j, Math.hypot(m[0] - n[0], m[1] - n[1])]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 3);
    near.forEach(([j, dist]) => {
      if (j < i || dist > R_OBS * 0.35) return;
      const m = nodes[j], k = Math.floor(dist / (R_OBS * 0.012));
      for (let q = 0; q < k; q++) {
        const f = r();
        pts.push([n[0] + (m[0] - n[0]) * f + gauss(r) * R_OBS * 0.006, n[1] + (m[1] - n[1]) * f + gauss(r) * R_OBS * 0.006, r()]);
      }
    });
    for (let q = 0; q < 14; q++) pts.push([n[0] + gauss(r) * R_OBS * 0.01, n[1] + gauss(r) * R_OBS * 0.01, r()]);
  });
  return pts;
})();
const CMB = cloud(2600, LGC, 0, 14, (r) => { const a = r() * 6.283, d = R_OBS * (0.985 + r() * 0.03); return [d * Math.cos(a), d * Math.sin(a)]; });

// Centro da câmera ao longo do zoom (log10 km → ponto)
const CENTERS = [[6.2, EARTH], [8.0, SUN], [16.9, SUN], [17.7, GC], [18.9, GC], [19.75, LGC]];
const smooth = (x) => x * x * (3 - 2 * x);
function centerAt(lg) {
  if (lg <= CENTERS[0][0]) return CENTERS[0][1];
  for (let i = 0; i < CENTERS.length - 1; i++) {
    const [l0, p0] = CENTERS[i], [l1, p1] = CENTERS[i + 1];
    if (lg <= l1) {
      const f = smooth((lg - l0) / (l1 - l0));
      return P(p0.x + (p1.x - p0.x) * f, p0.y + (p1.y - p0.y) * f);
    }
  }
  return CENTERS[CENTERS.length - 1][1];
}

// visibilidade suave entre dois níveis de zoom
const vis = (lg, a, b, fade = 0.5) => Math.max(0, Math.min(1, (lg - a) / fade, (b - lg) / fade));

// ---------- formatação ----------
const compact = new Intl.NumberFormat(locale, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1 });
const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
export function fmtDistance(km) {
  if (km < 1e6) return `${plain.format(Math.round(km))} km`;
  if (km < 0.2 * AU) return `${compact.format(km)} km`;
  if (km < 0.05 * LY) return `${compact.format(km / AU)} ${t('uni.au')}`;
  return `${compact.format(km / LY)} ${t('unit.ly')}`;
}
export function fmtLightTime(km) {
  const s = km / 299792.458;
  const units = [[31557600, 'uni.years'], [86400, 'uni.days'], [3600, 'uni.hours'], [60, 'uni.minutes'], [1, 'uni.seconds']];
  for (const [d, k] of units) if (s >= d || d === 1) return `${compact.format(s / d)} ${t(k)}`;
  return '';
}

// ---------- componente ----------
export function initJourney({ canvas, stopsEl, hud, ruler }) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, lg = STOPS[0].log, dirty = true;

  // cria as seções de texto
  stopsEl.innerHTML = STOPS.map((s, i) => `
    <section class="parada" data-i="${i}" id="parada-${s.id}">
      <div class="parada-card vidro">
        <p class="sobretitulo mono">${String(i + 1).padStart(2, '0')} / ${STOPS.length}</p>
        <h3>${L(s.nome)}</h3>
        <p class="parada-dist mono">${L(s.dist)}</p>
        <p>${L(s.texto)}</p>
      </div>
    </section>`).join('');
  const sections = [...stopsEl.querySelectorAll('.parada')];

  // régua lateral
  const LMIN = STOPS[0].log - 0.3, LMAX = STOPS[STOPS.length - 1].log + 0.2;
  ruler.innerHTML = `<div class="regua-trilho"></div>` + STOPS.map((s, i) =>
    `<button class="regua-ponto" style="top:${((s.log - LMIN) / (LMAX - LMIN)) * 100}%" data-i="${i}" title="${L(s.nome)}"><span>${L(s.nome)}</span></button>`).join('') +
    `<div class="regua-marca" id="regua-marca"></div>`;
  ruler.addEventListener('click', (e) => {
    const b = e.target.closest('.regua-ponto');
    if (b) sections[+b.dataset.i].scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  const marca = ruler.querySelector('#regua-marca');
  const pontos = [...ruler.querySelectorAll('.regua-ponto')];

  function resize() {
    dpr = Math.min(devicePixelRatio, 2);
    W = canvas.width = canvas.clientWidth * dpr;
    H = canvas.height = canvas.clientHeight * dpr;
    dirty = true;
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function updateFromScroll() {
    const mid = innerHeight / 2;
    const centers = sections.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
    let newLg;
    if (mid <= centers[0]) newLg = STOPS[0].log;
    else if (mid >= centers[centers.length - 1]) newLg = STOPS[STOPS.length - 1].log;
    else {
      for (let i = 0; i < centers.length - 1; i++) {
        if (mid >= centers[i] && mid <= centers[i + 1]) {
          const f = (mid - centers[i]) / (centers[i + 1] - centers[i]);
          newLg = STOPS[i].log + (STOPS[i + 1].log - STOPS[i].log) * f;
          break;
        }
      }
    }
    if (newLg !== lg) { lg = newLg; dirty = true; }
    let ativo = 0;
    centers.forEach((c, i) => { if (Math.abs(c - mid) < Math.abs(centers[ativo] - mid)) ativo = i; });
    sections.forEach((s, i) => s.classList.toggle('ativa', i === ativo));
    pontos.forEach((p, i) => p.classList.toggle('ativo', i === ativo));
  }
  addEventListener('scroll', updateFromScroll, { passive: true });
  addEventListener('resize', updateFromScroll);
  updateFromScroll();

  // fundo de estrelas em coordenadas de tela (para a sensação de profundidade)
  const bg = (() => { const r = rng(99); return Array.from({ length: 600 }, () => [r(), r(), r() * 1.2 + 0.2, r()]); })();

  function draw() {
    const scale = Math.pow(10, lg);                 // km no raio da tela
    const retrato = H > W * 1.2;                    // celular em pé: cena sobe, o texto fica embaixo
    const R = retrato ? Math.min(W, H * 0.55) / 2 : Math.min(W, H) / 2;
    const k = R / scale;                            // px por km
    const c = centerAt(lg);
    const CY = retrato ? H * 0.34 : H / 2;
    const sx = (x) => W / 2 + (x - c.x) * k;
    const sy = (y) => CY - (y - c.y) * k;
    const onScreen = (x, y, m = 50) => x > -m && x < W + m && y > -m && y < H + m;

    ctx.clearRect(0, 0, W, H);

    // estrelas de fundo, girando devagar com o zoom
    const rot = lg * 0.35;
    const cr = Math.cos(rot), srr = Math.sin(rot);
    for (const [u, v, s, a] of bg) {
      const x = (u - 0.5) * W * 1.6, y = (v - 0.5) * H * 1.6;
      const px = W / 2 + x * cr - y * srr, py = CY + x * srr + y * cr;
      ctx.fillStyle = `rgba(220,228,255,${0.12 + a * 0.3})`;
      ctx.fillRect(px, py, s * dpr, s * dpr);
    }

    const labels = [];
    const label = (txt, x, y, alpha = 1, cls = 'n') => labels.push([txt, x, y, alpha, cls]);

    const dots = (pts, alpha, color, size = 1, colorFn) => {
      if (alpha <= 0.01) return;
      for (const p of pts) {
        const x = sx(p[0]), y = sy(p[1]);
        if (!onScreen(x, y, 5)) continue;
        ctx.globalAlpha = alpha * (0.35 + (p[2] ?? 0.5) * 0.65);
        ctx.fillStyle = colorFn ? colorFn(p) : color;
        ctx.fillRect(x, y, size * dpr, size * dpr);
      }
      ctx.globalAlpha = 1;
    };
    const glow = (x, y, r, rgb, a = 1) => {
      if (!onScreen(x, y, r)) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${a})`);
      g.addColorStop(0.35, `rgba(${rgb},${a * 0.35})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    };
    const ring = (p, rKm, color, alpha, dash) => {
      const r = rKm * k;
      if (r < 2 || r > Math.max(W, H) * 6 || alpha <= 0.01) return;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = dpr;
      ctx.setLineDash(dash ? [4 * dpr, 4 * dpr] : []);
      ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    };
    const ball = (p, rKm, color, minPx = 1.5) => {
      const x = sx(p.x), y = sy(p.y), r = Math.max(minPx * dpr, rKm * k);
      if (!onScreen(x, y, r)) return { x, y, r };
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.25, color);
      g.addColorStop(1, '#05060c');
      ctx.fillStyle = r < 3 * dpr ? color : g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      return { x, y, r };
    };

    // ---- universo observável ----
    const aObs = vis(lg, 22.6, 99);
    if (aObs > 0) {
      const x = sx(LGC.x), y = sy(LGC.y), r = R_OBS * k;
      const g = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 1.04);
      g.addColorStop(0, 'rgba(255,140,60,0)');
      g.addColorStop(0.75, `rgba(255,150,80,${0.18 * aObs})`);
      g.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r * 1.04, 0, Math.PI * 2); ctx.fill();
      dots(CMB, aObs * 0.9, null, 1.6, (p) => (p[2] > 0.5 ? '#ff9a5a' : '#7fb0ff'));
      label(t('uni.l_cmb'), x, y - r * 1.06, aObs, 'g');
    }
    dots(WEB, vis(lg, 21.4, 99, 0.7), '#b8c8ff', 1.3);
    // ---- Laniakea, Virgem, Grupo Local ----
    dots(LANI_P, vis(lg, 20.3, 23.2, 0.6), '#cfd8ff', 1.3);
    const aVir = vis(lg, 19.7, 22.2);
    dots(VIRGO_P, aVir, '#ffe6c4', 1.4);
    if (aVir > 0.2) label(t('uni.l_virgo'), sx(VIRGO.x), sy(VIRGO.y) - 22 * dpr, aVir);
    const aLan = vis(lg, 20.9, 22.4);
    if (aLan > 0.2) label('Laniakea', sx(LANI.x), sy(LANI.y), aLan);
    const aLG = vis(lg, 18.7, 21.2);
    dots(DWARFS, aLG, '#e8ecff', 1.4);

    // ---- galáxias (pontos ou brilho, dependendo do tamanho na tela) ----
    const galaxy = (pts, center, radiusKm, rgb, alphaRange, name) => {
      const a = vis(lg, alphaRange[0], alphaRange[1]);
      if (a <= 0) return;
      const rpx = radiusKm * k;
      const x = sx(center.x), y = sy(center.y);
      if (rpx < 6 * dpr) {
        glow(x, y, Math.max(4 * dpr, rpx * 3), rgb, a);
      } else {
        for (const p of pts) {
          const px = x + p[0] * k, py = y - p[1] * k;
          if (!onScreen(px, py, 2)) continue;
          ctx.globalAlpha = a * p[3] * 0.85;
          ctx.fillStyle = p[2] < 0.35 ? '#ffe2b0' : p[2] < 0.7 ? '#fff6ea' : '#bcd4ff';
          ctx.fillRect(px, py, (rpx > 400 ? 1.2 : 1) * dpr, (rpx > 400 ? 1.2 : 1) * dpr);
        }
        ctx.globalAlpha = 1;
        if (rpx < 600 * dpr) glow(x, y, rpx * 0.25, '255,226,176', a * 0.5);
      }
      if (name) label(name, x, y - Math.max(rpx, 6 * dpr) - 8 * dpr, a);
    };
    galaxy(ANDRO, M31, 110000 * LY, '220,215,255', [18.6, 21.6], t('uni.l_andromeda'));
    galaxy(TRI, M33, 30000 * LY, '200,215,255', [18.9, 20.8], 'M33');
    dots(LMC_P, vis(lg, 17.5, 20.3), '#dfe6ff', 1.2);
    dots(SMC_P, vis(lg, 17.5, 20.3), '#dfe6ff', 1.2);
    const aMag = vis(lg, 17.8, 19.6);
    if (aMag > 0.2) { label(t('uni.l_lmc'), sx(LMC.x), sy(LMC.y) + 20 * dpr, aMag); label(t('uni.l_smc'), sx(SMC.x), sy(SMC.y) + 20 * dpr, aMag); }
    galaxy(MW, GC, 50000 * LY, '255,236,200', [16.2, 21.6], lg > 18.6 ? t('uni.l_milkyway') : null);

    // ---- vizinhança estelar ----
    const aN = vis(lg, 13.4, 17.4);
    dots(NEIGH, aN, '#f1f3ff', 1.3);
    const aNamed = vis(lg, 13.3, 15.6);
    NEAR_STARS.forEach((s) => {
      if (aNamed <= 0) return;
      const x = sx(s.pos.x), y = sy(s.pos.y);
      glow(x, y, 7 * dpr, '255,240,220', aNamed);
      ctx.fillStyle = s.c; ctx.fillRect(x - dpr, y - dpr, 2.5 * dpr, 2.5 * dpr);
      label(s.n, x, y - 12 * dpr, aNamed * 0.9);
    });
    const aOr = vis(lg, 15.2, 17.6);
    if (aOr > 0) {
      glow(sx(ORION.x), sy(ORION.y), Math.max(22 * dpr, 24 * LY * k), '255,110,170', aOr * 0.9);
      glow(sx(ORION.x), sy(ORION.y), Math.max(8 * dpr, 8 * LY * k), '150,200,255', aOr * 0.7);
      label(t('uni.l_orion'), sx(ORION.x), sy(ORION.y) - 18 * dpr, aOr);
    }
    // ---- Nuvem de Oort e Voyager ----
    dots(OORT, vis(lg, 11.4, 14.6), '#a9c6ff', 1.2);
    const aVoy = vis(lg, 9.9, 12.2);
    if (aVoy > 0) {
      const x = sx(VOYAGER.x), y = sy(VOYAGER.y);
      ctx.globalAlpha = aVoy; ctx.fillStyle = '#ffd68c'; ctx.fillRect(x - 1.5 * dpr, y - 1.5 * dpr, 3 * dpr, 3 * dpr); ctx.globalAlpha = 1;
      label('Voyager 1', x, y - 12 * dpr, aVoy);
    }

    // ---- Sol e planetas ----
    const aSys = vis(lg, 5.2, 13.8);
    if (aSys > 0) {
      PLANETS.forEach((p) => ring(SUN, p.a * AU, '#8fb8ff', 0.22 * aSys * vis(lg, 6.8, 12.6)));
      const sunPx = 696000 * k;
      glow(sx(0), sy(0), Math.max(14 * dpr, sunPx * 4), '255,190,110', aSys);
      ball(SUN, 696000, '#ffcf70', 3);
      if (lg > 7.2 && lg < 13.4) label(t('stars.sun'), sx(0), sy(0) + Math.max(sunPx, 3 * dpr) + 18 * dpr, aSys);
      PLANETS.forEach((p) => {
        if (p.earth && lg < 7.5) return;
        const a = vis(lg, 6.8, p.a > 4 ? 12.2 : 10.6);
        if (a <= 0) return;
        ctx.globalAlpha = a;
        const b = ball(p.pos, p.r, p.c, 2);
        ctx.globalAlpha = 1;
        label(L(p.n), b.x, b.y - b.r - 9 * dpr, a * (p.a > 2 || lg < 9.3 ? 1 : 0));
      });
    }

    // ---- Terra, ISS e Lua ----
    const aE = vis(lg, -100, 7.8, 0.6);
    if (aE > 0) {
      const ex = sx(EARTH.x), ey = sy(EARTH.y), er = 6371 * k;
      glow(ex, ey, er * 1.25, '120,180,255', 0.5 * aE);
      const g = ctx.createRadialGradient(ex - er * 0.4, ey - er * 0.4, er * 0.1, ex, ey, er);
      g.addColorStop(0, '#9fd0ff'); g.addColorStop(0.5, '#2f6db8'); g.addColorStop(1, '#0a1a33');
      ctx.globalAlpha = aE; ctx.fillStyle = er < 3 * dpr ? '#4f8fd6' : g;
      ctx.beginPath(); ctx.arc(ex, ey, Math.max(er, 2 * dpr), 0, Math.PI * 2); ctx.fill();
      // continentes sugeridos
      if (er > 40 * dpr) {
        ctx.fillStyle = 'rgba(90,140,90,0.55)';
        [[-0.3, -0.2, 0.32], [0.25, 0.1, 0.22], [0.05, 0.45, 0.18], [-0.45, 0.3, 0.14]].forEach(([dx, dy, rr]) => {
          ctx.beginPath(); ctx.ellipse(ex + dx * er, ey + dy * er, rr * er, rr * er * 0.7, dx * 3, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.globalAlpha = 1;
      ring(EARTH, 6771, '#ffd68c', 0.8 * vis(lg, 0, 5.2), true);
      if (lg < 5) {
        const ia = 0.9, ix = ex + Math.cos(-0.7) * 6771 * k, iy = ey + Math.sin(-0.7) * 6771 * k;
        ctx.fillStyle = '#fff'; ctx.fillRect(ix - 2 * dpr, iy - 2 * dpr, 4 * dpr, 4 * dpr);
        label('ISS', ix + 14 * dpr, iy - 10 * dpr, ia);
        label(t('uni.l_here'), ex, ey + er + 26 * dpr, vis(lg, 0, 4.9), 'g');
      }
      const aM = vis(lg, 4.5, 7.4);
      ring(EARTH, 384400, '#cfd6e6', 0.3 * aM);
      ctx.globalAlpha = aM; const m = ball(MOON, 1737, '#cfcfcf', 1.5); ctx.globalAlpha = 1;
      if (aM > 0) label(t('uni.l_moon'), m.x, m.y - m.r - 10 * dpr, aM);
      if (lg >= 5 && lg < 7.6) label(t('uni.l_earth'), ex, ey + Math.max(er, 2 * dpr) + 16 * dpr, aE);
    }
    if (lg > 16.5 && lg < 18.6) {
      const a = vis(lg, 16.5, 18.6);
      ctx.fillStyle = '#ffd28a'; ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(sx(0), sy(0), 3 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      label(t('uni.l_sunhere'), sx(0), sy(0) + 18 * dpr, a, 'g');
    }

    // rótulos por cima de tudo
    ctx.textAlign = 'center';
    for (const [txt, x, y, a, cls] of labels) {
      if (a <= 0.05 || !onScreen(x, y, 0)) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.font = `${cls === 'g' ? 'italic 300 ' + 15 * dpr + 'px "Cormorant Garamond", Georgia, serif' : 300 + ' ' + 11 * dpr + 'px "JetBrains Mono", monospace'}`;
      ctx.fillStyle = cls === 'g' ? '#ffd28a' : 'rgba(230,233,242,0.85)';
      ctx.fillText(txt, x, y);
    }
    ctx.globalAlpha = 1;

    // HUD
    const width = 2 * scale * (W / (2 * R));
    hud.querySelector('[data-hud="largura"]').textContent = fmtDistance(width);
    hud.querySelector('[data-hud="luz"]').textContent = fmtLightTime(width);
    marca.style.top = `${((lg - LMIN) / (LMAX - LMIN)) * 100}%`;
  }

  (function frame() {
    requestAnimationFrame(frame);
    if (dirty) { dirty = false; draw(); }
  })();

  return { draw: () => { dirty = true; } };
}
