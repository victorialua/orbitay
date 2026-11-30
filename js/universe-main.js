import { applyI18n, initLangSwitch } from './i18n.js';
import { initStarfield } from './starfield.js';
import { initJourney } from './journey.js';
import { initGalaxies, loadExoplanetCount } from './galaxies.js';
import { $, fmt } from './util.js';

applyI18n();
initLangSwitch($('lang-switch'));
initStarfield($('hero-sky'));

initJourney({
  canvas: $('viagem-canvas'),
  stopsEl: $('viagem-paradas'),
  hud: $('viagem-hud'),
  ruler: $('viagem-regua'),
});
initGalaxies();
loadExoplanetCount($('num-exo'), (n) => fmt(n));

// Revelação suave ao rolar
const rv = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visivel')), { threshold: 0.12 });
document.querySelectorAll('.revelar').forEach((el) => rv.observe(el));

setInterval(() => { $('utc').textContent = new Date().toISOString().slice(11, 19) + ' UTC'; }, 1000);
