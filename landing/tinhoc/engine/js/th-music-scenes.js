/* Cảnh âm thanh cho nhạc nền Tin học (chỉ dữ liệu). Mỗi cảnh: root (Hz), bpm, beats/ô nhịp, grid = bước mỗi phách, swing,
   prog = vòng hợp âm (nửa cung từ root), và các tầng: pad / sub / bass / arp / bell / kick / hat / thump. Mẫu (pat) lặp theo ô nhịp.
   Khoá cảnh: "lab" (bản đồ vũ trụ) và "t1".."t6" (6 chủ đề lớp 10). Đọc bởi th-music-synth.js. */
(function () {
  var S = {};
  S.lab = {
    name: "Vũ trụ", root: 98, bpm: 46, beats: 4, grid: 1, swing: 0.5, gain: 1,
    prog: [[0, 7, 11, 14], [-5, 2, 6, 9], [-3, 4, 7, 11], [-7, 0, 4, 7]],
    pad: { types: ["sine", "triangle", "sine"], n: 3, vol: 0.17, lp: 1100, att: 2.4, rel: 2.6, det: 6 },
    sub: { vol: 0.16, oct: 0 },
    bell: { p: 0.5, scale: [12, 14, 16, 19, 21, 23, 26, 28], vol: 0.05, len: 4.5, partial: 0.3 },
  };
  /* Sao Thủy: ambient trầm, huyền bí, thỉnh thoảng một nhịp "hố va chạm" thấp */
  S.t1 = {
    name: "Sao Thủy", root: 55, bpm: 40, beats: 4, grid: 1, swing: 0.5, gain: 1,
    prog: [[0, 7, 12, 15], [-4, 3, 7, 12], [1, 8, 12, 17], [-2, 5, 8, 12]],
    pad: { types: ["triangle", "sine", "sine"], n: 3, vol: 0.2, lp: 420, att: 3.2, rel: 3.2, det: 9, oct: 1 },
    sub: { vol: 0.2, oct: 0 },
    thump: { p: 0.3, vol: 0.4, f0: 95, f1: 30, len: 2.4 },
    bell: { p: 0.14, scale: [24, 27, 31, 34, 36, 37], vol: 0.05, len: 6, partial: 0.4 },
  };
  /* Sao Kim: xung điện tử nhịp mạng, arpeggio sáng */
  S.t2 = {
    name: "Sao Kim", root: 130.8, bpm: 100, beats: 4, grid: 4, swing: 0.5, gain: 1.5,
    prog: [[0, 4, 7, 14], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 4]],
    pad: { types: ["sine", "triangle"], n: 2, vol: 0.09, lp: 1500, att: 0.5, rel: 0.7, det: 5 },
    bass: { pat: [0, -1, 0, -1, 0, -1, 1, -1, 0, -1, 0, -1, 0, -1, 1, -1], vol: 0.15, len: 0.2, oct: -1, type: "triangle", lp: 500 },
    arp: { pat: [0, 2, 1, 3, 2, 3, 1, 2, 0, 2, 1, 3, 2, 3, 4, 2], oct: 1, type: "triangle", vol: 0.075, lp: 3600, len: 0.24, att: 0.006, lfo: 0.3, lfoT: 14 },
    hat: { pat: [0, 0, 1, 0], vol: 0.03 },
  };
  /* Trái Đất: ấm áp, hoà âm trang nghiêm kiểu piano */
  S.t3 = {
    name: "Trái Đất", root: 146.8, bpm: 60, beats: 4, grid: 2, swing: 0.5, gain: 1.6,
    prog: [[0, 7, 12, 16], [-3, 0, 4, 7], [-7, -3, 0, 5], [-5, -1, 2, 7], [0, 7, 12, 16], [-3, 0, 4, 7], [-10, -7, -3, 0], [-5, -1, 2, 7]],
    pad: { types: ["sine", "sine", "triangle"], n: 3, vol: 0.075, lp: 700, att: 1.6, rel: 1.8, det: 4 },
    bass: { pat: [0, -1, -1, -1, 0, -1, -1, -1], vol: 0.14, len: 1.8, oct: -1, type: "triangle", lp: 450 },
    arp: { pat: [0, 1, 2, 3, 2, 1, 2, -1], oct: 0, type: "sine", vol: 0.1, lp: 2600, len: 2.4, att: 0.008, h2: 0.3 },
    bell: { p: 0.3, scale: [12, 14, 16, 19, 21, 24], vol: 0.055, len: 2.6, partial: 0.18 },
  };
  /* Sao Hỏa: lo-fi hơi swing, pluck nhiều màu, trống nhẹ */
  S.t4 = {
    name: "Sao Hỏa", root: 87.3, bpm: 78, beats: 4, grid: 2, swing: 0.62, gain: 1.6,
    prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]],
    pad: { types: ["triangle", "triangle", "sine"], n: 3, vol: 0.07, lp: 650, att: 0.9, rel: 1.2, det: 12, oct: 1 },
    bass: { pat: [0, -1, -1, -1, 0, -1, 1, -1], vol: 0.15, len: 0.7, oct: 0, type: "sine", lp: 400 },
    arp: { pat: [2, -1, 1, 3, -1, 2, -1, 1], oct: 1, type: "sawtooth", vol: 0.045, lp: 1700, len: 0.55, att: 0.006 },
    kick: { pat: [1, 0, 0, 1, 1, 0, 0, 0], vol: 0.25, f0: 120, f1: 45, len: 0.3 },
    hat: { pat: [1, 0.5, 1, 0.5, 1, 0.5, 1, 0.5], vol: 0.025 },
    bell: { p: 0.15, scale: [12, 14, 16, 19, 21, 24], vol: 0.05, len: 2.5, partial: 0.3 },
  };
  /* Sao Mộc: arpeggio code đều, synth chill để tập trung */
  S.t5 = {
    name: "Sao Mộc", root: 110, bpm: 92, beats: 4, grid: 2, swing: 0.5, gain: 1.5,
    prog: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 7]],
    pad: { types: ["triangle", "sine", "sine"], n: 3, vol: 0.08, lp: 600, att: 1.1, rel: 1.3, det: 7, oct: 1 },
    bass: { pat: [0, -1, 0, -1, 0, -1, 0, -1], vol: 0.12, len: 0.5, oct: 0, type: "sine", lp: 350 },
    arp: { pat: [0, 1, 2, 3, 2, 1, 2, 3], oct: 1, type: "sawtooth", vol: 0.045, lp: 1400, len: 0.34, att: 0.01, lfo: 0.55, lfoT: 24 },
  };
  /* Sao Thổ: truyền cảm hứng, hợp âm sáng dâng dần (swell 8 ô nhịp) */
  S.t6 = {
    name: "Sao Thổ", root: 130.8, bpm: 72, beats: 4, grid: 2, swing: 0.5, gain: 2.2, swell: 8,
    prog: [[0, 7, 12, 16], [-5, 2, 7, 11], [-3, 0, 4, 7], [-7, 0, 5, 9], [0, 7, 12, 16], [-5, 2, 7, 11], [-7, 0, 5, 9], [-5, 0, 2, 7]],
    pad: { types: ["sawtooth", "triangle", "sine"], n: 3, vol: 0.065, lp: 1000, att: 1.3, rel: 1.6, det: 7 },
    bass: { pat: [0, -1, -1, -1, 0, -1, -1, -1], vol: 0.12, len: 1.4, oct: -1, type: "triangle", lp: 420 },
    arp: { pat: [0, 1, 2, 3, 4, 5, 6, 7], oct: 0, type: "triangle", vol: 0.065, lp: 3000, len: 0.85, att: 0.01, h2: 0.25 },
    bell: { p: 0.35, scale: [12, 14, 16, 19, 21, 24, 26, 28], vol: 0.045, len: 3, partial: 0.25 },
  };
  window.TH.musicScenes = S;
})();
