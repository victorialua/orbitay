import { NASA_API_KEY } from './config.js';
import { $, fmt, esc, safeUrl, cachedJSON } from './util.js';

const iso = (d) => d.toISOString().slice(0, 10);
const LD_KM = 384400; // distância Terra–Lua

function apiError(e) {
  if (e.status === 429) return 'Limite de consultas da chave de demonstração da NASA atingido. Tente mais tarde (ou coloque sua própria chave em js/config.js).';
  return 'Não foi possível falar com a API da NASA agora.';
}

// ---------------- Asteroides (NeoWs) ----------------
export function initNEO() {
  const start = new Date();
  const end = new Date(Date.now() + 6 * 86400000);
  const list = $('neo-list');
  const chart = $('neo-chart');

  cachedJSON(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${iso(start)}&end_date=${iso(end)}&api_key=${NASA_API_KEY}`, { ttlMin: 180, keyStrip: NASA_API_KEY })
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
            <a href="${safeUrl(a.url)}" target="_blank" rel="noopener">${esc(a.nome)}</a>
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
      <circle cx="${x(a.ld)}" cy="${y}" r="${r}"><title>${esc(a.nome)} · ${fmt(a.ld, 1)} LD · ~${fmt(a.diam)} m</title></circle></g>`;
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s;
}
