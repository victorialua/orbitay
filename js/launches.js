// Lançamentos de foguetes via Launch Library 2 (The Space Devs).
// A API pública aceita ~15 consultas por hora sem chave, então tudo fica
// em cache no navegador por 30 minutos.
import { $, esc, safeUrl, fmt, cachedJSON } from './util.js';

const LL = 'https://ll.thespacedevs.com/2.3.0/launches';
const CACHE = { ttlMin: 30, storage: 'local' };

const STATUS = {
  Go: ['Confirmado', 'ok'],
  TBD: ['Data a definir', ''],
  TBC: ['A confirmar', ''],
  Success: ['Sucesso', 'ok'],
  Failure: ['Falhou', 'erro'],
  'Partial Failure': ['Falha parcial', 'erro'],
  Hold: ['Em espera', 'alerta'],
  'In Flight': ['Em voo', 'vivo'],
};
const statusInfo = (s) => STATUS[s?.abbrev] || [s?.name || '—', ''];
const exact = (l) => ['SEC', 'MIN'].includes(l.net_precision?.abbrev);

function when(l, opts = {}) {
  const d = new Date(l.net);
  if (!exact(l)) {
    const p = l.net_precision?.abbrev;
    if (p === 'M' || p === 'Q' || p === 'H1' || p === 'H2' || p === 'Y') return `Previsto para ${d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}`;
    return `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })} (horário aproximado)`;
  }
  return d.toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', ...opts });
}

const image = (l) => l.image?.thumbnail_url || l.image?.image_url || l.rocket?.configuration?.image?.thumbnail_url || '';
const webcast = (l) => (l.vid_urls || l.mission?.vid_urls || []).find((v) => /^https:/.test(v.url))?.url;
const missionName = (l) => l.mission?.name || l.name.split('|').pop().trim();
const rocketName = (l) => l.rocket?.configuration?.full_name || l.rocket?.configuration?.name || l.name.split('|')[0].trim();
const place = (l) => [l.pad?.name, l.pad?.location?.name].filter(Boolean).join(' · ');

// Descrições das missões vêm em inglês; traduzimos só o tipo e a órbita.
const ORBIT = { LEO: 'órbita baixa', SSO: 'órbita heliossíncrona', GTO: 'transferência geoestacionária', GEO: 'geoestacionária', MEO: 'órbita média', 'Sub': 'suborbital', TLI: 'rumo à Lua', PO: 'órbita polar', ISS: 'Estação Espacial' };

