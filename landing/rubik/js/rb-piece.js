/* rb-piece.js - nhận diện MẢNH THẬT trên khối 3×3 theo bộ màu của nó (không theo vị trí), để kính/dấu chỉ đường đi theo mảnh khi xoay.
 * Khoá mảnh = các chữ màu của mảnh, sắp xếp ("DF", "DFR"…). API: keyAt(state, pos) · colourAt(state, pos, face) · centre(state, face)
 * · keysFor(state, spec, home) -> Set khoá | null · find(state, key) -> vị trí [x,y,z] · homeOf(state, key) -> vị trí đích theo các TÂM hiện tại.
 * spec = tên chữ mặt cách nhau dấu cách. home=true: "DF" = mảnh có màu của tâm D + tâm F (mảnh THUỘC VỀ khe đó); home=false: mảnh ĐANG nằm ở khe đó. */
const S = () => window.RB.state, G = () => window.RB.lessonGoal;
let byPos = null;
function cubies() {
  if (byPos) return byPos;
  byPos = {}; S().CUBIES.forEach((c) => { byPos[c.pos.join(',')] = c; });
  return byPos;
}
export const names = (spec) => String(spec || '').split(/\s+/).filter((t) => /^[URFDLB]+$/.test(t));
export function keyAt(state, pos) {
  const c = cubies()[pos.join(',')]; return c ? c.facelets.map((i) => state.charAt(i)).sort().join('') : '';
}
export function facelet(pos, face) {   // chỉ số ô của mảnh ở pos quay về hướng face, -1 nếu không có
  const c = cubies()[pos.join(',')]; if (!c) return -1;
  const n = S().NORMAL[face].join(',');
  const i = c.facelets.find((k) => S().FACELETS[k].normal.join(',') === n); return i === undefined ? -1 : i;
}
export const colourAt = (state, pos, face) => { const i = facelet(pos, face); return i < 0 ? '' : state.charAt(i); };
export const centre = (state, face) => colourAt(state, S().NORMAL[face], face);
export function keysFor(state, spec, home) {
  const list = names(spec); if (!list.length || !state || state.length !== 54) return null;
  return new Set(list.map((n) => (home ? n.split('').map((f) => centre(state, f)).sort().join('') : keyAt(state, G().pos(n)))));
}
export function find(state, key) {
  const all = cubies(); const k = Object.keys(all).find((p) => keyAt(state, all[p].pos) === key);
  return k ? all[k].pos : null;
}
export function homeOf(state, key) {   // vị trí đích: cộng pháp tuyến các mặt có tâm mang màu của mảnh
  const p = [0, 0, 0];
  'URFDLB'.split('').forEach((f) => { if (key.indexOf(centre(state, f)) >= 0) S().NORMAL[f].forEach((v, i) => { p[i] += v; }); });
  return p;
}
export const faceOfColour = (state, colour) => 'URFDLB'.split('').find((f) => centre(state, f) === colour);
