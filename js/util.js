import { locale } from './i18n.js';

export const $ = (id) => document.getElementById(id);

export const fmt = (n, d = 0) =>
  Number(n).toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });

// Escapa texto vindo de APIs antes de colocar em innerHTML.
export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Só aceita links https (evita javascript: etc.).
export const safeUrl = (u) => (/^https:\/\//i.test(u || '') ? esc(u) : '');

// Remove tags HTML de descrições.
export const stripHtml = (s) => {
  const d = new DOMParser().parseFromString(String(s ?? ''), 'text/html');
  return (d.body.textContent || '').replace(/\s+/g, ' ').trim();
};

// fetch JSON com cache no navegador. Se a API falhar e houver cache
// antigo, devolve o cache (melhor mostrar algo do que nada).
export async function cachedJSON(url, { ttlMin = 60, storage = 'session', keyStrip = '' } = {}) {
  const store = storage === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
  const key = 'orbitay:' + (keyStrip ? url.replace(keyStrip, '') : url);
  let cached = null;
  try { cached = JSON.parse(store.getItem(key) || 'null'); } catch { /* sem storage */ }
  if (cached && Date.now() - cached.t < ttlMin * 60000) return cached.d;
  try {
    const r = await fetch(url);
    if (!r.ok) {
      const err = new Error(String(r.status));
      err.status = r.status;
      throw err;
    }
    const d = await r.json();
    try { store.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch { /* cheio */ }
    return d;
  } catch (e) {
    if (cached) return cached.d;
    throw e;
  }
}
