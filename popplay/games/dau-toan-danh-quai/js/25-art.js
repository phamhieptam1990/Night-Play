"use strict";
/* Đấu Toán Đánh Quái — hình quái dễ thương (SVG 2D phong cách Pop: nét viền dày, mắt to có chấm sáng, bóng bóng). 5 dáng × 5 bảng màu, mỗi quái có 2 bộ mắt (thường / choáng khi trúng đòn). */
const MON_PAL = [["#7ED957", "#3FA34D", "#2a6b32"], ["#B98CFF", "#7440D6", "#43237f"], ["#FFA64D", "#E0690C", "#8a3f06"], ["#6EC7FF", "#2F86E8", "#1b4f94"], ["#FF86B3", "#E03D7D",
  "#8c1f4b"]];
const MON_NAME = { vi: ["Răng Cưa", "Máy Tính Nhỏ", "Pin Tròn", "Rô-bốt Hộp", "Đĩa Bay"], en: ["Cogsy", "Calcu", "Battie", "Boxbot", "Saucer"] };
const INK = "#34224d", SW = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const eyeO = (x, y, r) => '<g class="eo"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" ' + SW + '/><circle cx="' + (x + 2) + '" cy="' + (y + 2) + '" r="' + r * .55 +
  '" fill="' + INK + '"/><circle cx="' + (x + 5) + '" cy="' + (y - 3) + '" r="' + r * .2 + '" fill="#fff"/></g>';
const eyeX = (x, y, r) => '<g class="ex"><path d="M' + (x - r * .7) + " " + (y - r * .7) + "L" + (x + r * .7) + " " + (y + r * .7) + "M" + (x + r * .7) + " " + (y - r * .7) + "L" +
  (x - r * .7) + " " + (y + r * .7) + '" stroke="' + INK + '" stroke-width="6" stroke-linecap="round" fill="none"/></g>';
const eyes2 = (x1, x2, y, r) => eyeO(x1, y, r) + eyeO(x2, y, r) + eyeX(x1, y, r) + eyeX(x2, y, r);
const mouth = (x, y, w) => '<path class="mo" d="M' + (x - w) + " " + y + "Q" + x + " " + (y + w * .9) + " " + (x + w) + " " + y + '" fill="#7a1f3d" ' + SW + '/><path class="mx" d="M' +
  (x - w * .7) + " " + (y + 4) + "Q" + x + " " + (y - w * .5) + " " + (x + w * .7) + " " + (y + 4) + '" fill="none" ' + SW + "/>";
const shine = (x, y, rx, ry, rot) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (rot || -25) + " " + x + " " + y +
  ')" fill="#fff" opacity=".5"/>';
const blushes = (x1, x2, y) => '<ellipse cx="' + x1 + '" cy="' + y + '" rx="10" ry="6" fill="#ff7a9c" opacity=".6"/><ellipse cx="' + x2 + '" cy="' + y +
  '" rx="10" ry="6" fill="#ff7a9c" opacity=".6"/>';
/* Bộ quái MÁY MÓC SỐ HỌC (riêng của game này): bánh răng, máy tính, pin, robot hộp, đĩa bay. Mỗi con có dấu phép tính trên bụng. Quái level cao: to hơn, thêm sừng (tier 1), thêm lông mày dữ + khí đỏ (tier 2). */
const EYE = [[78, 122, 98], [78, 122, 66], [80, 120, 88], [74, 126, 92], [80, 120, 78]], OPS = ["+", "−", "×", "÷", "="];
const lab = (x, y, t, c) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="900" font-size="30" fill="' + c + '" stroke="' +
  INK + '" stroke-width="1.5" paint-order="stroke">' + t + "</text>";
const MON = [
  (a, b) => { let t = ""; for (let i = 0; i < 10; i++) t += '<rect x="82" y="22" width="36" height="34" rx="8" transform="rotate(' + i * 36 + ' 100 108)" fill="' + b + '" ' + SW + "/>";
return t + '<circle cx="100" cy="108" r="68" fill="' + a + '" ' + SW + '/><circle cx="100" cy="108" r="54" fill="none" stroke="' + b + '" stroke-width="4" opacity=".5"/>' + shine(66, 74, 18,
  9) + eyes2(78, 122, 98, 14) + blushes(56, 144, 124) + mouth(100, 128, 11) + lab(100, 168, "+", "#fff");
      },
(a, b) => '<rect x="38" y="26" width="124" height="150" rx="26" fill="' + a + '" ' + SW + '/><rect x="52" y="40" width="96" height="52" rx="12" fill="#e6fbff" ' + SW + "/>" + eyes2(78,
    122, 66, 11) + mouth(100, 84, 9) +
[0, 1, 2].map(i => [0, 1].map(k => '<circle cx="' + (68 + i * 32) + '" cy="' + (118 + k * 28) + '" r="10" fill="' + (i === 2 ? "#ffd23d" : b) + '" ' + SW + "/>").join("")).join("") +
      shine(52, 36, 12, 6) + blushes(46, 154, 100),
(a, b) => '<rect x="80" y="12" width="40" height="22" rx="7" fill="' + b + '" ' + SW + '/><rect x="46" y="28" width="108" height="150" rx="38" fill="' + a + '" ' + SW + '/>' + shine(66,
    52, 14, 8) + eyes2(80, 120, 88, 14) + blushes(60, 140, 112) + mouth(100, 116, 11) +
    '<path d="M108 128L88 156H102L94 178L118 146H104Z" fill="#ffe14d" ' + SW + "/>",
(a, b) => '<path d="M100 56V28" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="24" r="10" fill="#ff5a6e" ' + SW +
    '/><rect x="26" y="84" width="14" height="40" rx="6" fill="' + b + '" ' + SW + '/><rect x="160" y="84" width="14" height="40" rx="6" fill="' + b + '" ' + SW + '/>' +
'<rect x="38" y="56" width="124" height="104" rx="28" fill="' + a + '" ' + SW + '/><rect x="62" y="176" width="22" height="14" rx="5" fill="' + b + '" ' + SW +
      '/><rect x="116" y="176" width="22" height="14" rx="5" fill="' + b + '" ' + SW + '/><rect x="62" y="160" width="76" height="20" rx="7" fill="' + b + '" ' + SW + "/>" + shine(60, 76, 14, 7) +
      eyes2(74, 126, 92, 15) + blushes(54, 146, 118) + mouth(100, 126, 12),
(a, b) => '<path d="M44 108Q44 34 100 34Q156 34 156 108Z" fill="#dff6ff" opacity=".95" ' + SW + '/><ellipse cx="100" cy="112" rx="88" ry="30" fill="' + a + '" ' + SW + '/>' + [34, 70, 100,
    130, 166].map((x, i) => '<circle cx="' + x + '" cy="' + (118 + (i === 2 ? 6 : i % 2 ? 2 : 0)) + '" r="6" fill="' + (i % 2 ? "#ffe14d" : "#fff") + '" ' + SW + "/>").join("") +
shine(66, 56, 14, 8) + eyes2(80, 120, 78, 13) + mouth(100, 98, 9) + '<path d="M60 138L46 176M140 138L154 176" stroke="' + INK +
      '" stroke-width="8" stroke-linecap="round"/><path d="M62 140L50 172M138 140L150 172" stroke="' + b + '" stroke-width="4" stroke-linecap="round"/>'
];
function monsterSVG(kind, pal, tier) {
  const k = kind % MON.length, p = MON_PAL[pal % MON_PAL.length], e = EYE[k]; let x = MON[k](p[0], p[1]);
  if (tier >= 1) x = '<path d="M60 58L46 22L84 46ZM140 58L154 22L116 46Z" fill="#fff6c8" ' + SW + "/>" + x;
if (tier >= 2) x += '<path class="eo" d="M' + (e[0] - 16) + " " + (e[2] - 22) + "L" + (e[0] + 8) + " " + (e[2] - 15) + "M" + (e[1] + 16) + " " + (e[2] - 22) + "L" + (e[1] - 8) + " " +
    (e[2] - 15) + '" stroke="' + INK + '" stroke-width="7" stroke-linecap="round" fill="none"/>';
  return '<svg viewBox="-10 -10 220 220" aria-hidden="true" class="mon t' + tier + '">' + x + "</svg>";
}
const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C4 14.5 1.5 10.6 1.5 7.2A5.3 5.3 0 0 1 12 5.2 5.3 5.3 0 0 1 22.5 7.2C22.5 10.6 20 14.5 12 21Z" fill="#ff4d6d" stroke="#8c1f3a" stroke-width="2" stroke-linejoin="round"/><ellipse cx="7.6" cy="7.6" rx="2.2" ry="1.4" transform="rotate(-30 7.6 7.6)" fill="#fff" opacity=".7"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.3 5.6 20.8l1.6-7.1L1.8 8.9l7.2-.8z" fill="currentColor" stroke="#8a5a00" stroke-width="1.6" stroke-linejoin="round"/></svg>';
