/* rb-course-store.js - tiến độ khoá học cấp 2-4 (localStorage 'rb-course-v1'): { units: {id: 1 đã xem | 2 xong}, cases: {algId: {r, d, a}}, open: {mid: 1, ...} }.
 * Cấp sau mở khi xong >= need% cấp trước (cấp 1 = 8 bài cơ bản, đọc từ 'rb-lessons-v1') hoặc người dùng bấm "Tôi đã biết - mở khoá" (open[id] = 1).
 * API: store = { unit(id), setUnit(id, v), caseStage(algId) -> {r,d,a}, setCase(algId, stage), caseDone(algId), pct(level), done(level), isOpen(level, prevPct), unlock(id), reset() }.
 * Bài "cases" xong khi MỌI ca đã qua màn Áp vào khối; bài info/play/fmc xong khi bấm "Đã hiểu"/đạt mục tiêu. */
const KEY = 'rb-course-v1';
const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } };
const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* bỏ qua */ } dispatchEvent(new CustomEvent('rb:course')); };
const fix = (d) => { d.units = d.units || {}; d.cases = d.cases || {}; d.open = d.open || {}; return d; };

export const store = {
  unit: (id) => fix(read()).units[id] || 0,
  setUnit(id, v) { const d = fix(read()); if ((d.units[id] || 0) < v) { d.units[id] = v; write(d); } },
  caseStage: (id) => fix(read()).cases[id] || {},
  setCase(id, stage) { const d = fix(read()); d.cases[id] = Object.assign(d.cases[id] || {}, { [stage]: 1 }); write(d); },
  caseDone: (id) => !!fix(read()).cases[id]?.a,
  /* % bài đã xong của một cấp (level = { units }); bài "cases" tự xong khi đủ ca */
  done(level) { const d = fix(read()); return level.units.filter((u) => d.units[u.id] === 2).length; },
  pct(level) { return level.units.length ? Math.round(100 * store.done(level) / level.units.length) : 0; },
  isOpen(id, prevPct, need) { return !!fix(read()).open[id] || prevPct >= need; },
  unlock(id) { const d = fix(read()); d.open[id] = 1; write(d); },
  reset() { try { localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ } dispatchEvent(new CustomEvent('rb:course')); }
};
window.RB = window.RB || {}; window.RB.courseStore = store;
