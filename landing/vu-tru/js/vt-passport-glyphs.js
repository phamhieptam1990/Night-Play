// Hình vẽ nhỏ trong con dấu (SVG tự vẽ, một màu mực + màu giấy). Toạ độ gốc (0,0), bán kính ≈ 26.
export const PAPER = '#f4ecd8';
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || 'currentColor'}"/>`;
const ln = (d, w = 2) => `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${w}" stroke-linecap="round"/>`;
const ring = (rx, ry, rot, w = 3) => `<ellipse rx="${rx}" ry="${ry}" transform="rotate(${rot})" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const rock = (pts) => `<path d="M${pts.map((p) => p.join(' ')).join('L')}Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`;
const BODY = {
  'mat-troi': () => c(0, 0, 13) + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${(Math.cos(a) * 17).toFixed(1)} ${(Math.sin(a) * 17).toFixed(1)}L${(Math.cos(a) * 25).toFixed(1)} ${(Math.sin(a) * 25).toFixed(1)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`; }).join(''),
  'sao-thuy': () => c(0, 0, 18) + c(-6, -5, 3.5, PAPER) + c(7, 4, 4.5, PAPER) + c(-3, 9, 2.5, PAPER),
  'sao-kim': () => c(0, 0, 20) + ln('M-16 -6q8 -7 16 0t16 0M-17 4q8 -7 17 0t17 0M-12 13q6 -5 12 0t12 0'),
  'trai-dat': () => c(0, 0, 21) + `<path d="M-12 -10q6 -6 10 -1t-1 8-7 3zM3 2q8-2 10 5t-5 11-7-4z" fill="${PAPER}"/>`,
  'mat-trang': () => c(0, 0, 21) + c(-7, -6, 5, PAPER) + c(8, 2, 4, PAPER) + c(-3, 10, 3, PAPER) + c(9, -10, 2.2, PAPER),
  'sao-hoa': () => c(0, 0, 19) + `<ellipse cx="0" cy="-17" rx="7" ry="3" fill="${PAPER}"/>` + c(-6, 2, 4, PAPER) + c(6, 8, 2.5, PAPER),
  'sao-moc': () => c(0, 0, 22) + ln('M-20 -9h40M-22 0h44M-20 9h40', 2.6) + `<ellipse cx="7" cy="5" rx="5" ry="3" fill="${PAPER}"/>`,
  'sao-tho': () => c(0, 0, 14) + ring(26, 7, -22),
  'sao-thien-vuong': () => c(0, 0, 14) + ring(7, 25, 14, 2.6) + ring(11, 24, 14, 1.5),
  'sao-hai-vuong': () => c(0, 0, 21) + ln('M-19 -7q19 6 38 0M-20 8q20 -5 40 0', 2.4) + `<ellipse cx="-6" cy="1" rx="6" ry="3.5" fill="${PAPER}"/>`,
  ceres: () => c(0, 0, 16) + c(-5, -4, 3, PAPER) + c(6, 6, 2.4, PAPER),
  vesta: () => rock([[-17, -3], [-8, -15], [8, -14], [18, -2], [10, 14], [-9, 13]]) + c(-3, -3, 3.4, PAPER),
  bennu: () => rock([[0, -19], [15, -10], [17, 6], [3, 18], [-14, 11], [-17, -6]]) + c(-3, -2, 2.8, PAPER) + c(6, 7, 2.2, PAPER),
  europa: () => c(0, 0, 20) + ln('M-17 -8L-3 2L9 -10M-5 14L4 4L16 8M-1 -17L2 -4', 1.8),
  io: () => c(0, 0, 20) + c(-7, -6, 3.2, PAPER) + c(8, -2, 2.2, PAPER) + c(-2, 9, 3.6, PAPER) + c(11, 9, 1.8, PAPER),
  titan: () => c(0, 0, 15) + `<circle r="21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="3 3"/>`,
  'sao-diem-vuong': () => c(0, 0, 17) + `<path d="M-9 -4q4 -8 10 -3q6 -4 9 4q1 8 -9 9t-10 -10z" fill="${PAPER}"/>`,
  ganymede: () => c(0, 0, 21) + c(-8, -5, 4.5, PAPER) + ln('M-14 8L-2 4L12 10M-10 -12L4 -9', 1.8) + c(9, -4, 2.4, PAPER),
  callisto: () => c(0, 0, 20) + c(-6, -6, 2.4, PAPER) + c(8, -2, 2, PAPER) + c(-2, 9, 2.6, PAPER) + c(10, 10, 1.6, PAPER) + c(-11, 4, 1.8, PAPER),
  enceladus: () => c(0, 0, 16) + ln('M-6 8L-7 14M0 9L0 17M6 8L7 14', 2.4) + `<circle r="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1 4"/>`,
  triton: () => c(0, 0, 19) + ln('M-14 -6q6 -6 12 -1M2 6q6 5 12 -1M-6 12h10', 2),
  charon: () => c(0, 0, 18) + `<path d="M-14 -8q14 -12 28 0q-14 -3 -28 0z" fill="${PAPER}"/>` + c(5, 7, 2.6, PAPER),
  phobos: () => rock([[-18, -2], [-8, -12], [10, -11], [19, 0], [8, 11], [-10, 10]]) + c(-4, -2, 4, PAPER) + c(8, 4, 2, PAPER),
  deimos: () => rock([[-13, -2], [-6, -11], [8, -9], [14, 1], [5, 10], [-8, 9]]) + c(-2, 0, 2.6, PAPER),
  eris: () => c(0, 0, 18) + c(-6, -4, 3, PAPER) + c(5, 6, 2, PAPER) + `<circle r="23" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 5"/>`,
  haumea: () => `<ellipse rx="22" ry="14" transform="rotate(-20)" fill="currentColor"/><ellipse cx="3" cy="0" rx="4" ry="2.6" fill="${PAPER}"/>` + ring(26, 5, -20, 1.6),
  makemake: () => c(0, 0, 18) + ln('M-12 -6q12 -6 24 0M-14 3q14 6 28 0', 2) + c(6, -9, 2.4, PAPER),
  'sao-choi-67p': () => `<path d="M-6 3L-26 -8M-6 6L-26 4M-5 8L-24 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>` + rock([[-6, -5], [2, -9], [12, -6], [14, 4], [6, 10], [-5, 9]]) + c(7, 1, 2.6, PAPER)
};
export const bodyGlyph = (id) => (BODY[id] || (() => c(0, 0, 18)))();
// biểu tượng nơi chốn / hiện tượng / huy hiệu
const KIND = {
  halong: () => `<path d="M-24 10L-14 -12L-8 2L2 -20L12 4L18 -6L26 10Z" fill="currentColor"/><path d="M-26 14q6 -4 12 0t12 0t12 0t12 0" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8 18l8 -9v9z" fill="${PAPER}" stroke="currentColor" stroke-width="1.6"/>`,
  junk: () => `<path d="M-22 6h44l-6 10h-32z" fill="currentColor"/><path d="M-2 4V-20l16 20z" fill="currentColor"/><path d="M-6 4V-12l-12 16z" fill="currentColor" opacity=".7"/>`,
  mly: () => `<path d="M-22 18q22 -8 44 0M-12 8q12 -4 24 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-8" r="9" fill="none" stroke="currentColor" stroke-width="3"/><path d="M-10 -8h20M0 -17q-6 9 0 18M0 -17q6 9 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  spark: () => `<path d="M0 -24L5 -6L24 0L5 6L0 24L-5 6L-24 0L-5 -6Z" fill="currentColor"/><circle cx="14" cy="-14" r="3" fill="currentColor"/>`,
  rocket: () => `<path d="M0 -24q12 10 8 30h-16q-4 -20 8 -30z" fill="currentColor"/><circle cx="0" cy="-8" r="4" fill="${PAPER}"/><path d="M-8 4l-9 10 9 -3zM8 4l9 10 -9 -3zM0 10q-5 8 0 14q5 -6 0 -14z" fill="currentColor"/>`,
  sun: () => BODY['mat-troi'](), moon: () => BODY['mat-trang'](), mars: () => BODY['sao-hoa'](), giant: () => BODY['sao-tho'](),
  planets: () => c(-14, 8, 6) + c(2, -4, 11) + c(17, 8, 4.5) + ring(18, 4, -20, 2),
  galaxy: () => `<path d="M0 0q10 -18 22 -8M0 0q-10 18 -22 8M0 0q18 8 14 20M0 0q-18 -8 -14 -20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>` + c(0, 0, 5),
  home: () => `<path d="M-20 4L0 -18L20 4M-14 0V18h28V0" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/><path d="M-5 18v-10h10v10" fill="currentColor"/>`,
  globe: () => `<circle r="20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M-20 0h40M0 -20q-14 20 0 40M0 -20q14 20 0 40" fill="none" stroke="currentColor" stroke-width="2.2"/>`,
  compass: () => `<circle r="21" fill="none" stroke="currentColor" stroke-width="3"/><path d="M0 -15L5 0L0 15L-5 0Z" fill="currentColor"/><path d="M-15 0L0 -4L15 0L0 4Z" fill="currentColor" opacity=".55"/>`,
  street: () => KIND.mly()
};
export const kindGlyph = (id) => (KIND[id] || KIND.spark)();
