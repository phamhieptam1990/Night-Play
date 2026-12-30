/* rb-practice-store.js - tiến độ 4 nhịp của bài Cơ bản (localStorage 'rb-practice-v1'); 'rb-lessons-v1' giữ nguyên nghĩa (1 đã xem, 2 đã học).
 * Mỗi bài: { b: nhịp đang làm 0..3, i: thế thứ mấy (Tự làm), top: số nhịp đã xong 0..4, round, sigs: [thế vừa gặp], cs: thế đang dở | null }.
 * cs = { b, i, seed, kind, state (thế gốc), solution, now, hist[], trail[], ok, okLen, okHist, off, assist }. API: get(id) · put(id, rec) · pending(id) · reset(). */
const KEY = 'rb-practice-v1';
const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } };
const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* bỏ qua */ } };
const ok54 = (s) => typeof s === 'string' && /^[URFDLB]{54}$/.test(s);

export const get = (id) => {
  const r = read()[id];
  if (!r || typeof r !== 'object' || !(r.b >= 0 && r.b <= 3)) return null;
  if (r.cs && !(ok54(r.cs.state) && ok54(r.cs.now))) r.cs = null;   // dữ liệu hỏng: bỏ thế dở, giữ nhịp
  r.sigs = Array.isArray(r.sigs) ? r.sigs : []; return r;
};
export function put(id, rec) { const d = read(); d[id] = rec; write(d); }
export const pending = (id) => { const r = get(id); return !!r && (r.top || 0) < 4; };
export const reset = () => { try { localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ } };
