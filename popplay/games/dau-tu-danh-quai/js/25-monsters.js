"use strict";
/* Đấu Từ Đánh Quái — bộ QUÁI CHỮ & SÁCH VỞ (SVG 2D Pop, riêng game này): 6 dáng (chữ A, sách, kẹo ma, bút chì, lọ mực, rồng chữ) × 5 bảng màu.
   Mỗi quái có: mắt thường + mắt choáng (X), miệng thường + miệng đau (đổi bằng lớp .hit của cha), lớp .wf trắng (nhấp nháy khi trúng đòn,
     không dùng filter), nét dữ theo cấp (0 hiền, 1 lông mày giận, 2 + nanh, 3 + gai/sừng). */
const MPAL = [["#FF8A5C", "#D4501F", "#FFD0B8"], ["#5CC8B0", "#2A8F7A", "#C8F2E6"], ["#FFD34D", "#D49A0A", "#FFF0B0"], ["#C77CFF", "#8A3CD6", "#EBD0FF"], ["#7AA8FF", "#3A5FD0", "#D0E0FF"]];
const MNAME = { vi: ["Quái Chữ A", "Quái Sách", "Ma Kẹo", "Quái Bút Chì", "Quái Lọ Mực", "Rồng Chữ"], en: ["Letter A", "Bookworm", "Candy Ghost", "Pencil Imp", "Ink Blot", "Letter Dragon"] };
const MINK = "#34224d", MSW = 'stroke="' + MINK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
/* mỗi dáng: geo(f, s, a) → hình (f = màu tô, s = thuộc tính nét, a = màu phụ), face = [x trái, x phải, y mắt, y miệng, bán kính mắt], top = [x, y] đỉnh để gắn gai */
const MSHAPE = [
  { geo: (f, s, a) => '<path d="M100 16L172 172Q176 188 158 188H134L126 158H74L66 188H42Q24 188 28 172Z" fill="' + f + '" ' + s + '/><path d="M86 140H114" stroke="'
    + a + '" stroke-width="7" stroke-linecap="round" opacity=".7"/>',
    face: [84, 116, 104, 130, 11], top: [100, 16] },
  { geo: (f, s, a) => '<rect x="34" y="34" width="132" height="142" rx="18" fill="' + f + '" ' + s + '/><rect x="34" y="34" width="24" height="142" rx="12" fill="'
    + a + '" ' + s + '/><path d="M60 176h96q10 0 10 10H50q0-10 10-10z" fill="#FFF8E8" ' + s + '/>',
    face: [88, 128, 88, 124, 12], top: [100, 34] },
  { geo: (f, s, a) => '<path d="M46 98L10 74V138L46 116Z" fill="' + a + '" ' + s + '/><path d="M154 98L190 74V138L154 116Z" fill="'
    + a + '" ' + s + '/><ellipse cx="100" cy="108" rx="58" ry="66" fill="' + f + '" ' + s + '/>',
    face: [82, 118, 100, 128, 12], top: [100, 42] },
  { geo: (f, s, a) => '<rect x="62" y="40" width="76" height="108" rx="10" fill="' + f + '" ' + s + '/><rect x="62" y="22" width="76" height="28" rx="12" fill="#FF8FB0" '
    + s + '/><path d="M62 148L100 192L138 148Z" fill="' + a + '" ' + s + '/><path d="M92 180L100 192L108 180Z" fill="' + MINK + '"/>',
    face: [82, 118, 88, 120, 10], top: [100, 22] },
  { geo: (f, s, a) => '<rect x="70" y="40" width="60" height="26" rx="8" fill="' + a + '" ' + s + '/><path d="M64 64H136V82Q174 92 174 132Q174 184 100 184Q26 184 26 132Q26 92 64 82Z" fill="'
    + f + '" ' + s + '/><path d="M150 30q10-20 22 0q-2 14-22 0z" fill="' + MINK + '"/>',
    face: [78, 122, 120, 150, 12], top: [100, 40] },
  { geo: (f, s, a) => '<path d="M40 110L6 70L22 128Z" fill="' + a + '" ' + s + '/><path d="M160 110L194 70L178 128Z" fill="' + a + '" '
    + s + '/><path d="M70 60L62 22L94 46ZM130 60L138 22L106 46Z" fill="#FFF0B0" ' + s + '/><ellipse cx="100" cy="116" rx="64" ry="60" fill="'
    + f + '" ' + s + '/><ellipse cx="100" cy="148" rx="36" ry="24" fill="' + a + '" opacity=".8"/>',
    face: [78, 122, 104, 138, 13], top: [100, 56] }
];
const mEye = (x, y, r) => '<g class="eo"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" ' + MSW + '/><circle cx="'
  + (x + 2) + '" cy="' + (y + 2) + '" r="' + r * .55 + '" fill="' + MINK + '"/><circle cx="' + (x + 5) + '" cy="' + (y - 3) + '" r="'
  + r * .2 + '" fill="#fff"/></g>' +
  '<g class="ex"><path d="M' + (x - r * .7) + " " + (y - r * .7) + "L" + (x + r * .7) + " " + (y + r * .7) + "M" + (x + r * .7) + " "
    + (y - r * .7) + "L" + (x - r * .7) + " " + (y + r * .7) + '" stroke="' + MINK + '" stroke-width="6" stroke-linecap="round" fill="none"/></g>';
