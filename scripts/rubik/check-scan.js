// Kiểm bộ phân loại màu quét camera: khối xáo ngẫu nhiên, ánh sáng thường/vàng/webcam tối. Chạy: node scripts/rubik/check-scan.js
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var S = require(root + 'rb-state.js'), SC = require(root + 'rb-scan-color.js'), V = require(root + 'rb-validate.js');
var bad = 0, FACES = 'URFDLB';
var BASE = { U: [235, 235, 230], D: [240, 210, 30], F: [0, 155, 72], B: [0, 70, 173], R: [185, 18, 32], L: [255, 100, 0] };
var seed = 7; function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
function gauss() { return (rnd() + rnd() + rnd() + rnd() - 2) * 1.7; }
function fail(m) { bad++; if (bad < 15) console.log('✗ ' + m); }
// hướng ô
[['F', 'U', 18], ['R', 'U', 9], ['B', 'U', 45], ['L', 'U', 36], ['D', 'F', 27], ['U', 'B', 0]].forEach(function (t) {
  var m = SC.cellIndexMap(t[0], t[1]); if (m[0] !== t[2] || m.slice().sort(function (a, b) { return a - b; }).join() !== Array.from({ length: 9 }, function (_, k) { return FACES.indexOf(t[0]) * 9 + k; }).join()) fail('cellIndexMap ' + t[0] + ' ' + m);
});
var CONDS = {
  'thường': { tint: [1, 1, 1], gain: 1, noise: 6, face: 0.15 },
  'đèn vàng': { tint: [1, 0.86, 0.58], gain: 0.9, noise: 7, face: 0.2 },
  'webcam 640x480 tối + vàng': { tint: [1, 0.88, 0.62], gain: 0.5, noise: 6, face: 0.2 },
  'ngoài nắng chói': { tint: [1, 1, 0.95], gain: 1.25, noise: 8, face: 0.15 }
};
Object.keys(CONDS).forEach(function (name) {
  var C = CONDS[name], wrong = 0, cubes = 0, wrongCubes = 0, n;
  for (n = 0; n < 60; n++) {
    var st = S.applySeq(S.SOLVED, S.scramble(25 + (n % 5), rnd).join(' ')), rgb = new Array(54);
    FACES.split('').forEach(function (f) {
      var fg = 1 + (rnd() * 2 - 1) * C.face, map = SC.cellIndexMap(f), cam = [], i;
      for (i = 0; i < 9; i++) {   // ảnh camera: ô i, màu thật = chữ cái của ô Kociemba tương ứng
        var b = BASE[st.charAt(map[i])], p = [0, 1, 2].map(function (k) { return Math.max(0, Math.min(255, 255 * Math.pow(b[k] * C.tint[k] * C.gain * fg / 255, 0.95) + gauss() * C.noise)); });
        rgb[map[i]] = p;
      }
    });
    var r = SC.classify(rgb), w = 0; for (var i = 0; i < 54; i++) if (r.letters[i] !== st[i]) w++;
    if (process.env.DBG) for (var q = 0; q < 54; q++) if (r.letters[q] !== st[q]) console.log(st[q] + '->' + r.letters[q]);
    wrong += w; cubes++; if (w) wrongCubes++;
  }
  console.log((wrongCubes ? '✗ ' : '✓ ') + name + ': ' + (cubes - wrongCubes) + '/' + cubes + ' khối đúng 54/54, ' + wrong + ' ô sai'); if (wrongCubes) bad++;
});
console.log(bad ? '✗ có lỗi' : '✓ quét màu đạt'); process.exit(bad ? 1 : 0);
