/* Cảnh nhạc riêng cho các thiên thể ngoài 6 hành tinh có sẵn của Tin học (cùng định dạng th-music-scenes.js, chỉ dữ liệu).
   Nạp sau th-music-scenes.js; bổ sung vào window.TH.musicScenes. Khoá: sun, moon, uranus, neptune, pluto, rock (tiểu hành tinh), titan, europa. */
(function () {
  var S = (window.TH.musicScenes = window.TH.musicScenes || {});
  /* Mặt Trời: drone ấm, dâng chậm, chuông thưa */
  S.sun = { name: "Mặt Trời", root: 73.4, bpm: 44, beats: 4, grid: 1, swing: 0.5, gain: 1.7,
    prog: [[0, 7, 12, 16], [-5, 2, 7, 11], [-3, 4, 9, 12], [-7, 0, 5, 9]],
    pad: { types: ["sawtooth", "triangle", "sine"], n: 3, vol: 0.09, lp: 900, att: 2.8, rel: 3, det: 8 },
    sub: { vol: 0.18, oct: 0 },
    bell: { p: 0.25, scale: [12, 16, 19, 24, 28], vol: 0.045, len: 5, partial: 0.2 } };
  /* Mặt Trăng: yên tĩnh, piano thưa trong khoảng lặng */
  S.moon = { name: "Mặt Trăng", root: 123.5, bpm: 48, beats: 4, grid: 2, swing: 0.5, gain: 1.7,
    prog: [[0, 7, 10, 14], [-2, 5, 9, 12], [-5, 2, 7, 10], [-7, 0, 5, 9]],
    pad: { types: ["sine", "sine", "triangle"], n: 3, vol: 0.07, lp: 600, att: 2.2, rel: 2.6, det: 5 },
    arp: { pat: [0, -1, -1, -1, 2, -1, -1, -1, 1, -1, -1, -1, 3, -1, -1, -1], oct: 1, type: "sine", vol: 0.1, lp: 2600, len: 3, att: 0.01, h2: 0.3 },
    bell: { p: 0.22, scale: [12, 14, 19, 21, 24], vol: 0.05, len: 4, partial: 0.15 } };
  /* Thiên Vương: băng giá, thủy tinh, lệch trục */
  S.uranus = { name: "Sao Thiên Vương", root: 138.6, bpm: 52, beats: 4, grid: 2, swing: 0.5, gain: 1.7,
    prog: [[0, 5, 10, 14], [-2, 3, 7, 12], [1, 6, 10, 15], [-4, 1, 5, 10]],
    pad: { types: ["sine", "triangle", "sine"], n: 3, vol: 0.07, lp: 1500, att: 1.8, rel: 2.2, det: 10, oct: 1 },
    arp: { pat: [0, 1, 2, 3, 4, 3, 2, 1], oct: 1, type: "sine", vol: 0.065, lp: 4200, len: 1.2, att: 0.008, h2: 0.4 },
    bell: { p: 0.4, scale: [14, 17, 21, 24, 26, 29], vol: 0.05, len: 4, partial: 0.5 } };
  /* Hải Vương: sâu thẳm, sóng dài, gió lạnh */
  S.neptune = { name: "Sao Hải Vương", root: 65.4, bpm: 42, beats: 4, grid: 1, swing: 0.5, gain: 1.8,
    prog: [[0, 7, 10, 15], [-4, 3, 7, 10], [-2, 5, 8, 12], [-7, 0, 3, 8]],
    pad: { types: ["sawtooth", "sine", "sine"], n: 3, vol: 0.1, lp: 520, att: 3.4, rel: 3.4, det: 11, oct: 1 },
    sub: { vol: 0.2, oct: 0 },
    thump: { p: 0.22, vol: 0.35, f0: 80, f1: 28, len: 2.8 },
    bell: { p: 0.2, scale: [19, 22, 26, 29], vol: 0.04, len: 6, partial: 0.3 } };
  /* Sao Diêm Vương: lạnh lẽo, xa xăm, rất thưa */
  S.pluto = { name: "Sao Diêm Vương", root: 98, bpm: 38, beats: 4, grid: 1, swing: 0.5, gain: 1.8,
    prog: [[0, 3, 7, 10], [-5, -2, 2, 5], [-3, 0, 4, 7], [-7, -4, 0, 3]],
    pad: { types: ["sine", "sine", "triangle"], n: 3, vol: 0.08, lp: 700, att: 3.6, rel: 3.6, det: 6 },
    sub: { vol: 0.12, oct: 0 },
    bell: { p: 0.16, scale: [15, 19, 22, 27], vol: 0.05, len: 6.5, partial: 0.35 } };
  /* Tiểu hành tinh / sao chổi nhỏ: lách tách, nhịp lơ lửng */
  S.rock = { name: "Tiểu hành tinh", root: 110, bpm: 64, beats: 4, grid: 2, swing: 0.58, gain: 1.7,
    prog: [[0, 7, 11, 14], [-3, 4, 7, 12], [2, 7, 9, 14], [-5, 2, 5, 9]],
    pad: { types: ["triangle", "sine"], n: 2, vol: 0.06, lp: 800, att: 1.4, rel: 1.6, det: 7 },
    arp: { pat: [0, -1, 2, -1, 1, -1, 3, -1], oct: 1, type: "triangle", vol: 0.06, lp: 2400, len: 0.5, att: 0.006 },
    hat: { pat: [0.6, 0, 0.3, 0.6, 0, 0.3, 0.6, 0], vol: 0.02 },
    bell: { p: 0.25, scale: [12, 16, 19, 23, 26], vol: 0.045, len: 3, partial: 0.3 } };
  /* Titan: sương cam, ấm mờ, nhịp chậm lo-fi */
  S.titan = { name: "Titan", root: 82.4, bpm: 56, beats: 4, grid: 2, swing: 0.6, gain: 1.7,
    prog: [[0, 4, 7, 11], [-3, 0, 4, 9], [-5, -1, 2, 7], [-7, 0, 5, 9]],
    pad: { types: ["triangle", "sine", "sine"], n: 3, vol: 0.08, lp: 560, att: 1.8, rel: 2, det: 9, oct: 1 },
    bass: { pat: [0, -1, -1, -1, -1, -1, 0, -1], vol: 0.13, len: 1.2, oct: -1, type: "sine", lp: 350 },
    arp: { pat: [1, -1, 3, -1, 2, -1, -1, 0], oct: 1, type: "sine", vol: 0.075, lp: 1800, len: 1.4, att: 0.01, h2: 0.2 } };
  /* Europa: nước dưới lớp băng, giọt nhỏ vang */
  S.europa = { name: "Europa", root: 116.5, bpm: 50, beats: 4, grid: 2, swing: 0.5, gain: 1.7,
    prog: [[0, 7, 11, 14], [-2, 5, 9, 12], [-5, 2, 7, 11], [-7, 0, 4, 9]],
    pad: { types: ["sine", "sine", "triangle"], n: 3, vol: 0.07, lp: 900, att: 2.4, rel: 2.8, det: 7 },
    arp: { pat: [0, -1, 2, -1, -1, 3, -1, 1], oct: 1, type: "sine", vol: 0.085, lp: 3400, len: 2.2, att: 0.006, h2: 0.5 },
    bell: { p: 0.35, scale: [12, 14, 19, 21, 26], vol: 0.05, len: 4.5, partial: 0.45 } };
})();
