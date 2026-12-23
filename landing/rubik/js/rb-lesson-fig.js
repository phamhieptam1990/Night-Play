/* rb-lesson-fig.js - hình minh hoạ SVG trong thẻ bài học (đơn giản, đúng giải phẫu: lòng bàn tay áp mặt L và R, ngón cái đặt trên mặt F, ngón trỏ chạm mặt U).
 * API: figure(key) -> chuỗi <figure> hoặc ''. key: 'grip' (cách cầm khối), 'faces' (6 mặt + chiều xoay nhìn thẳng từ phía trước), 'prime' (R, R', R2), 'mid' (M E S).
 * Màu theo biến theme (currentColor + --tint-fill) nên đúng cả sáng/tối. */
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);
const LN = 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', ST = 'fill="none" ' + LN;
const HI = 'style="fill:var(--tint-fill,#0a84ff);fill-opacity:.55"';   // style (không phải thuộc tính fill) để var() có tác dụng; ST đã có fill="none" nên tay dùng LN
const txt = (x, y, s, sz, w) => '<text x="' + x + '" y="' + y + '" font-size="' + (sz || 11) + '" font-weight="' + (w || 700) + '" text-anchor="middle" fill="currentColor" font-family="inherit">' + s + '</text>';
const wrap = (vb, body, cap, label) => '<figure class="rb-fig" role="img" aria-label="' + label + '"><svg viewBox="' + vb + '" aria-hidden="true">' + body + '</svg><figcaption>' + cap + '</figcaption></figure>';

function grip() {
  const cube = '<rect x="80" y="52" width="80" height="80" rx="5" ' + LN + ' style="fill:var(--cell,#2c2c2e)"/><path d="M80 52l16-16h80l-16 16M160 52l16-16v80l-16 16" ' + ST + '/>';
  const lh = '<rect x="44" y="50" width="26" height="78" rx="13" ' + LN + ' ' + HI + '/><path d="M70 62h-10M70 78h-10M70 94h-10" ' + ST + '/>';
  const rh = '<rect x="170" y="50" width="26" height="78" rx="13" ' + LN + ' ' + HI + '/><path d="M170 62h10M170 78h10M170 94h10" ' + ST + '/>';
  const th = '<ellipse cx="100" cy="112" rx="7" ry="13" transform="rotate(-25 100 112)" ' + LN + ' ' + HI + '/><ellipse cx="140" cy="112" rx="7" ry="13" transform="rotate(25 140 112)" ' + LN + ' ' + HI + '/>';
  const ix = '<rect x="100" y="38" width="12" height="8" rx="4" ' + ST + '/><rect x="128" y="38" width="12" height="8" rx="4" ' + ST + '/>';
  const lb = txt(120, 98, 'F', 22) + txt(130, 30, 'U', 12) + txt(57, 144, 'L', 12) + txt(183, 144, 'R', 12);
  const note = txt(120, 12, tr('Nhìn từ phía bạn', 'Seen from your side'), 10, 500);
  return wrap('0 0 240 150', cube + lh + rh + th + ix + lb + note,
    tr('Hai lòng bàn tay áp hai bên (L, R), hai ngón cái đặt trên mặt trước F, hai ngón trỏ ở mặt trên U.', 'Palms on the sides (L, R), both thumbs on the front face F, index fingers on the top U.'),
    tr('Cách cầm khối Rubik bằng hai tay', 'How to hold the cube with two hands'));
}

