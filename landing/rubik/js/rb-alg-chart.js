/* rb-alg-chart.js - vẽ hình ca công thức bằng SVG (không DOM, trả chuỗi): OLL/COLL/PLL = mặt trên + viền 4 mặt bên như bảng chuẩn; F2L/trigger/mẫu/bịt mắt = khối 3 mặt (U F R).
 * API: chart(alg, { size, colors }) -> chuỗi <svg>. alg = bản ghi algs.json (dùng ll/pat nếu có, không thì tính từ nước nghịch đảo). colors = RB.themes.colors().
 * Ô "đã lên mặt trên" tô màu mặt U của bộ màu hiện tại, ô chưa lên xám trung tính; PLL tô theo chữ mặt. Dùng chung cho danh sách và màn chi tiết. */
const GREY = '#8e8e93', INK = 'rgba(10,10,16,.55)';
const FALL = { U: '#f4f4ee', D: '#ffd60a', F: '#12a64a', B: '#1660d8', R: '#e01e2c', L: '#ff7410' };
const TOP = new Set(['oll', 'oll2', 'coll', 'pll', 'pll2']);
const rect = (x, y, w, h, f) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.4" fill="' + f + '" stroke="' + INK + '" stroke-width=".8"/>';
const poly = (p, f) => '<polygon points="' + p.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ') + '" fill="' + f + '" stroke="' + INK + '" stroke-width=".9" stroke-linejoin="round"/>';

function rawCase(alg) {   // ca ở hệ trắng trên (bảng chữ a.ll/a.pat và việc vẽ hình dùng hệ này)
  const S = window.RB.state, N = window.RB.notation;
  return alg.group === 'pattern' ? S.SOLVED : S.applySeq(S.SOLVED, N.invert(N.parse(alg.alg)));
}
export function caseState(alg, faces) {   // trạng thái đặt lên khối để "đặt ca": cùng ca ấy ở hướng đang cầm (khoá học truyền RB.home.LESSON)
  return window.RB.home.paint(rawCase(alg), faces || window.RB.home.FACES);
}
function topChart(a, col, st) {   // ô 0..8 = mặt trên; 9..20 = viền B(3) R(3) F(3) L(3)
  const idx = [0, 1, 2, 3, 4, 5, 6, 7, 8, 45, 46, 47, 9, 10, 11, 18, 19, 20, 36, 37, 38];
  const paint = (i, k) => a.pat ? (a.pat.charAt(k) === '1' ? col.U : GREY) : col[(a.ll ? a.ll.charAt(k) : st.charAt(idx[k]))] || GREY;
  let o = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o += rect(8 + c * 11, 8 + r * 11, 10, 10, paint(0, r * 3 + c));
  for (let j = 0; j < 3; j++) {
    o += rect(8 + (2 - j) * 11, 2, 10, 4.6, paint(0, 9 + j)) + rect(8 + j * 11, 41.4, 10, 4.6, paint(0, 15 + j));
    o += rect(41.4, 8 + (2 - j) * 11, 4.6, 10, paint(0, 12 + j)) + rect(2, 8 + j * 11, 4.6, 10, paint(0, 18 + j));
  }
  return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + o + '</svg>';
}
function isoChart(st, col) {   // khối 3 mặt; s = 10: x,z trong [0,3], y cao [0,3]
  const s = 10, P = (x, y, z) => [(x - z) * .866 * s, (x + z) * .5 * s - y * s];
  let o = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    o += poly([P(c, 3, r), P(c + 1, 3, r), P(c + 1, 3, r + 1), P(c, 3, r + 1)], col[st.charAt(r * 3 + c)]);
    const y0 = 2 - r, y1 = 3 - r;
    o += poly([P(c, y1, 3), P(c + 1, y1, 3), P(c + 1, y0, 3), P(c, y0, 3)], col[st.charAt(18 + r * 3 + c)]);
    o += poly([P(3, y1, 3 - c), P(3, y1, 2 - c), P(3, y0, 2 - c), P(3, y0, 3 - c)], col[st.charAt(9 + r * 3 + c)]);
  }
  return '<svg viewBox="-28 -32 56 64" aria-hidden="true" focusable="false">' + o + '</svg>';
}
export function chart(a, o = {}) {
  const base = Object.assign({}, FALL, o.colors || {}), st = rawCase(a);
  // hình ở hệ trắng trên được đổi màu sang hướng đang cầm (mặc định vàng trên, cam bên phải; khoá học truyền o.faces = RB.home.LESSON)
  const faces = o.faces || window.RB.home.FACES, col = {}; 'URFDLB'.split('').forEach((f, i) => { col[f] = base[faces[i]]; });
  const svg = TOP.has(a.group) ? topChart(a, col, st) : isoChart(st, col);
  return o.size ? svg.replace('<svg ', '<svg width="' + o.size + '" height="' + o.size + '" ') : svg;
}

export function stateChart(st, o = {}) {   // hình mặt trên của MỘT trạng thái khối đang có (thanh gợi ý Công thức nhanh); st = khối đã z2 (mặt trên vàng, ô vàng mang chữ 'D')
  // mặc định (OLL): ô vàng tô vàng, ô khác xám như thẻ Thư viện; o.pll: mặt vàng đủ, tô theo màu thật của dải cạnh bên để thấy cạnh/góc nào cần hoán vị
  const idx = [0, 1, 2, 3, 4, 5, 6, 7, 8, 45, 46, 47, 9, 10, 11, 18, 19, 20, 36, 37, 38], col = Object.assign({}, FALL, o.colors || {});
  const ll = o.pll ? null : idx.map((i) => (st.charAt(i) === 'D' ? 'D' : '-')).join('');
  const svg = topChart(ll ? { ll } : {}, col, st).replace(/stroke-width="\.8"/g, 'stroke-width="1.4"');
  return o.size ? svg.replace('<svg ', '<svg width="' + o.size + '" height="' + o.size + '" ') : svg;
}
