// Galeria com a NASA Image and Video Library (images.nasa.gov).
// Não precisa de chave e é a mesma base que alimenta o site oficial de imagens da NASA.
import { $, esc, stripHtml, cachedJSON } from './util.js';

const API = 'https://images-api.nasa.gov/search';
const PAGE = 24;

export const TOPICS = [
  { id: 'nebulosas', nome: 'Nebulosas', q: 'nebula' },
  { id: 'galaxias', nome: 'Galáxias', q: 'spiral galaxy' },
  { id: 'webb', nome: 'James Webb', q: 'webb telescope image' },
  { id: 'hubble', nome: 'Hubble', q: 'hubble space telescope image' },
  { id: 'marte', nome: 'Marte', q: 'mars surface rover' },
  { id: 'jupiter', nome: 'Júpiter', q: 'jupiter juno' },
  { id: 'saturno', nome: 'Saturno', q: 'saturn cassini' },
  { id: 'terra', nome: 'Terra vista do espaço', q: 'earth from space' },
  { id: 'artemis', nome: 'Artemis', q: 'artemis' },
  { id: 'astronautas', nome: 'Caminhada espacial', q: 'spacewalk' },
  { id: 'aurora', nome: 'Auroras', q: 'aurora from space station' },
];

export function initGallery() {
  const grid = $('gal-grid');
  const more = $('gal-more');
  const chips = $('gal-topics');
  const form = $('gal-form');
  const input = $('gal-q');
  const info = $('gal-info');
  let query = TOPICS[0].q;
  let page = 1;
  let total = 0;
  let items = [];
  let loading = false;

  TOPICS.forEach((t, i) => {
    const b = document.createElement('button');
    b.className = 'chip' + (i === 0 ? ' ativo' : '');
    b.textContent = t.nome;
    b.dataset.q = t.q;
    b.addEventListener('click', () => {
      chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('ativo', c === b));
      input.value = '';
      search(t.q);
    });
    chips.appendChild(b);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    chips.querySelectorAll('.chip').forEach((c) => c.classList.remove('ativo'));
    search(q);
  });
  more.addEventListener('click', () => load(page + 1));

  function search(q) {
    query = q;
    items = [];
    grid.innerHTML = '';
    load(1);
  }

  async function load(p) {
    if (loading) return;
    loading = true;
    more.disabled = true;
    more.textContent = 'Carregando…';
    if (p === 1) grid.innerHTML = skeleton(8);
    try {
      const url = `${API}?q=${encodeURIComponent(query)}&media_type=image&page_size=${PAGE}&page=${p}`;
      const d = await cachedJSON(url, { ttlMin: 720 });
      total = d.collection?.metadata?.total_hits ?? 0;
      const novos = (d.collection?.items || [])
        .map((it) => {
          const data = it.data?.[0] || {};
          const thumb = (it.links || []).find((l) => l.render === 'image') || it.links?.[0];
          if (!thumb?.href || !data.nasa_id) return null;
          return {
            id: data.nasa_id,
            titulo: data.title || 'Sem título',
            desc: stripHtml(data.description || data.description_508 || ''),
            data: data.date_created ? new Date(data.date_created) : null,
            centro: data.center,
            credito: data.secondary_creator || data.photographer || '',
            thumb: thumb.href.replace(/^http:/, 'https:'),
            w: thumb.width, h: thumb.height,
          };
        })
        .filter(Boolean);
      if (p === 1) grid.innerHTML = '';
      page = p;
      const start = items.length;
      items.push(...novos);
      novos.forEach((it, i) => grid.appendChild(card(it, start + i)));
      info.textContent = total
        ? `${total.toLocaleString('pt-BR')} imagens encontradas para "${query}"`
        : `Nenhuma imagem para "${query}". Tente buscar em inglês (ex.: "moon", "comet").`;
      const temMais = items.length < total && novos.length === PAGE && page < 100;
      more.hidden = !temMais;
    } catch {
      if (p === 1) grid.innerHTML = '<p class="vazio">Não foi possível falar com a biblioteca de imagens da NASA agora. Tente de novo em instantes.</p>';
    } finally {
      loading = false;
      more.disabled = false;
      more.textContent = 'Carregar mais';
    }
  }

  function card(it, idx) {
    const b = document.createElement('button');
    b.className = 'gal-item';
    b.setAttribute('aria-label', it.titulo);
    if (it.w && it.h) b.style.aspectRatio = `${it.w} / ${it.h}`;
    b.innerHTML = `<img src="${esc(it.thumb)}" alt="" loading="lazy"><span class="gal-legenda">${esc(it.titulo)}</span>`;
    const img = b.querySelector('img');
    img.addEventListener('load', () => b.classList.add('ok'));
    img.addEventListener('error', () => b.remove());
    b.addEventListener('click', () => openLightbox(idx));
    return b;
  }

  // ---------- lightbox ----------
  const lb = $('lightbox');
  let atual = 0;
  function openLightbox(i) {
    atual = i;
    const it = items[i];
    if (!it) return;
    const img = $('lb-img');
    img.classList.remove('ok');
    img.src = it.thumb;                                   // mostra a versão média na hora
    const grande = `https://images-assets.nasa.gov/image/${encodeURIComponent(it.id)}/${encodeURIComponent(it.id)}~large.jpg`;
    const pre = new Image();
    pre.onload = () => { if (items[atual] === it) img.src = grande; };
    pre.src = grande;                                     // troca pela grande quando carregar
    img.onload = () => img.classList.add('ok');
    img.alt = it.titulo;
    $('lb-titulo').textContent = it.titulo;
    $('lb-meta').textContent = [
      it.data ? it.data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : '',
      it.centro ? `NASA ${it.centro}` : '',
      it.credito,
    ].filter(Boolean).join(' · ');
    $('lb-desc').textContent = it.desc.length > 1400 ? it.desc.slice(0, 1400) + '…' : it.desc;
    $('lb-link').href = `https://images.nasa.gov/details/${encodeURIComponent(it.id)}`;
    if (!lb.open) lb.showModal();
  }
  $('lb-fechar').addEventListener('click', () => lb.close());
  $('lb-prev').addEventListener('click', () => openLightbox((atual - 1 + items.length) % items.length));
  $('lb-next').addEventListener('click', () => openLightbox((atual + 1) % items.length));
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') $('lb-prev').click();
    if (e.key === 'ArrowRight') $('lb-next').click();
  });

  load(1);
}

const skeleton = (n) => Array.from({ length: n }, (_, i) => `<div class="gal-item esqueleto" style="aspect-ratio:${[4 / 3, 1, 3 / 4, 16 / 9][i % 4]}"></div>`).join('');
