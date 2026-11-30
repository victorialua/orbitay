// Tradução do site. Idiomas: português (padrão), inglês e espanhol.
// - Textos fixos do HTML usam data-i18n="chave" (e data-i18n-attr para atributos).
// - Textos gerados por JavaScript usam t('chave', {vars}).
// - Dados com versão por idioma usam L({pt, en, es}).
// Trocar de idioma salva a escolha e recarrega a página (mais simples e sem estado quebrado).
import { STRINGS } from './i18n-strings.js';

export const LANGS = [
  { id: 'pt', nome: 'Português', curto: 'PT', locale: 'pt-BR' },
  { id: 'en', nome: 'English', curto: 'EN', locale: 'en-US' },
  { id: 'es', nome: 'Español', curto: 'ES', locale: 'es-ES' },
];
const KEY = 'orbitay:lang';

function detect() {
  try {
    const s = localStorage.getItem(KEY);
    if (LANGS.some((l) => l.id === s)) return s;
  } catch { /* sem storage */ }
  const nav = (navigator.languages || [navigator.language || 'pt']).map((x) => x.toLowerCase());
  for (const n of nav) {
    if (n.startsWith('pt')) return 'pt';
    if (n.startsWith('es')) return 'es';
    if (n.startsWith('en')) return 'en';
  }
  return 'en';
}

export const lang = detect();
export const locale = LANGS.find((l) => l.id === lang).locale;

export function t(key, vars) {
  const e = STRINGS[key];
  let s = e ? (e[lang] ?? e.pt) : key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// Escolhe a versão do idioma atual de um objeto {pt, en, es} (ou devolve o próprio valor).
export const L = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] ?? v.pt) : v);

export function setLang(id) {
  try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
  location.reload();
}

export function applyI18n(root = document) {
  document.documentElement.lang = locale;
  if (lang !== 'pt') {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (STRINGS[k]) el.innerHTML = t(k); // strings próprias do site, confiáveis
    });
  }
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(',').forEach((pair) => {
      const [attr, k] = pair.split(':').map((x) => x.trim());
      if (STRINGS[k]) el.setAttribute(attr, t(k));
    });
  });
  const title = document.querySelector('meta[name="i18n-title"]')?.content;
  if (title && STRINGS[title]) document.title = t(title);
  const desc = document.querySelector('meta[name="description"]');
  const dk = desc?.dataset.i18n;
  if (dk && STRINGS[dk]) desc.content = t(dk);
}

// Seletor de idioma no topo
export function initLangSwitch(el) {
  if (!el) return;
  el.innerHTML = LANGS.map((l) =>
    `<button type="button" data-lang="${l.id}" class="${l.id === lang ? 'ativo' : ''}" title="${l.nome}" aria-pressed="${l.id === lang}">${l.curto}</button>`).join('');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (b && b.dataset.lang !== lang) setLang(b.dataset.lang);
  });
}
