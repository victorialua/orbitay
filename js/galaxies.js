// Catálogo de galáxias com fotos reais da NASA Image and Video Library.
import { GALAXIES, GALAXY_TYPES } from './data/universe.js';
import { $, esc, cachedJSON } from './util.js';
import { t, L } from './i18n.js';

async function photo(q) {
  const d = await cachedJSON(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image&page_size=6`, { ttlMin: 1440, storage: 'local' });
  const items = d.collection?.items || [];
  for (const it of items) {
    const l = (it.links || []).find((x) => x.render === 'image');
    if (l?.href) return { thumb: l.href.replace(/^http:/, 'https:'), id: it.data?.[0]?.nasa_id, title: it.data?.[0]?.title };
  }
  return null;
}

export function initGalaxies() {
  const grid = $('gx-grid');
  const filters = $('gx-filtros');
  const tipos = ['todas', ...new Set(GALAXIES.map((g) => g.tipo))];

  filters.innerHTML = tipos.map((tp, i) =>
    `<button class="chip${i === 0 ? ' ativo' : ''}" data-tipo="${tp}">${tp === 'todas' ? t('uni.gx_all') : L(GALAXY_TYPES[tp])}</button>`).join('');
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tipo]');
    if (!b) return;
    filters.querySelectorAll('.chip').forEach((c) => c.classList.toggle('ativo', c === b));
    grid.querySelectorAll('.gx').forEach((c) => (c.hidden = b.dataset.tipo !== 'todas' && c.dataset.tipo !== b.dataset.tipo));
  });

  grid.innerHTML = '';
  GALAXIES.forEach((g) => {
    const el = document.createElement('button');
    el.className = 'gx';
    el.dataset.tipo = g.tipo;
    el.innerHTML = `
      <div class="gx-img"><span class="gx-spinner"></span></div>
      <div class="gx-corpo">
        <p class="mono sobretitulo">${esc(L(GALAXY_TYPES[g.tipo]))}</p>
        <h4>${esc(L(g.nome))}</h4>
        <p class="gx-dist mono">${esc(L(g.dist))}</p>
      </div>`;
    el.addEventListener('click', () => open(g));
    grid.appendChild(el);
    photo(g.q).then((p) => {
      const box = el.querySelector('.gx-img');
      if (!p) { box.innerHTML = ''; return; }
      g.foto = p;
      box.innerHTML = `<img src="${esc(p.thumb)}" alt="${esc(L(g.nome))}" loading="lazy">`;
      box.querySelector('img').addEventListener('error', () => (box.innerHTML = ''));
    }).catch(() => { el.querySelector('.gx-img').innerHTML = ''; });
  });

  const dlg = $('gx-dialog');
  function open(g) {
    $('gxd-tipo').textContent = L(GALAXY_TYPES[g.tipo]);
    $('gxd-nome').textContent = L(g.nome);
    $('gxd-texto').textContent = L(g.texto);
    $('gxd-dados').innerHTML = [
      ['uni.gx_dist', g.dist], ['uni.gx_size', g.diam], ['uni.gx_stars', g.estrelas],
    ].map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${esc(L(v))}</dd></div>`).join('');
    const img = $('gxd-img');
    img.classList.remove('ok');
    img.removeAttribute('src');
    if (g.foto) {
      img.src = g.foto.thumb;
      img.alt = L(g.nome);
      const big = `https://images-assets.nasa.gov/image/${encodeURIComponent(g.foto.id)}/${encodeURIComponent(g.foto.id)}~large.jpg`;
      const pre = new Image();
      pre.onload = () => { if ($('gxd-nome').textContent === L(g.nome)) img.src = big; };
      pre.src = big;
      img.onload = () => img.classList.add('ok');
      $('gxd-credito').textContent = g.foto.title ? `${t('uni.gx_photo')}: ${g.foto.title}` : '';
    } else {
      $('gxd-credito').textContent = '';
    }
    $('gxd-link').href = `https://images.nasa.gov/search?q=${encodeURIComponent(g.q)}&media=image`;
    if (!dlg.open) dlg.showModal();
  }
  $('gxd-fechar').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

// Contagem de exoplanetas confirmados (NASA Exoplanet Archive). Se falhar, mantém o valor do HTML.
export async function loadExoplanetCount(el, fmt) {
  try {
    const q = encodeURIComponent('select count(*) as n from pscomppars');
    const d = await cachedJSON(`https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=${q}&format=json`, { ttlMin: 1440, storage: 'local' });
    const n = d?.[0]?.n;
    if (n > 1000) el.textContent = fmt(n);
  } catch { /* mantém o valor padrão */ }
}
