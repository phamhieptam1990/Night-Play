// Cài đặt (localStorage "kp-set") + ngôn ngữ giao diện. Mọi thay đổi phát sự kiện window "kp:settings".
// Khác Vũ Trụ: từ điển nạp từ nhiều tệp (engine + thế giới) rồi gộp; khoá lưu cấu hình theo thế giới (initState({ key, dicts })).
let KEY = 'kp-set';
let SOURCES = { vi: [], en: [] };
const dicts = {};
const subs = [];
export const LANGS = [{ id: 'vi', name: 'Tiếng Việt' }, { id: 'en', name: 'English' }];
export const S = { lang: 'vi', theme: 'dark', fs: 1, reduceMotion: false, quality: 'auto', sound: true, kid: false, battery: false };

let DEFAULT_LANG = '';
const guessLang = () => ((navigator.language || 'vi').toLowerCase().startsWith('vi') ? 'vi' : 'en');
const readTheme = () => { try { const t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : 'dark'; } catch (e) { return 'dark'; } };
const darkMq = matchMedia('(prefers-color-scheme: dark)');
export const resolvedTheme = () => (S.theme === 'auto' ? (darkMq.matches ? 'dark' : 'light') : S.theme);

function merge(a, b) {
  for (const [k, v] of Object.entries(b)) a[k] = v && typeof v === 'object' && !Array.isArray(v) ? merge(a[k] || {}, v) : v;
  return a;
}
export function loadSaved() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  Object.assign(S, { lang: DEFAULT_LANG || guessLang(), theme: readTheme(), reduceMotion: matchMedia('(prefers-reduced-motion: reduce)').matches }, saved);
  const ql = new URLSearchParams(location.search).get('lang');
  if (ql === 'vi' || ql === 'en') S.lang = ql;
  if (!['light', 'dark', 'auto'].includes(S.theme)) S.theme = 'dark';
  if (!LANGS.some((l) => l.id === S.lang)) S.lang = 'vi';
  S.fs = Math.min(4, Math.max(1, +S.fs || 1));
}
export function applyAttrs() {
  const r = document.documentElement;
  r.dataset.kpTheme = resolvedTheme(); r.dataset.kpFs = String(S.fs); r.dataset.kpMotion = S.reduceMotion ? 'reduce' : 'full'; r.dataset.kpKid = S.kid ? '1' : '0'; r.lang = S.lang;
}
export const emit = () => window.dispatchEvent(new CustomEvent('kp:settings', { detail: { ...S, themeResolved: resolvedTheme() } }));
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem('theme', resolvedTheme()); } catch (e) { /* riêng tư */ } }

async function fetchDict(l) {
  if (dicts[l]) return dicts[l];
  const parts = await Promise.all((SOURCES[l] || []).map((u) => fetch(u).then((r) => r.json()).catch(() => ({}))));
  return (dicts[l] = parts.reduce((acc, p) => merge(acc, p), {}));
}
export async function ensureLang(l) { await fetchDict(l); await fetchDict('vi'); }
export const onLang = (fn) => subs.push(fn);
export async function setSetting(patch) {
  const changed = patch.lang && patch.lang !== S.lang;
  if (changed) await ensureLang(patch.lang);
  Object.assign(S, patch); applyAttrs(); save(); emit();
  if (changed) { document.title = t('app.title'); subs.forEach((f) => f(S.lang)); }
}
export function t(path, vars) {
  const dig = (d) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), d);
  let s = dig(dicts[S.lang]);
  if (s == null) s = dig(dicts.vi);
  if (s == null) return path;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m)) : s;
}
// chọn bản dịch trong dữ liệu {vi, en}
export const tr = (o) => (o == null ? '' : typeof o === 'string' ? o : o[S.lang] || o.vi || o.en || '');
// opts: { key: khoá localStorage, dicts: { vi: [url…], en: [url…] } }
export async function initState(opts = {}) {
  if (opts.key) KEY = opts.key;
  if (opts.defaultLang) DEFAULT_LANG = opts.defaultLang; // trang vi mặc định vi, chỉ đổi khi người dùng chọn
  SOURCES = opts.dicts || SOURCES;
  loadSaved(); await ensureLang(S.lang); applyAttrs();
  document.title = t('app.title'); emit();
}
darkMq.addEventListener?.('change', () => { if (S.theme === 'auto') { applyAttrs(); emit(); } });
