/* Hành tinh trong: Sao Thủy, Sao Kim, Trái Đất, Sao Hỏa. Mỗi mục: base [sáng, giữa, tối]; atm = màu khí quyển; face = chi tiết bề mặt (cắt tròn);
   wob = lớp mây/dải được uốn bằng nhiễu; night = ánh đèn bên đêm (xoay theo hướng nắng cùng .pl-lit). Lắp ráp ở th-planets.js. */
(function () {
  var T = window.TH, P = (T.PLX = {});
  var pt = function (x, y, r, a) { var t = (a * Math.PI) / 180; return (x + r * Math.cos(t)).toFixed(1) + " " + (y + r * Math.sin(t)).toFixed(1); };
  var arc = function (x, y, r, a0, a1, col, op, w) { return '<path d="M' + pt(x, y, r, a0) + "A" + r + " " + r + " 0 0 1 " + pt(x, y, r, a1) + '" fill="none" stroke="' + col + '" stroke-opacity="' + op + '" stroke-width="' + (w || 1.2) + '" stroke-linecap="round"/>'; };
  /* hố va chạm: lòng hố tối, thành phía nắng (dưới-phải) sáng, thành phía bóng (trên-trái) đậm */
  P.crater = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#4a443c" fill-opacity=".36"/>' + arc(x, y, r, 190, 280, "#1d1914", 0.55, 1.4) + arc(x, y, r, 10, 100, "#fff", 0.5, 1.2); };
  P.band = function (y, hgt, col, op) { return '<rect x="12" y="' + y + '" width="96" height="' + hgt + '" fill="' + col + '" fill-opacity="' + (op || 1) + '"/>'; };
  P.ring = function (rx, ry, rot, w, col, op, front) {
    var d = "M" + (60 - rx) + " 60a" + rx + " " + ry + " 0 0 " + (front ? 0 : 1) + " " + rx * 2 + " 0";
    return '<path d="' + d + '" transform="rotate(' + rot + ' 60 60)" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-opacity="' + op + '"/>';
  };
  var C = P.crater, spots = function (a, col, op) { return a.map(function (s) { return '<ellipse cx="' + s[0] + '" cy="' + s[1] + '" rx="' + s[2] + '" ry="' + s[3] + '" fill="' + col + '" fill-opacity="' + op + '"/>'; }).join(""); };
  var swirl = function (d, col, op, w) { return '<path d="' + d + '" stroke="' + col + '" stroke-opacity="' + op + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"/>'; };
  var cont = function (d, f) { return '<path d="' + d + '" fill="' + f + '" stroke="#1f5a2a" stroke-opacity=".5" stroke-width=".8"/>'; };
  T.PLK = [
    { /* Sao Thủy: xám nâu cằn cỗi, hố chồng hố, bồn địa Caloris, tia sáng từ hố trẻ */
      base: ["#e6dfd3", "#a39a8c", "#4f493f"], atm: "#c9b8ff",
      face: spots([[40, 50, 18, 9], [76, 76, 20, 11], [52, 88, 14, 7]], "#3d372f", 0.18) + spots([[64, 40, 14, 7], [30, 76, 10, 6]], "#fff", 0.12) +
        '<g stroke="#fff" stroke-opacity=".3" stroke-width="1" stroke-linecap="round"><path d="M46 78l-12 8M46 78l-6 14M46 78l12 10M46 78l-16-2M46 78l14-12M46 78l-2-16"/></g>' +
        '<circle cx="72" cy="52" r="15" fill="#6d655a" fill-opacity=".28"/><circle cx="72" cy="52" r="15" fill="none" stroke="#2b2620" stroke-opacity=".4" stroke-width="1.5"/><circle cx="72" cy="52" r="9" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1"/>' +
        C(46, 78, 6) + C(32, 56, 7) + C(86, 80, 8) + C(60, 92, 5) + C(62, 70, 4) + C(90, 62, 4) + C(54, 40, 5) + C(38, 90, 3.5) + C(78, 34, 3.5) + C(24, 70, 3) + C(98, 50, 3) + C(70, 82, 2.5) + C(48, 62, 2.5) },
    { /* Sao Kim: biển mây axit vàng cuộn xoáy, chữ Y quanh xích đạo, xoáy cực */
      base: ["#fff4cc", "#ebc065", "#a8661f"], atm: "#fff0b0",
      face: spots([[44, 40, 24, 8], [70, 66, 26, 9], [50, 90, 22, 7]], "#fff", 0.28) + spots([[74, 38, 18, 6], [38, 72, 20, 7]], "#9a5a18", 0.22),
      wob: swirl("M14 44c18-12 34 10 60-2s24 4 36-4", "#fff8e0", 0.6, 8) + swirl("M14 62c22 10 38-12 64 0s22-2 32 4", "#b8782c", 0.45, 7) + swirl("M16 78c20-8 36 8 62-2s24 2 30-4", "#fff4cc", 0.55, 8) +
        swirl("M18 96c22-6 40 6 60-2", "#c88a38", 0.4, 6) + swirl("M16 28c18 6 36-6 56 2", "#fff", 0.45, 6) + swirl("M30 54l16 6 16-6M62 60l14 10 12-4", "#8f5416", 0.4, 3.5) +
        swirl("M52 24c6-4 14-2 16 4s-2 10-8 10-12-4-10-10", "#fff", 0.5, 2.5) },
    { /* Trái Đất: đại dương nhiều tầng, lục địa + sa mạc, băng cực, mây xoáy, đèn thành phố bên đêm */
      base: ["#63bcff", "#1d6bd0", "#08285f"], atm: "#8fd6ff",
      face: spots([[34, 54, 18, 14], [70, 56, 26, 16], [60, 80, 18, 12]], "#6fd8ee", 0.22) +
        cont("M22 38c6-6 15-6 19-1 3 3-1 7-5 8-4 1-8 3-9 8-3-3-6-9-5-15z", "#58a64a") + cont("M30 60c4-3 10-2 12 2 2 4 0 8 0 11-1 5-3 9-6 12-2 1-4 0-4-3 0-5-2-9-2-13 0-4 0-7 0-9z", "#4c9a40") +
        cont("M60 40c4-3 10-3 13 0-3 4-9 4-13 0z", "#6aae52") + cont("M60 50c5-4 13-3 16 1 3 3 9 4 12 8-2 4-7 5-9 9-2 5-1 11-5 15-3 3-7 1-8-3-1-5-4-8-5-13-1-5-3-9-1-17z", "#5aa046") +
        cont("M76 40c6-4 15-3 20 3 1 4-2 6-6 6-5 0-10-2-14-9z", "#74a84a") + cont("M92 76c4-2 8 0 8 4s-4 5-7 3-2-5-1-7z", "#5aa046") +
        '<path d="M66 54c4-2 9-1 11 3-2 4-7 5-10 3z" fill="#d6b86e" fill-opacity=".9"/><path d="M74 62c3-1 6 0 7 3-3 2-6 2-8 0z" fill="#c9a45a" fill-opacity=".7"/>' +
        '<ellipse cx="60" cy="20" rx="14" ry="3.200" fill="#fff" fill-opacity=".92"/><ellipse cx="60" cy="101" rx="12" ry="3" fill="#fff" fill-opacity=".85"/>',
      wob: swirl("M26 46q12-8 24 0", "#fff", 0.55, 4) + swirl("M64 32q14-6 24 4", "#fff", 0.5, 3.5) + swirl("M32 76q16 8 32-2", "#fff", 0.55, 4) + swirl("M70 84q12 2 20-8", "#fff", 0.5, 3.5) +
        swirl("M46 90q10 4 20 0", "#fff", 0.45, 3) + swirl("M78 56q8-4 16 2", "#fff", 0.45, 3) + swirl("M20 62q6-4 12 0", "#fff", 0.4, 3) +
        '<path d="M40 66c-6-6 2-14 10-12 8 2 8 10 2 12" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.600" stroke-linecap="round"/>',
      night: '<g fill="#ffd27a"><circle cx="82" cy="72" r="1.200"/><circle cx="88" cy="66" r="1"/><circle cx="76" cy="78" r="1.100"/><circle cx="86" cy="80" r="1"/><circle cx="92" cy="74" r=".9"/><circle cx="72" cy="84" r="1"/>' +
        '<circle cx="80" cy="86" r=".9"/><circle cx="68" cy="74" r="1"/><circle cx="90" cy="58" r=".9"/><circle cx="84" cy="90" r="1"/></g><g class="pl-glow" fill="#ffb84a" fill-opacity=".28"><circle cx="82" cy="73" r="5"/><circle cx="76" cy="80" r="4.500"/><circle cx="88" cy="68" r="4"/><circle cx="70" cy="76" r="3.600"/></g>' },
    { /* Sao Hỏa: sa mạc gỉ sắt, núi lửa Olympus, hẻm Valles Marineris, mũ băng cực, bão bụi */
      base: ["#f6a06a", "#c9531f", "#5e1f0b"], atm: "#ffb88a",
      face: spots([[44, 60, 20, 9], [74, 72, 16, 10]], "#4a1608", 0.34) + spots([[62, 38, 22, 8], [50, 88, 20, 7]], "#ffc99a", 0.2) +
        '<path d="M30 66c10-3 22-1 34 4" stroke="#3a0f05" stroke-opacity=".6" stroke-width="3.600" fill="none" stroke-linecap="round"/><path d="M30 64c10-3 22-1 34 4" stroke="#ffd0a0" stroke-opacity=".35" stroke-width="1" fill="none"/>' +
        '<circle cx="38" cy="46" r="8" fill="#e9915e"/><circle cx="38" cy="46" r="8" fill="none" stroke="#3a0f05" stroke-opacity=".45" stroke-width="1.2"/><circle cx="38" cy="46" r="4.500" fill="#c4592a"/><circle cx="38" cy="46" r="2" fill="#4a1608" fill-opacity=".5"/>' +
        C(80, 52, 6) + C(66, 88, 5) + C(88, 70, 4) + C(54, 52, 3.500) + C(92, 44, 3) +
        '<ellipse cx="60" cy="20" rx="13" ry="3.600" fill="#fff" fill-opacity=".93"/><ellipse cx="60" cy="101" rx="9" ry="2.400" fill="#fff" fill-opacity=".8"/>',
      wob: swirl("M20 84c14 6 28 4 44-2", "#ffd2a8", 0.5, 4) + swirl("M64 30c10-4 22-2 32 4", "#ffd2a8", 0.4, 3.500) + swirl("M24 56c8-5 16-4 22 0", "#5a1d0e", 0.3, 5) },
  ];
})();
