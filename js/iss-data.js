// Dados ao vivo da ISS. Não depende do Three.js: os números aparecem
// mesmo se o globo 3D não carregar. O globo se conecta via attachGlobe().
import { ISS_ID } from './config.js';

const API = `https://api.wheretheiss.at/v1/satellites/${ISS_ID}`;
const CREW_URL = 'https://corquaid.github.io/international-space-station-APIs/JSON/people-in-space.json';
const EARTH_KM = 6371;

const $ = (id) => document.getElementById(id);
const fmt = (n, d = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function haversine(a, b) {
  const toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}

export function initISSData() {
  let state = null;
  let track = null;
  let user = null;
  let globe = null;

  async function poll() {
    try {
      const r = await fetch(API);
      if (!r.ok) throw new Error(r.status);
      state = await r.json();
      globe?.setISS(state);
      renderStats();
      $('iss-status').textContent = 'ao vivo';
      $('iss-status').classList.remove('erro');
    } catch {
      $('iss-status').textContent = 'sem conexão com a API, tentando de novo…';
      $('iss-status').classList.add('erro');
    }
  }

  function renderStats() {
    const d = state;
    $('iss-lat').textContent = `${fmt(Math.abs(d.latitude), 2)}° ${d.latitude >= 0 ? 'N' : 'S'}`;
    $('iss-lon').textContent = `${fmt(Math.abs(d.longitude), 2)}° ${d.longitude >= 0 ? 'L' : 'O'}`;
    $('iss-alt').textContent = `${fmt(d.altitude, 1)} km`;
    $('iss-vel').textContent = `${fmt(d.velocity)} km/h`;
    $('iss-luz').textContent = d.visibility === 'daylight' ? 'No sol ☀' : 'Na sombra da Terra ☾';
    renderUser();
  }

  async function where() {
    if (!state) return;
    try {
      const r = await fetch(`https://api.wheretheiss.at/v1/coordinates/${state.latitude},${state.longitude}`);
      const d = await r.json();
      let txt = 'Oceano';
      if (d.country_code && d.country_code !== '??') {
        try { txt = new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(d.country_code.toUpperCase()); } catch { txt = d.country_code; }
      }
      $('iss-sobre').textContent = txt;
    } catch { /* silencioso */ }
  }

  async function loadTrack() {
    const now = Math.floor(Date.now() / 1000);
    const stamps = Array.from({ length: 20 }, (_, i) => now + (i - 10) * 280);
    try {
      const chunks = await Promise.all([stamps.slice(0, 10), stamps.slice(10)].map((c) =>
        fetch(`${API}/positions?timestamps=${c.join(',')}&units=kilometers`).then((r) => r.json())));
      track = { now, pts: chunks.flat().sort((a, b) => a.timestamp - b.timestamp) };
      globe?.setTrack(track);
    } catch { /* a trajetória é opcional */ }
  }

  async function loadCrew() {
    const box = $('iss-crew');
    try {
      const r = await fetch(CREW_URL);
      const d = await r.json();
      const people = d.people || [];
      $('iss-crew-total').textContent = d.number ?? people.length;
      box.innerHTML = '';
      people.forEach((p) => {
        const li = document.createElement('li');
        li.className = 'astronauta';
        const flag = /^[a-z]{2}$/i.test(p.flag_code || '') ? `<img class="bandeira" alt="" src="https://flagcdn.com/w40/${p.flag_code.toLowerCase()}.png" loading="lazy">` : '';
        const foto = /^https:\/\//.test(p.image || '') ? `<img class="foto" alt="" src="${esc(p.image)}" loading="lazy" referrerpolicy="no-referrer">` : '<span class="foto vazia">✦</span>';
        li.innerHTML = `
          ${foto}
          <div>
            <strong>${esc(p.name)}</strong>
            <span>${flag}${esc(p.agency || p.country || '')}</span>
            <small>${esc(p.position || '')}${p.spacecraft ? ' · ' + esc(p.spacecraft) : ''}${p.iss === false ? ' · fora da ISS' : ''}</small>
          </div>`;
        li.querySelector('img.foto')?.addEventListener('error', (e) =>
          e.target.replaceWith(Object.assign(document.createElement('span'), { className: 'foto vazia', textContent: '✦' })));
        box.appendChild(li);
      });
      if (!people.length) box.innerHTML = '<li class="vazio">Lista indisponível agora.</li>';
    } catch {
      box.innerHTML = '<li class="vazio">Não foi possível carregar a tripulação agora.</li>';
    }
  }

  function renderUser() {
    if (!user || !state) return;
    const ground = haversine(user, { lat: state.latitude, lon: state.longitude });
    const ang = ground / EARTH_KM;
    const rI = EARTH_KM + state.altitude;
    const slant = Math.sqrt(EARTH_KM ** 2 + rI ** 2 - 2 * EARTH_KM * rI * Math.cos(ang));
    $('iss-dist').textContent = `${fmt(slant)} km de você`;
    $('iss-dist-sub').textContent = ang < Math.acos(EARTH_KM / rI)
      ? 'Ela está acima do seu horizonte agora! Se estiver escuro aí e ela estiver no sol, olhe pro céu.'
      : `O ponto no chão logo abaixo dela fica a ${fmt(ground)} km de você.`;
  }

  $('iss-locate').addEventListener('click', () => {
    if (!navigator.geolocation) { $('iss-dist').textContent = 'Seu navegador não oferece localização'; return; }
    $('iss-dist').textContent = 'localizando…';
    navigator.geolocation.getCurrentPosition(
      (p) => {
        user = { lat: p.coords.latitude, lon: p.coords.longitude };
        globe?.setUser(user);
        renderUser();
      },
      () => { $('iss-dist').textContent = 'Permissão de localização negada'; },
      { maximumAge: 600000, timeout: 15000 }
    );
  });

  poll(); setInterval(poll, 3000);
  setTimeout(where, 1500); setInterval(where, 30000);
  loadTrack(); setInterval(loadTrack, 5 * 60000);
  loadCrew();

  return {
    attachGlobe(g) {
      globe = g;
      if (state) g.setISS(state);
      if (track) g.setTrack(track);
      if (user) g.setUser(user);
    },
  };
}
