/* rb-bld-store.js - lưu máy cho phần Bịt mắt (localStorage 'rb-bld-v1'): bài đã xem + thống kê luyện.
 * API: store = { get(), save(d), seen(id)/markSeen(id), rec(kind, entry) -> mảng 30 lần gần nhất, list(kind), summary(kind) -> {n, best, avg, ok} }.
 * kind: 'shot' (bắn chữ) · 'memo' (luyện ghi nhớ) · 'bld' (bịt mắt đầy đủ). entry = { ok:bool, ms, ms2? (giờ thực hiện) , at }. */
const KEY = 'rb-bld-v1';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* bỏ qua */ } };
export const store = {
  get: read, save: write,
  seen: (id) => !!(read().seen || {})[id],
  markSeen(id) { const d = read(); d.seen = d.seen || {}; d.seen[id] = 1; write(d); },
  list: (kind) => (read()[kind] || []),
  rec(kind, e) {
    const d = read(), a = (d[kind] || []).concat([Object.assign({ at: Date.now() }, e)]).slice(-30);
    d[kind] = a; write(d); return a;
  },
  summary(kind) {
    const a = store.list(kind), ok = a.filter((x) => x.ok), t = (x) => x.ms + (x.ms2 || 0);
    return { n: a.length, ok: ok.length, best: ok.length ? Math.min.apply(0, ok.map(t)) : null, avg: ok.length ? ok.reduce((s, x) => s + t(x), 0) / ok.length : null };
  }
};
export const fmt = (ms) => { const s = ms / 1000; return s >= 60 ? Math.floor(s / 60) + ':' + ('0' + (s % 60).toFixed(1)).slice(-4) : s.toFixed(1) + 's'; };
