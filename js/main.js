import { initStarfield } from './starfield.js';
import { initStars } from './stars.js';
import { initNEO } from './nasa.js';
import { initGallery } from './gallery.js';
import { initLaunches } from './launches.js';
import { initISSData } from './iss-data.js';

const $ = (id) => document.getElementById(id);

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
    document.querySelectorAll('.cena').forEach((c) => (c.innerHTML = '<p class="sem-3d">Seu navegador não suporta gráficos 3D (WebGL).</p>'));
    return;
  }
  try {
    const [{ initSolarSystem }, { initISSGlobe }] = await Promise.all([import('./solar-system.js'), import('./iss-globe.js')]);
    initSolar(initSolarSystem);
    issData.attachGlobe(initISSGlobe($('iss-scene')));
  } catch (e) {
    console.error(e);
    document.querySelectorAll('.cena').forEach((c) => (c.innerHTML = '<p class="sem-3d">Não foi possível carregar o 3D. Verifique sua conexão e recarregue.</p>'));
  }
}

function initSolar(initSolarSystem) {
  const panel = $('planet-panel');
  const dateEl = $('sim-date');
  const sys = initSolarSystem({
    container: $('solar-scene'),
    labelsEl: $('solar-labels'),
    onDate: (d) => (dateEl.textContent = d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })),
    onSelect: (p) => {
      document.querySelectorAll('.planeta-chip').forEach((c) => c.classList.toggle('ativo', p && c.dataset.id === p.id));
      if (!p) { panel.classList.remove('aberto'); return; }
      $('pp-tipo').textContent = p.tipo;
      $('pp-nome').textContent = p.nome;
      $('pp-desc').textContent = p.descricao;
      $('pp-dados').innerHTML = p.dados.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
      $('pp-curio').textContent = p.curiosidade;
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
