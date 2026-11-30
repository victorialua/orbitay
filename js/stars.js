import { STARS, starColor } from './data/stars.js';
import { t, L, locale } from './i18n.js';

const $ = (id) => document.getElementById(id);
const fmt = (n, d = 0) => n.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });

// Comparação de tamanho: o Sol à esquerda e a estrela escolhida à direita,
// sempre na mesma escala. Nas supergigantes, o Sol vira um pontinho.
export function initStars() {
  const canvas = $('stars-canvas');
  const ctx = canvas.getContext('2d');
  const picker = $('stars-picker');
  let current = STARS.find((s) => s.id === 'betelgeuse');
  let anim = { shown: 1, target: 1 };

  STARS.forEach((s) => {
    const b = document.createElement('button');
    b.className = 'estrela-btn';
    b.innerHTML = `<i style="background:${starColor(s.temp)}"></i>${L(s.nome)}`;
    b.addEventListener('click', () => pick(s));
    s.btn = b;
    picker.appendChild(b);
  });

  function pick(s) {
    current = s;
    STARS.forEach((x) => x.btn.classList.toggle('ativo', x === s));
    $('star-nome').textContent = L(s.nome);
    $('star-tipo').textContent = L(s.tipo);
    $('star-texto').textContent = L(s.texto);
    $('star-raio').textContent = t('stars.x_sun', { n: fmt(s.raio, s.raio < 10 ? 2 : 0) });
    $('star-temp').textContent = `${fmt(s.temp)} K`;
    $('star-dist').textContent = L(s.dist);
    const vol = s.raio ** 3;
    $('star-cabe').textContent = vol >= 1e6 ? t('stars.msuns', { n: fmt(vol / 1e6) }) : vol >= 2 ? t('stars.suns', { n: fmt(vol) }) : vol < 0.5 ? t('stars.fit', { n: fmt(1 / vol) }) : t('stars.one');
    anim.target = Math.max(1, s.raio);
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    canvas.width = r.width * Math.min(devicePixelRatio, 2);
    canvas.height = r.height * Math.min(devicePixelRatio, 2);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function drawStar(x, y, r, temp) {
    const col = starColor(temp);
    const glow = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.6 + 8);
    glow.addColorStop(0, col.replace('rgb', 'rgba').replace(')', ',0.35)'));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, r * 1.6 + 8, 0, Math.PI * 2); ctx.fill();
    const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    body.addColorStop(0, '#fff');
    body.addColorStop(0.35, col);
    body.addColorStop(1, col.replace('rgb', 'rgba').replace(')', ',0.75)'));
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(x, y, Math.max(r, 0.8), 0, Math.PI * 2); ctx.fill();
  }

  function frame() {
    requestAnimationFrame(frame);
    // anima em escala logarítmica, pra a transição ficar suave
    const ls = Math.log(anim.shown), lt = Math.log(anim.target);
    if (Math.abs(ls - lt) < 0.001) anim.shown = anim.target;
    else anim.shown = Math.exp(ls + (lt - ls) * 0.08);

    const W = canvas.width, H = canvas.height, dpr = W / canvas.getBoundingClientRect().width || 1;
    ctx.clearRect(0, 0, W, H);
    // escala: a maior das duas ocupa ~42% da altura como raio
    const unit = Math.min(H * 0.42, W * 0.3) / anim.shown; // px por raio solar
    const sunR = unit;
    const starR = current.raio * unit;
    const cy = H / 2;
    // as duas lado a lado, centralizadas
    const gap = 48 * dpr;
    const total = 2 * sunR + 2 * starR + gap;
    let sunX, starX;
    if (total <= W - 48 * dpr) {
      sunX = (W - total) / 2 + sunR;
      starX = sunX + sunR + gap + starR;
    } else {
      sunX = Math.max(sunR + 24 * dpr, W * 0.12);
      starX = Math.max(W - starR - 24 * dpr, sunX + sunR + gap + starR);
    }

    if (current.id !== 'sol') drawStar(sunX, cy, sunR, 5772);
    drawStar(current.id === 'sol' ? W / 2 : starX, cy, current.id === 'sol' ? sunR : starR, current.temp);

    ctx.fillStyle = 'rgba(220,228,255,0.75)';
    ctx.font = `${12 * dpr}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    if (current.id !== 'sol') {
      ctx.fillText(t('stars.sun'), sunX, cy + Math.max(sunR, 2) + 22 * dpr);
      if (sunR < 3) {
        ctx.strokeStyle = 'rgba(220,228,255,0.35)';
        ctx.beginPath(); ctx.arc(sunX, cy, 10 * dpr, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
  pick(current);
  frame();
}