function monsterSvg(shape, pal, fierce) {
  const S = MSHAPE[shape % 6], P = MPAL[pal % 5], [x1, x2, ey, my, r] = S.face, mid = (x1 + x2) / 2, fr = fierce | 0;
  let spk = "";
  if (fr >= 3) { const [tx, ty] = S.top; spk = [-26, 0, 26].map(d => '<path d="M' + (tx + d - 9) + " " + (ty + 8 - Math.abs(d) / 5)
    + "L" + (tx + d) + " " + (ty - 20 - (d ? 0 : 8)) + "L" + (tx + d + 9) + " " + (ty + 8 - Math.abs(d) / 5) + 'Z" fill="#FFF0B0" '
    + MSW + "/>").join("");
    }
  const brow = fr >= 1 ? '<path d="M' + (x1 - r - 2) + " " + (ey - r - 7) + "L" + (x1 + r) + " " + (ey - r + 1) + "M" + (x2 + r + 2)
    + " " + (ey - r - 7) + "L" + (x2 - r) + " " + (ey - r + 1) + '" stroke="' + MINK + '" stroke-width="7" stroke-linecap="round"/>' : "";
  const fang = fr >= 2 ? '<path d="M' + (mid - 9) + " " + my + "l4 10l5 -10zM" + (mid + 9) + " " + my + "l-4 10l-5 -10z" + '" fill="#fff" '
    + 'stroke="' + MINK + '" stroke-width="2.5" stroke-linejoin="round"/>' : "";
  const mouth = '<path class="mo" d="M' + (mid - 13) + " " + my + "Q" + mid + " " + (my + 12) + " " + (mid + 13) + " " + my + '" fill="#7a1f3d" ' + MSW + "/>" +
    '<ellipse class="mx" cx="' + mid + '" cy="' + (my + 4) + '" rx="9" ry="7" fill="#7a1f3d" ' + MSW + "/>";
  const blush = '<ellipse cx="' + (x1 - 12) + '" cy="' + (ey + 20) + '" rx="9" ry="5" fill="#ff7a9c" opacity=".55"/><ellipse cx="' + (x2
    + 12) + '" cy="' + (ey + 20) + '" rx="9" ry="5" fill="#ff7a9c" opacity=".55"/>';
  return '<svg class="msv" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="194" rx="62" ry="7" fill="#000" opacity=".16"/>' + spk + S.geo(P[0], MSW, P[1]) +
    '<ellipse cx="' + (x1 - 6) + '" cy="' + (ey - 20) + '" rx="14" ry="7" transform="rotate(-25 ' + (x1 - 6) + " " + (ey - 20) + ')" fill="#fff" opacity=".4"/>' + blush + mEye(x1,
      ey, r) + mEye(x2, ey, r) + brow + mouth + fang +
    '<g class="wf" opacity="0">' + S.geo("#fff", 'stroke="none"', "#fff") + "</g></svg>";
}
const monsterFor = (idx, j, boss) => ({ shape: boss ? 5 : (idx * 2 + j) % 5, pal: (idx + j * 2) % 5, fierce: Math.min(3, Math.floor(idx / 2.5)) });
