import { NASA_API_KEY } from './config.js';

const $ = (id) => document.getElementById(id);
const fmt = (n, d = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const iso = (d) => d.toISOString().slice(0, 10);
const LD_KM = 384400; // distância Terra–Lua

// Cache curto no navegador: a DEMO_KEY tem limite baixo por IP.
async function cachedJSON(url, ttlMin = 60) {
  const key = 'orbitay:' + url.replace(NASA_API_KEY, '');
  try {
    const c = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (c && Date.now() - c.t < ttlMin * 60000) return c.d;
  } catch { /* storage indisponível */ }
  const r = await fetch(url);
  if (!r.ok) {
    const err = new Error(String(r.status));
    err.status = r.status;
    throw err;
  }
  const d = await r.json();
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch { /* ignore */ }
  return d;
}

function apiError(e) {
  if (e.status === 429) return 'Limite de consultas da chave de demonstração da NASA atingido. Tente mais tarde (ou coloque sua própria chave em js/config.js).';
  return 'Não foi possível falar com a API da NASA agora.';
}

// ---------------- APOD ----------------
export function initAPOD() {
  const input = $('apod-date');
  const todayET = new Date(Date.now() - 5 * 3600000); // APOD usa horário de Nova York
  input.max = iso(todayET);
  input.min = '1995-06-16';
  input.value = iso(todayET);

  async function load(dateStr, retry = true) {
    const box = $('apod-media');
    box.innerHTML = '<div class="carregando">Buscando a foto do dia…</div>';
    $('apod-title').textContent = '';
    $('apod-text').textContent = '';
    $('apod-credit').textContent = '';
    try {
      const d = await cachedJSON(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}&date=${dateStr}&thumbs=true`, 360);
      $('apod-title').textContent = d.title;
      $('apod-text').textContent = d.explanation;
      $('apod-credit').textContent = [
        new Date(d.date + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }),
        d.copyright ? `© ${d.copyright.trim()}` : 'Imagem de domínio público (NASA)',
      ].join(' · ');
      if (d.media_type === 'image') {
        box.innerHTML = `<a href="${d.hdurl || d.url}" target="_blank" rel="noopener"><img src="${d.url}" alt="${d.title.replace(/"/g, '&quot;')}"></a>`;
      } else if (d.media_type === 'video' && /youtube|vimeo/.test(d.url)) {
        box.innerHTML = `<iframe src="${d.url}" title="${d.title.replace(/"/g, '&quot;')}" allowfullscreen loading="lazy"></iframe>`;
      } else {
        box.innerHTML = d.thumbnail_url
          ? `<a href="${d.url}" target="_blank" rel="noopener"><img src="${d.thumbnail_url}" alt=""></a>`
          : `<a class="link-midia" href="${d.url}" target="_blank" rel="noopener">Abrir mídia do dia ↗</a>`;
      }
    } catch (e) {
      // A foto de "hoje" às vezes ainda não saiu: tenta o dia anterior.
      if (retry && e.status === 404) {
        const prev = new Date(dateStr + 'T12:00:00'); prev.setDate(prev.getDate() - 1);
        input.value = iso(prev);
        return load(iso(prev), false);
      }
      box.innerHTML = `<div class="carregando erro">${apiError(e)}</div>`;
    }
  }

  const shift = (days) => {
    const d = new Date(input.value + 'T12:00:00');
    d.setDate(d.getDate() + days);
    const s = iso(d);
    if (s < input.min || s > input.max) return;
    input.value = s;
    load(s);
  };
  input.addEventListener('change', () => load(input.value));
  $('apod-prev').addEventListener('click', () => shift(-1));
  $('apod-next').addEventListener('click', () => shift(1));
  $('apod-random').addEventListener('click', () => {
    const a = new Date('1995-06-16').getTime(), b = Date.now() - 86400000;
    const s = iso(new Date(a + Math.random() * (b - a)));
    input.value = s;
    load(s);
  });

  load(input.value);
}

