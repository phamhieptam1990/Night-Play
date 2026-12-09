/* GỘP dữ liệu đồng bộ của Ngoại Ngữ (thuần dữ liệu, không DOM, test bằng node: scripts/ngoaingu/test-sync-merge.js). Nguyên tắc: KHÔNG BAO GIỜ làm mất dữ liệu.
   - Sổ từ (ng-notebook): hợp theo id; trùng thì giữ bản có lượt ôn mới hơn (last, rồi ivl, rồi box). Xoá từ ghi "bia mộ" {id,t} ở ng-notebook-del (dọn sau 60 ngày): bản ghi có t/last mới hơn bia mộ thì thắng, ngược lại bị xoá.
   - Còn lại (ng-progress, ng-sit, ng-plan, ng-activity, ...): gộp sâu — số lấy lớn hơn (điểm, xp, chuỗi), bool OR (ngày lộ trình đã xong), mảng bool OR từng ô,
     mảng nguyên thuỷ hợp (không trùng), mảng đối tượng có id hợp theo id, chuỗi giữ bản trên máy này (nếu rỗng thì lấy bản kia). */
export const SYNC_KEYS = ["ng-notebook", "ng-notebook-del", "ng-progress", "ng-sit", "ng-plan", "ng-activity", "ng-streak", "ng-goal", "ng-badges", "ng-stats", "ng-decks"]; // khớp KEYS ở server/ng-sync.js
export const isSyncKey = (k) => SYNC_KEYS.includes(k);
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
const hasId = (a) => a.length > 0 && a.every((x) => isObj(x) && x.id != null);
const num = (v) => (typeof v === "number" && isFinite(v) ? v : 0);
const newer = (a, b) => (num(a.last) - num(b.last) || num(a.ivl) - num(b.ivl) || num(a.box) - num(b.box)) >= 0;

function byId(a, b, pick) {
  const m = new Map();
  for (const x of a) m.set(x.id, x);
  for (const y of b) {
    const x = m.get(y.id);
    m.set(y.id, x ? pick(x, y) : y);
  }
  return [...m.values()];
}
export function mergeDeep(a, b) {
  if (a === undefined || a === null) return b === undefined ? a : b;
  if (b === undefined || b === null) return a;
  if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
  if (typeof a === "boolean" && typeof b === "boolean") return a || b;
  if (typeof a === "string" && typeof b === "string") return a || b;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (hasId(a) && hasId(b)) return byId(a, b, (x, y) => mergeDeep(x, y));
    if ([...a, ...b].every((x) => typeof x === "boolean")) return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => !!(a[i] || b[i]));
    if ([...a, ...b].every((x) => x === null || typeof x !== "object")) return [...new Set([...a, ...b])];
    return b.length > a.length ? b : a;
  }
  if (isObj(a) && isObj(b)) {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mergeDeep(a[k], b[k]);
    return o;
  }
  return a; // kiểu khác nhau: giữ bản trên máy này
}
export const TOMB_TTL = 60 * 86400000;
/* hợp bia mộ theo id (giữ mốc xoá lớn hơn), bỏ cái quá 60 ngày */
export function mergeTombs(a, b, now = Date.now()) {
  const ok = (x) => x && x.id != null && num(x.t) > 0 && now - x.t < TOMB_TTL;
  const l = (v) => (Array.isArray(v) ? v.filter(ok) : []);
  return byId(l(a), l(b), (x, y) => (num(x.t) >= num(y.t) ? x : y));
}
export function mergeNotebook(a, b, tombs) {
  a = Array.isArray(a) ? a : [];
  b = Array.isArray(b) ? b : [];
  const dead = new Map((tombs || []).map((d) => [d.id, d.t]));
  const alive = (x) => !dead.has(x.id) || Math.max(num(x.t), num(x.last)) > dead.get(x.id);
  return byId(a.filter((x) => x && x.id != null), b.filter((x) => x && x.id != null), (x, y) => {
    const win = newer(x, y) ? x : y,
      lose = win === x ? y : x;
    const ts = [x.t, y.t].filter((n) => num(n) > 0);
    return { ...lose, ...win, ...(ts.length ? { t: Math.min(...ts) } : {}) };
  }).filter(alive);
}
/* bộ thẻ tự tạo: hợp theo id; bộ có bia mộ "deck:<id>" mới hơn bộ thì bị xoá */
export function mergeDecks(a, b, tombs) {
  const dead = new Map((tombs || []).map((d) => [d.id, d.t]));
  const l = (v) => (Array.isArray(v) ? v.filter((x) => x && x.id != null) : []);
  return byId(l(a), l(b), (x, y) => (num(x.t) >= num(y.t) ? { ...y, ...x } : { ...x, ...y })).filter((d) => !dead.has("deck:" + d.id) || num(d.t) > dead.get("deck:" + d.id));
}
const parse = (s) => {
  try {
    return typeof s === "string" ? JSON.parse(s) : undefined;
  } catch (e) {
    return undefined;
  }
};
/* local, remote: {khoá: chuỗi JSON}. Trả {khoá: chuỗi JSON} đã gộp (chỉ khoá trong danh sách trắng và có ở ít nhất một bên). */
export function mergeAll(local, remote) {
  const out = {},
    L = local || {},
    R = remote || {};
  const tombs = mergeTombs(parse(L["ng-notebook-del"]), parse(R["ng-notebook-del"]));
  for (const k of SYNC_KEYS) {
    const a = parse(L[k]),
      b = parse(R[k]);
    if (a === undefined && b === undefined) continue;
    const m = k === "ng-notebook" ? mergeNotebook(a, b, tombs) : k === "ng-notebook-del" ? tombs : k === "ng-decks" ? mergeDecks(a, b, tombs) : mergeDeep(a, b);
    out[k] = JSON.stringify(m);
  }
  return out;
}
/* hai bản có cùng nội dung (bỏ qua thứ tự khoá)? dùng để khỏi ghi/đẩy thừa */
export const sameJson = (x, y) => {
  const canon = (v) => (Array.isArray(v) ? v.map(canon) : isObj(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
  const a = parse(x),
    b = parse(y);
  return a !== undefined && b !== undefined && JSON.stringify(canon(a)) === JSON.stringify(canon(b));
};
