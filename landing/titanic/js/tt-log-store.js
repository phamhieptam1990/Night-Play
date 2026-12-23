// Sổ hành trình: lưu trên máy (localStorage 'tt-log'), không gửi đi đâu. s: { zone, act, item, role, quiz } → { id: ngày }, photos: ảnh nhỏ chụp bằng ROV (tối đa 8).
const KEY = 'tt-log', subs = new Set();
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const D = load(); D.s ||= {}; D.photos ||= []; D.quiz ||= {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* chế độ riêng tư */ } subs.forEach((f) => f()); };
export const onLog = (f) => { subs.add(f); return () => subs.delete(f); };
export const stamp = (kind, id) => { const k = (D.s[kind] ||= {}); if (k[id]) return false; k[id] = new Date().toISOString().slice(0, 10); save(); return true; };
export const has = (kind, id) => !!D.s[kind]?.[id];
export const count = (kind) => Object.keys(D.s[kind] || {}).length;
export const ids = (kind) => Object.keys(D.s[kind] || {});
export const addPhoto = (url, depth) => { D.photos.unshift({ u: url, d: depth, t: Date.now() }); D.photos.length = Math.min(D.photos.length, 8); save(); };
export const photos = () => D.photos;
export const setQuiz = (id, score) => { D.quiz[id] = score; save(); };
export const quizOf = (id) => D.quiz[id];
export const reset = () => { D.s = {}; D.photos = []; D.quiz = {}; save(); };
// khu đã đến: nghe sự kiện chung của tt-travel (tt:zone); vai đã đi: tt:role-done { id } (tour theo vai phát)
addEventListener('tt:zone', (e) => { const id = e.detail?.id; if (id) stamp('zone', id); });
addEventListener('tt:role-done', (e) => { const id = e.detail?.id; if (id) stamp('role', id); });
