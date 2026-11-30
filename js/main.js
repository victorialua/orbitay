import { applyI18n, initLangSwitch, t, L, locale } from './i18n.js';
import { initStarfield } from './starfield.js';
import { initStars } from './stars.js';
import { initNEO } from './nasa.js';
import { initGallery } from './gallery.js';
import { initLaunches } from './launches.js';
import { initISSData } from './iss-data.js';

const $ = (id) => document.getElementById(id);

applyI18n();
initLangSwitch($('lang-switch'));

// Partes sem 3D carregam primeiro: funcionam mesmo se o Three.js falhar.
initStarfield($('hero-sky'));
initStars();
initLaunches();
initGallery();
initNEO();
const issData = initISSData();

// Navegação: destaca a seção visível
const links = [...document.querySelectorAll('.nav a')];
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => io.observe(s));

// Revelação suave ao rolar
const rv = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visivel')), { threshold: 0.12 });
document.querySelectorAll('.revelar').forEach((el) => rv.observe(el));

// Relógio UTC no topo
setInterval(() => {
  $('utc').textContent = new Date().toISOString().slice(11, 19) + ' UTC';
}, 1000);

// ---------- 3D ----------
function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

async function load3D() {
  if (!webglOK()) {
    document.querySelectorAll('.cena').forEach((c) => (c.innerHTML = `<p class="sem-3d">${t('common.no3d')}</p>`));
    return;
  }
  try {
    const [{ initSolarSystem }, { initISSGlobe }, { SUN, PLANETS }] = await Promise.all([import('./solar-system.js'), import('./iss-globe.js'), import('./data/planets.js')]);
    initSolar(initSolarSystem, [SUN, ...PLANETS]);
    issData.attachGlobe(initISSGlobe($('iss-scene')));
  } catch (e) {
    console.error(e);
    document.querySelectorAll('.cena').forEach((c) => (c.innerHTML = `<p class="sem-3d">${t('common.fail3d')}</p>`));
  }
}

function initSolar(initSolarSystem, bodies) {
  document.querySelectorAll('.planeta-chip').forEach((c) => {
    const b = bodies.find((x) => x.id === c.dataset.id);
    if (b) c.textContent = L(b.nome);
  });
  const panel = $('planet-panel');
  const dateEl = $('sim-date');
  const sys = initSolarSystem({
    container: $('solar-scene'),
    labelsEl: $('solar-labels'),
    onDate: (d) => (dateEl.textContent = d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })),
    onSelect: (p) => {
      document.querySelectorAll('.planeta-chip').forEach((c) => c.classList.toggle('ativo', p && c.dataset.id === p.id));
      if (!p) { panel.classList.remove('aberto'); return; }
      $('pp-tipo').textContent = L(p.tipo);
      $('pp-nome').textContent = L(p.nome);
      $('pp-desc').textContent = L(p.descricao);
      $('pp-dados').innerHTML = p.dados.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${L(v)}</dd></div>`).join('');
      $('pp-curio').textContent = L(p.curiosidade);
      panel.style.setProperty('--cor', p.cor);
      panel.classList.add('aberto');
    },
  });

  $('pp-fechar').addEventListener('click', () => sys.overview());
  document.querySelectorAll('.planeta-chip').forEach((c) => c.addEventListener('click', () => sys.select(c.dataset.id)));
  document.querySelectorAll('[data-speed]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-speed]').forEach((x) => x.classList.toggle('ativo', x === b));
    sys.setSpeed(+b.dataset.speed);
  }));
  $('sim-hoje').addEventListener('click', () => sys.today());
  $('sim-visao').addEventListener('click', () => sys.overview());
}

load3D();