// ---------------- Asteroides (NeoWs) ----------------
export function initNEO() {
  const start = new Date();
  const end = new Date(Date.now() + 6 * 86400000);
  const list = $('neo-list');
  const chart = $('neo-chart');

  cachedJSON(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${iso(start)}&end_date=${iso(end)}&api_key=${NASA_API_KEY}`, 180)
    .then((d) => {
      const all = Object.values(d.near_earth_objects).flat().map((o) => {
        const ca = o.close_approach_data[0];
        const dm = o.estimated_diameter.meters;
        return {
          nome: o.name.replace(/[()]/g, '').trim(),
          url: o.nasa_jpl_url,
          perigo: o.is_potentially_hazardous_asteroid,
          diam: (dm.estimated_diameter_min + dm.estimated_diameter_max) / 2,
          dmin: dm.estimated_diameter_min, dmax: dm.estimated_diameter_max,
          km: +ca.miss_distance.kilometers,
          ld: +ca.miss_distance.lunar,
          vel: +ca.relative_velocity.kilometers_per_hour,
          quando: new Date(ca.epoch_date_close_approach),
        };
      }).sort((a, b) => a.km - b.km);

      $('neo-total').textContent = all.length;
      $('neo-perigo').textContent = all.filter((a) => a.perigo).length;
      const maior = all.reduce((m, a) => (a.diam > m.diam ? a : m), all[0]);
      $('neo-maior').textContent = maior ? `${fmt(maior.diam)} m` : '–';
      $('neo-perto').textContent = all[0] ? `${fmt(all[0].ld, 1)}× a distância da Lua` : '–';

      drawChart(chart, all);

      list.innerHTML = '';
      all.slice(0, 12).forEach((a) => {
        const li = document.createElement('li');
        li.className = 'neo' + (a.perigo ? ' perigo' : '');
        li.innerHTML = `
          <div class="neo-topo">
            <a href="${a.url}" target="_blank" rel="noopener">${a.nome}</a>
            ${a.perigo ? '<span class="tag">potencialmente perigoso</span>' : ''}
          </div>
          <dl>
            <div><dt>Passa em</dt><dd>${a.quando.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}, ${a.quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</dd></div>
            <div><dt>Distância</dt><dd>${fmt(a.km / 1e6, 2)} mi km <small>(${fmt(a.ld, 1)} LD)</small></dd></div>
            <div><dt>Tamanho</dt><dd>${fmt(a.dmin)}–${fmt(a.dmax)} m</dd></div>
            <div><dt>Velocidade</dt><dd>${fmt(a.vel)} km/h</dd></div>
          </dl>
          <p class="comparacao">${compareSize(a.diam)}</p>`;
        list.appendChild(li);
      });
    })
    .catch((e) => {
      list.innerHTML = `<li class="vazio">${apiError(e)}</li>`;
    });
}

function compareSize(m) {
  if (m < 10) return 'Do tamanho de um ônibus.';
  if (m < 40) return 'Do tamanho de um prédio de 10 andares.';
  if (m < 120) return 'Do tamanho de um campo de futebol.';
  if (m < 330) return 'Maior que a Torre Eiffel deitada.';
  if (m < 900) return 'Do tamanho de um bairro pequeno.';
  return 'Com mais de 1 km: grande o suficiente para efeitos globais, se colidisse.';
}

// Escala logarítmica: Terra à esquerda, Lua em 1 LD.
function drawChart(svg, items) {
  const W = 1000, H = 220, L = 70, Rr = 970;
  const min = Math.log10(0.1), max = Math.log10(200);
  const x = (ld) => L + ((Math.log10(Math.max(0.1, Math.min(200, ld))) - min) / (max - min)) * (Rr - L);
  const ticks = [0.1, 1, 10, 100];
  let s = `<line x1="${L}" x2="${Rr}" y1="${H / 2}" y2="${H / 2}" class="eixo"/>`;
  ticks.forEach((t) => {
    s += `<line x1="${x(t)}" x2="${x(t)}" y1="${H / 2 - 6}" y2="${H / 2 + 6}" class="eixo"/>`;
    s += `<text x="${x(t)}" y="${H - 12}" class="tick">${t === 1 ? '1 LD (Lua)' : `${String(t).replace('.', ',')} LD`}</text>`;
  });
  s += `<circle cx="${L - 34}" cy="${H / 2}" r="22" class="terra"/><text x="${L - 34}" y="${H / 2 + 44}" class="tick">Terra</text>`;
  s += `<circle cx="${x(1)}" cy="${H / 2}" r="7" class="lua"/>`;
  items.forEach((a, i) => {
    const r = Math.max(2.5, Math.min(14, Math.sqrt(a.diam) / 2.2));
    const y = H / 2 + ((i % 2 ? 1 : -1) * (18 + ((i * 37) % 55)));
    s += `<g class="ast${a.perigo ? ' perigo' : ''}"><line x1="${x(a.ld)}" x2="${x(a.ld)}" y1="${H / 2}" y2="${y}" class="haste"/>
      <circle cx="${x(a.ld)}" cy="${y}" r="${r}"><title>${a.nome} · ${fmt(a.ld, 1)} LD · ~${fmt(a.diam)} m</title></circle></g>`;
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s;
}
