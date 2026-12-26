// Cài đặt (localStorage "kp-set") + ngôn ngữ giao diện. Mọi thay đổi phát sự kiện window "kp:settings".
// Khác Vũ Trụ: từ điển nạp từ nhiều tệp (engine + thế giới) rồi gộp; khoá lưu cấu hình theo thế giới (initState({ key, dicts })).
let KEY = 'kp-set';
let SOURCES = { vi: [], en: [] };
const dicts = {};
const subs = [];
export const LANGS = [{ id: 'vi', name: 'Tiếng Việt' }, { id: 'en', name: 'English' }];
export const S = { lang: 'vi', theme: 'dark', fs: 1, reduceMotion: false, quality: 'auto', sound: true, kid: false, battery: false };

let DEFAULT_LANG = '';
// Kính mờ: thế giới nào muốn thì bật initState({ glass: true }); khi đó khoá 'theme' chung của cả site thắng cấu hình riêng của thế giới.
export let GLASS = false;
const guessLang = () => ((navigator.language || 'vi').toLowerCase().startsWith('vi') ? 'vi' : 'en');
const siteTheme = () => { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
const readTheme = () => { const v = siteTheme(); return v === 'light' || v === 'dark' ? v : 'dark'; };
// trang có Kính mờ: khoá chung có giá trị thì theo nó; không có khoá mà từng lưu cài đặt = đang để Tự động
const sharedTheme = (saved) => { const v = siteTheme(); return v === 'light' || v === 'dark' || v === 'glass' ? v : saved.theme ? 'auto' : 'dark'; };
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
  if (GLASS) S.theme = sharedTheme(saved);
  else if (!['light', 'dark', 'auto'].includes(S.theme)) S.theme = 'dark';
  if (!LANGS.some((l) => l.id === S.lang)) S.lang = 'vi';
  S.fs = Math.min(4, Math.max(1, +S.fs || 1));
}
export function applyAttrs() {
  const r = document.documentElement;
  r.dataset.kpTheme = resolvedTheme(); r.dataset.kpFs = String(S.fs); r.dataset.kpMotion = S.reduceMotion ? 'reduce' : 'full'; r.dataset.kpKid = S.kid ? '1' : '0'; r.lang = S.lang;
  if (GLASS) r.dataset.kpBattery = S.battery ? '1' : '0';
}
export const emit = () => window.dispatchEvent(new CustomEvent('kp:settings', { detail: { ...S, themeResolved: resolvedTheme() } }));
// picked: người dùng vừa chọn giao diện. Chưa chọn thì không ghi đè 'glass' của trang khác thành 'dark'.
export function save(picked) {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    if (GLASS) { if (S.theme === 'auto') localStorage.removeItem('theme'); else localStorage.setItem('theme', S.theme); }
    else if (picked || siteTheme() !== 'glass') localStorage.setItem('theme', resolvedTheme());
  } catch (e) { /* riêng tư */ }
}
// quay lại trang (bfcache) hoặc tab khác vừa đổi giao diện: đọc lại khoá chung
function followSite() {
  const next = sharedTheme(S);
  if (next !== S.theme) { S.theme = next; applyAttrs(); emit(); }
}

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
  Object.assign(S, patch); applyAttrs(); save('theme' in patch); emit();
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
  GLASS = !!opts.glass;
  if (GLASS) { addEventListener('pageshow', (e) => { if (e.persisted) followSite(); }); addEventListener('storage', (e) => { if (e.key === 'theme') followSite(); }); }
  loadSaved(); await ensureLang(S.lang); applyAttrs();
  document.title = t('app.title'); emit();
}
darkMq.addEventListener?.('change', () => { if (S.theme === 'auto') { applyAttrs(); emit(); } });