export function initLaunches() {
  let filtro = 'spacex';
  const tabs = document.querySelectorAll('[data-lanc]');
  tabs.forEach((t) => t.addEventListener('click', () => {
    filtro = t.dataset.lanc;
    tabs.forEach((x) => x.classList.toggle('ativo', x === t));
    loadUpcoming();
  }));

  let timer = null;

  async function loadUpcoming() {
    const destaque = $('lanc-destaque');
    const lista = $('lanc-lista');
    lista.innerHTML = '<li class="vazio">Carregando lançamentos…</li>';
    const q = filtro === 'spacex' ? '&lsp__name=SpaceX' : '';
    try {
      const d = await cachedJSON(`${LL}/upcoming/?limit=13&hide_recent_previous=true${q}`, CACHE);
      const ls = (d.results || []).filter((l) => new Date(l.net) > Date.now() - 3 * 3600000 || l.status?.abbrev === 'In Flight');
      if (!ls.length) { lista.innerHTML = '<li class="vazio">Nenhum lançamento agendado encontrado.</li>'; destaque.innerHTML = ''; return; }
      renderFeatured(ls[0]);
      lista.innerHTML = '';
      ls.slice(1, 13).forEach((l) => lista.appendChild(launchCard(l)));
    } catch (e) {
      destaque.innerHTML = '';
      lista.innerHTML = `<li class="vazio">${e.status === 429
        ? 'Limite de consultas da Launch Library atingido (15 por hora). Os dados voltam em alguns minutos.'
        : 'Não foi possível carregar os lançamentos agora.'}</li>`;
    }
  }

  function renderFeatured(l) {
    const [st, cls] = statusInfo(l.status);
    const img = image(l);
    const wc = webcast(l);
    const orb = l.mission?.orbit?.abbrev;
    $('lanc-destaque').innerHTML = `
      <div class="destaque-img">${img ? `<img src="${safeUrl(img)}" alt="" loading="lazy">` : ''}</div>
      <div class="destaque-info">
        <p class="sobretitulo mono">Próximo lançamento${filtro === 'spacex' ? ' da SpaceX' : ''}</p>
        <h3>${esc(missionName(l))}</h3>
        <p class="destaque-sub">${esc(rocketName(l))} · ${esc(l.launch_service_provider?.name || '')}</p>
        <div class="contagem" id="lanc-contagem" aria-live="off"></div>
        <dl class="dados">
          <div><dt>Quando (seu horário)</dt><dd>${esc(when(l, { year: 'numeric' }))}</dd></div>
          <div><dt>Status</dt><dd><span class="status ${cls}">${esc(st)}</span></dd></div>
          <div class="largo"><dt>Local</dt><dd>${esc(place(l))}</dd></div>
          ${orb ? `<div class="largo"><dt>Destino</dt><dd>${esc(l.mission.orbit.name)}${ORBIT[orb] ? ` (${ORBIT[orb]})` : ''}</dd></div>` : ''}
        </dl>
        ${l.mission?.description ? `<p class="destaque-desc">${esc(l.mission.description)}</p><p class="nota">Descrição original em inglês.</p>` : ''}
        <div class="destaque-acoes">
          ${wc ? `<a class="btn primario" href="${safeUrl(wc)}" target="_blank" rel="noopener"><span class="ponto-vivo"></span>Assistir transmissão</a>` : ''}
          ${l.pad?.map_url ? `<a class="btn" href="${safeUrl(l.pad.map_url)}" target="_blank" rel="noopener">Ver base no mapa ↗</a>` : ''}
        </div>
      </div>`;
    $('lanc-destaque').querySelector('.destaque-img img')?.addEventListener('error', (e) => e.target.remove());
    clearInterval(timer);
    const el = $('lanc-contagem');
    const alvo = new Date(l.net).getTime();
    const tick = () => {
      if (!exact(l)) { el.innerHTML = '<span class="contagem-aprox">Horário ainda não definido</span>'; return; }
      let s = Math.round((alvo - Date.now()) / 1000);
      const sinal = s < 0 ? 'T+' : 'T−';
      s = Math.abs(s);
      const parts = [[Math.floor(s / 86400), 'dias'], [Math.floor(s / 3600) % 24, 'horas'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'seg']];
      el.innerHTML = `<span class="contagem-sinal mono">${sinal}</span>` + parts.map(([v, u]) => `<div><span class="num">${String(v).padStart(2, '0')}</span><span class="mono">${u}</span></div>`).join('');
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  function launchCard(l, passado = false) {
    const [st, cls] = statusInfo(l.status);
    const li = document.createElement('li');
    li.className = 'lanc';
    const img = image(l);
    li.innerHTML = `
      <div class="lanc-img">${img ? `<img src="${safeUrl(img)}" alt="" loading="lazy">` : ''}<span class="status ${cls}">${esc(st)}</span></div>
      <div class="lanc-corpo">
        <p class="lanc-data mono">${esc(when(l, passado ? { year: 'numeric' } : {}))}</p>
        <h4>${esc(missionName(l))}</h4>
        <p class="lanc-foguete">${esc(rocketName(l))}${filtro !== 'spacex' && !passado ? ` · ${esc(l.launch_service_provider?.abbrev || l.launch_service_provider?.name || '')}` : ''}</p>
        <p class="lanc-local">${esc(l.pad?.location?.name || '')}</p>
      </div>`;
    li.querySelector('img')?.addEventListener('error', (e) => e.target.remove());
    return li;
  }

  async function loadPrevious() {
    const lista = $('lanc-recentes');
    try {
      const d = await cachedJSON(`${LL}/previous/?limit=6&lsp__name=SpaceX`, CACHE);
      lista.innerHTML = '';
      (d.results || []).forEach((l) => lista.appendChild(launchCard(l, true)));
      const ano = new Date().getFullYear();
      const ult = d.results?.[0];
      const n = ult?.agency_launch_attempt_count_year;
      if (n && new Date(ult.net).getFullYear() === ano) $('spacex-ano').textContent = `${fmt(n)} lançamentos da SpaceX em ${ano} até agora`;
    } catch {
      lista.innerHTML = '<li class="vazio">Não foi possível carregar os lançamentos recentes agora.</li>';
    }
  }

  loadUpcoming();
  loadPrevious();
}
