/* Cảnh nhạc riêng cho các thiên thể ngoài 6 hành tinh có sẵn của Tin học (cùng định dạng th-music-scenes.js, chỉ dữ liệu).
   Nạp sau th-music-scenes.js; bổ sung vào window.TH.musicScenes. Khoá: sun, moon, uranus, neptune, pluto, rock (tiểu hành tinh), titan, europa;
   cuối tệp ghi đè lab, t1-t6 của Tin học (chỉ trong trang Vũ Trụ) và cân độ to.
   Chống nhức tai: nốt giữ từ ~150 Hz trở lên, không sub/thump đều đều; đổi âm thì chạy scripts/vutru/check-loudness.js. */
(function () {
  var S = (window.TH.musicScenes = window.TH.musicScenes || {});
  /* Mặt Trời: drone ấm, dâng chậm, chuông thưa */
  S.sun = { name: "Mặt Trời", root: 73.4, bpm: 44, beats: 4, grid: 1, swing: 0.5,
    prog: [[0, 7, 12, 16], [-5, 2, 7, 11], [-3, 4, 9, 12], [-7, 0, 5, 9]],
    pad: { types: ["sawtooth", "triangle", "sine"], n: 3, vol: 0.08, lp: 900, att: 2.8, rel: 3, det: 8, oct: 1 },
    sub: { vol: 0.03, oct: 0 },
    bell: { p: 0.25, scale: [24, 28, 31, 36], vol: 0.04, len: 4, partial: 0.15 } };
  /* Mặt Trăng: yên tĩnh, piano thưa trong khoảng lặng */
  S.moon = { name: "Mặt Trăng", root: 123.5, bpm: 48, beats: 4, grid: 2, swing: 0.5,
    prog: [[0, 7, 10, 14], [-2, 5, 9, 12], [-5, 2, 7, 10], [-7, 0, 5, 9]],
    pad: { types: ["sine", "sine", "sine"], n: 3, vol: 0.06, lp: 900, att: 2.2, rel: 2.6, det: 5, oct: 1 },
    arp: { pat: [0, -1, -1, -1, 2, -1, -1, -1, 1, -1, -1, -1, 3, -1, -1, -1], oct: 1, type: "sine", vol: 0.1, lp: 2600, len: 2.6, att: 0.01, h2: 0.2 },
    bell: { p: 0.22, scale: [12, 14, 19, 21, 24], vol: 0.04, len: 3, partial: 0.15 } };
  /* Thiên Vương: băng giá, thủy tinh, lệch trục */
  S.uranus = { name: "Sao Thiên Vương", root: 138.6, bpm: 52, beats: 4, grid: 2, swing: 0.5,
    prog: [[0, 5, 10, 14], [-2, 3, 7, 12], [1, 6, 10, 15], [-4, 1, 5, 10]],
    pad: { types: ["sine", "triangle", "sine"], n: 3, vol: 0.07, lp: 900, att: 1.8, rel: 2.2, det: 10, oct: 1 },
    arp: { pat: [0, -1, 2, -1, 4, -1, 1, -1], oct: 1, type: "sine", vol: 0.05, lp: 2400, len: 0.9, att: 0.02 },
    bell: { p: 0.25, scale: [14, 17, 21, 24], vol: 0.03, len: 2.4, partial: 0.15 } };
  /* Hải Vương (cả Triton): sâu, sóng dài: hợp âm dâng rồi lặng hẳn giữa hai ô nhịp */
  S.neptune = { name: "Sao Hải Vương", root: 130.8, bpm: 40, beats: 4, grid: 1, swing: 0.5,
    prog: [[0, 7, 10, 15], [-4, 3, 7, 10], [-2, 5, 8, 12], [-7, 0, 3, 8]],
    pad: { types: ["triangle", "sine", "sine"], n: 3, vol: 0.08, lp: 900, att: 2.6, rel: 3.4, det: 6, oct: 1 },
    bell: { p: 0.2, scale: [19, 22, 26, 29], vol: 0.03, len: 2.8, partial: 0 } };
  /* Sao Diêm Vương (cả Charon, Eris, Haumea, Makemake): lạnh, xa, rất thưa */
  S.pluto = { name: "Sao Diêm Vương", root: 196, bpm: 36, beats: 4, grid: 1, swing: 0.5,
    prog: [[0, 3, 7, 10], [-5, -2, 2, 5], [-3, 0, 4, 7], [-7, -4, 0, 3]],
    pad: { types: ["sine", "sine", "sine"], n: 3, vol: 0.08, lp: 1100, att: 2.6, rel: 3.6, det: 5 },
    bell: { p: 0.18, scale: [12, 15, 19, 22], vol: 0.035, len: 2.8, partial: 0 } };
  /* Tiểu hành tinh / sao chổi nhỏ: lách tách, nhịp lơ lửng */
  S.rock = { name: "Tiểu hành tinh", root: 110, bpm: 64, beats: 4, grid: 2, swing: 0.58,
    prog: [[0, 7, 11, 14], [-3, 4, 7, 12], [2, 7, 9, 14], [-5, 2, 5, 9]],
    pad: { types: ["triangle", "sine"], n: 2, vol: 0.05, lp: 900, att: 1.4, rel: 1.6, det: 7, oct: 1 },
    arp: { pat: [0, -1, 2, -1, 1, -1, 3, -1], oct: 1, type: "triangle", vol: 0.06, lp: 2400, len: 0.5, att: 0.006 },
    hat: { pat: [0.6, 0, 0.3, 0.6, 0, 0.3, 0.6, 0], vol: 0.012 },
    bell: { p: 0.25, scale: [12, 16, 19, 23], vol: 0.035, len: 2.4, partial: 0.2 } };
  /* Titan: sương cam, ấm mờ, nhịp chậm lo-fi */
  S.titan = { name: "Titan", root: 82.4, bpm: 56, beats: 4, grid: 2, swing: 0.6,
    prog: [[0, 4, 7, 11], [-3, 0, 4, 9], [-5, -1, 2, 7], [-7, 0, 5, 9]],
    pad: { types: ["triangle", "sine", "sine"], n: 3, vol: 0.08, lp: 800, att: 1.8, rel: 2, det: 9, oct: 2 },
    bass: { pat: [0, -1, -1, -1, -1, -1, 0, -1], vol: 0.07, len: 1.2, oct: 1, type: "sine", lp: 500 },
    arp: { pat: [1, -1, 3, -1, 2, -1, -1, 0], oct: 2, type: "sine", vol: 0.06, lp: 1800, len: 1.4, att: 0.01 } };
  /* Europa: nước dưới lớp băng, giọt nhỏ vang */
  S.europa = { name: "Europa", root: 116.5, bpm: 50, beats: 4, grid: 2, swing: 0.5,
    prog: [[0, 7, 11, 14], [-2, 5, 9, 12], [-5, 2, 7, 11], [-7, 0, 4, 9]],
    pad: { types: ["sine", "sine", "sine"], n: 3, vol: 0.06, lp: 900, att: 2.4, rel: 2.8, det: 7, oct: 1 },
    arp: { pat: [0, -1, 2, -1, -1, 3, -1, 1], oct: 1, type: "sine", vol: 0.085, lp: 3400, len: 1.8, att: 0.006, h2: 0.25 },
    bell: { p: 0.3, scale: [12, 14, 19, 21], vol: 0.04, len: 2.8, partial: 0.2 } };

  /* Ghi đè cảnh của Tin học: bỏ sub/thump, nâng bè trầm, chuông ngắn hơn (giữ nguyên giai điệu, nhịp) */
  function tune(k, patch) {
    var src = S[k], out = {}, n;
    if (!src) return;
    for (n in src) out[n] = src[n];
    for (n in patch) {
      if (patch[n] === null) delete out[n];
      else if (typeof patch[n] === "object" && out[n]) out[n] = Object.assign({}, out[n], patch[n]);
      else out[n] = patch[n];
    }
    S[k] = out;
  }
  tune("lab", { root: 196, sub: null, pad: { vol: 0.1, att: 2.6, rel: 3.2 }, bell: { p: 0.35, len: 2.8, partial: 0.1 } });
  tune("t1", { root: 110, sub: null, thump: null, pad: { lp: 800 }, bell: { scale: [12, 15, 19, 22, 24], len: 3, partial: 0.15 } });
  tune("t2", { bass: { oct: 0 }, arp: { vol: 0.055 } });
  tune("t3", { bass: { oct: 0, vol: 0.07 }, pad: { types: ["sine", "sine", "sine"], oct: 1, lp: 900 }, bell: { len: 2.2 } });
  tune("t4", { kick: { f0: 160, f1: 90, vol: 0.14 }, bass: { oct: 1, vol: 0.09 } });
  tune("t5", { bass: { oct: 1, vol: 0.07 } });
  tune("t6", { bass: { oct: 0, vol: 0.07 }, arp: { h2: 0 }, bell: { len: 2, partial: 0.1 } });
  /* Cân độ to: mọi nơi ~ cùng một mức (đo bằng check-loudness.js) */
  var G = { lab: 1.14, t1: 0.66, t2: 1.2, t3: 1.32, t4: 1.31, t5: 1.22, t6: 2, sun: 1.7, moon: 1.62, uranus: 1.33, neptune: 1.46, pluto: 1.45, rock: 2.12, titan: 1.32, europa: 1.8 };
  for (var k in G) if (S[k]) S[k].gain = G[k];
})();
