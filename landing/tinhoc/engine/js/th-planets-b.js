/* Hành tinh ngoài: Sao Mộc, Sao Thổ, Thiên Vương, Hải Vương (nối tiếp T.PLK của th-planets-a.js). */
(function () {
  var T = window.TH, P = T.PLX, R = P.ring, B = P.band;
  var s = function (d, col, op, w) { return '<path d="' + d + '" stroke="' + col + '" stroke-opacity="' + op + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"/>'; };
  var oval = function (x, y, rx, ry, f, o) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" fill-opacity="' + (o || 1) + '"/>'; };
  T.PLK.push(
    { /* Sao Mộc: dải mây nâu-kem sọc nhiều tầng, Vết Đỏ khổng lồ có xoáy, bão trắng, vùng cực tối */
      base: ["#f6e8c8", "#cf9a62", "#6a3f22"], atm: "#ffe2b4",
      wob: B(24, 8, "#f4e6c8") + B(32, 7, "#b8723f") + B(39, 6, "#ecd7ad") + B(45, 8, "#8e5230") + B(53, 7, "#f0dcb4") + B(60, 6, "#c88650") + B(66, 9, "#e8cfa2") + B(75, 7, "#a0603a") + B(82, 7, "#efdcb8") + B(89, 9, "#b87a4a") + B(98, 8, "#7a4a2c"),
      top: oval(60, 17, 40, 9, "#3a2414", 0.3) + oval(60, 104, 40, 9, "#3a2414", 0.3) + s("M20 55h82", "#fff", 0.2, 1.200) + s("M20 69h82", "#4a2a14", 0.22, 1.200) +
        oval(74, 71, 14, 8, "#b9472b") + '<ellipse cx="74" cy="71" rx="14" ry="8" fill="none" stroke="#f4dfc0" stroke-opacity=".7" stroke-width="1.600"/><ellipse cx="74" cy="71" rx="8.500" ry="4.800" fill="#d4663a"/>' +
        '<ellipse cx="74" cy="71" rx="4" ry="2.200" fill="#8c2a1a" fill-opacity=".7"/>' + s("M58 62c8-4 24-4 32 0M58 80c8 4 24 4 32 0", "#f4e6c8", 0.5, 2.200) + oval(40, 58, 5, 2.800, "#fff", 0.8) + oval(50, 87, 3.500, 2, "#fff", 0.7) + oval(30, 78, 3, 1.800, "#fff", 0.6) },
    { /* Sao Thổ: vàng nhạt dịu, vành đai nhiều lớp có khe Cassini, bóng vành in lên thân */
      base: ["#f8ebc0", "#d8bb7e", "#85683a"], atm: "#fff0c0",
      face: B(30, 7, "#fff4d0", 0.5) + B(42, 6, "#b8975a", 0.35) + B(52, 8, "#f4e4b4", 0.45) + B(64, 9, "#c0a064", 0.4) + B(78, 7, "#efdba6", 0.45) + B(90, 8, "#a4854c", 0.4) + oval(60, 17, 38, 8, "#4a3a1a", 0.22) +
        '<ellipse cx="60" cy="64" rx="43" ry="9" transform="rotate(-20 60 64)" fill="#2a1d08" fill-opacity=".34"/>',
      back: R(60, 15, -20, 4.500, "#cdb78a", 0.9) + R(52, 13, -20, 2, "#26180a", 0.5) + R(48, 12, -20, 7, "#f0ddb0", 0.95) + R(41, 10, -20, 4, "#b8a278", 0.8) + R(36, 9, -20, 2, "#d8c392", 0.5),
      front: R(60, 15, -20, 4.500, "#cdb78a", 0.98, 1) + R(52, 13, -20, 2, "#26180a", 0.5, 1) + R(48, 12, -20, 7, "#f0ddb0", 1, 1) + R(41, 10, -20, 4, "#b8a278", 0.9, 1) + R(36, 9, -20, 2, "#d8c392", 0.55, 1), noOrb: 1 },
    { /* Thiên Vương: băng-metan xanh ngọc láng mịn, mũ cực sáng, vành mảnh dựng đứng (trục nghiêng) */
      base: ["#e6fffb", "#8fdddc", "#3a8fa6"], atm: "#c8fbff",
      face: B(34, 6, "#fff", 0.18) + B(46, 5, "#3c9bb0", 0.16) + B(58, 6, "#fff", 0.2) + B(70, 5, "#3c9bb0", 0.14) + B(84, 7, "#fff", 0.14) + oval(60, 21, 22, 7, "#fff", 0.45) + oval(52, 56, 22, 10, "#fff", 0.16) + oval(78, 76, 18, 8, "#2a8196", 0.14),
      back: R(54, 6, 78, 2, "#d5f3f5", 0.6) + R(47, 5, 78, 1.200, "#d5f3f5", 0.45), front: R(54, 6, 78, 2, "#d5f3f5", 0.85, 1) + R(47, 5, 78, 1.200, "#d5f3f5", 0.6, 1) },
    { /* Hải Vương: xanh chàm đậm, Vết Tối Lớn, mây ti trắng kéo vệt, dải gió */
      base: ["#7ca2ff", "#2f55d6", "#0b1668"], atm: "#8fb0ff",
      face: B(30, 7, "#0a1a70", 0.2) + B(46, 8, "#9fbaff", 0.14) + B(66, 8, "#0a1a70", 0.22) + B(86, 7, "#9fbaff", 0.12) + oval(44, 62, 11, 6.500, "#07104e", 0.7) + '<ellipse cx="44" cy="62" rx="11" ry="6.500" fill="none" stroke="#a8c0ff" stroke-opacity=".55" stroke-width="1.200"/>' +
        oval(46, 60, 5, 2.600, "#1b2d9a", 0.7) + s("M62 46q12-6 28 0M58 52q10-3 20 0M70 84q12 4 22-2M30 84q10 4 22 0M24 40q10-4 18 0", "#f2f6ff", 0.7, 2.400) + s("M20 52h82", "#fff", 0.15, 1.200) },
  );
})();