function mini(ox, oy, hi, arrow, name, sub) {   // lưới 3x3 (ô 15px) nhìn thẳng từ phía trước, tô lớp xoay + mũi tên
  let g = '<g transform="translate(' + ox + ' ' + oy + ')">';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const on = hi === 'R' ? c === 2 : hi === 'L' ? c === 0 : hi === 'U' ? r === 0 : hi === 'D' ? r === 2 : 1;
    g += '<rect x="' + c * 15 + '" y="' + r * 15 + '" width="14" height="14" rx="2" fill="currentColor" fill-opacity="' + (on ? '.35' : '.1') + '"/>';
  }
  g += '<g ' + ST + ' stroke="var(--tint-ink,#0a84ff)" stroke-width="2.4">' + arrow + '</g>';
  return g + txt(22, 62, name, 13) + (sub ? txt(22, 74, sub, 8, 500) : '') + '</g>';
}
const CW = '<path d="M33 22a12 12 0 1 0 -3 10"/><path d="M34 14v9h-9"/>', CCW = '<path d="M11 22a12 12 0 1 1 3 10"/><path d="M10 14v9h9"/>';
const ARR = { R: '<path d="M52 40V6M47 11l5-6 5 6"/>', L: '<path d="M-7 6v34M-12 35l5 6 5-6"/>', U: '<path d="M0 -6h46M5 -11l-6 5 6 5"/>', D: '<path d="M0 52h46M41 47l6 5-6 5"/>' };

function faces() {
  const cells = [['R', 'R', ARR.R, ''], ['L', 'L', ARR.L, tr('dễ nhầm', 'easy to mix up')], ['U', 'U', ARR.U, ''], ['D', 'D', ARR.D, tr('dễ nhầm', 'easy to mix up')], ['F', 'F', CW, ''], ['B', 'B', CCW, tr('dễ nhầm', 'easy to mix up')]];
  const b = cells.map((c, i) => mini(18 + (i % 3) * 78 + (c[0] === 'R' ? -4 : 0), 14 + Math.floor(i / 3) * 88, c[1], c[2], c[0], c[3])).join('');
  return wrap('0 0 250 190', b, tr('Mọi mũi tên vẽ khi nhìn thẳng vào khối từ phía trước. B quay thuận khi đứng phía SAU, nên từ trước trông là ngược kim đồng hồ.',
    'All arrows are seen looking at the cube from the front. B is clockwise from BEHIND, so it looks anticlockwise from the front.'), tr('Chiều xoay của 6 mặt', 'Turn direction of the 6 faces'));
}

function prime() {
  const a = mini(10, 12, 'R', ARR.R, "R", tr('thuận', 'clockwise')), b = mini(90, 12, 'R', '<path d="M52 6v34M47 35l5 6 5-6"/>', "R'", tr('ngược', 'anticlockwise'));
  const c = mini(170, 12, 'R', '<path d="M52 40V6M47 11l5-6 5 6M60 6v34M55 35l5 6 5-6"/>', 'R2', tr('nửa vòng', 'half turn'));
  return wrap('0 0 250 100', a + b + c, tr("R' ngược lại R. R2 = hai lần R (chiều nào cũng như nhau).", "R' is the opposite of R. R2 = two R turns (either direction is the same)."),
    tr('R, R nháy, R2', 'R, R prime, R2'));
}

function mid() {
  const row = (y, name, d, sub) => '<rect x="20" y="' + y + '" width="132" height="22" rx="3" ' + HI + ' stroke="currentColor" stroke-width="1.5"/>' + txt(166, y + 16, name, 14) + txt(215, y + 16, sub, 9, 500) + (d || '');
  const b = row(14, 'U', '', tr('lớp trên', 'top')) + row(44, 'E', '', tr('lớp giữa ngang', 'middle (flat)')) + row(74, 'D', '', tr('lớp dưới', 'bottom')) +
    '<path d="M60 112v18M86 112v18" ' + ST + '/>' + txt(60, 142, 'L', 11) + txt(73, 142, 'M', 11) + txt(86, 142, 'R', 11) + txt(150, 128, 'S = ' + tr('lớp giữa F-B', 'middle F-B'), 10, 500);
  return wrap('0 0 250 150', b, tr('M giữa L và R (theo chiều L), E giữa U và D (theo chiều D), S giữa F và B (theo chiều F).', 'M sits between L and R (turns like L), E between U and D (like D), S between F and B (like F).'),
    tr('Các lớp giữa M, E, S', 'The middle slices M, E, S'));
}
const F = { grip, faces, prime, mid };
export const figure = (key) => (F[key] ? F[key]() : '');
