/* Sinh hình bước "Học" b22-b25 lớp 10 (toa tàu cho danh sách, chuỗi hạt cho xâu; 3D mềm tự vẽ). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-9.js */
const fs = require("fs"), path = require("path");
const TH = path.join(__dirname, "../../landing/tinhoc");
const C = {
  blue: ["#a6dcff", "#4cb2fa", "#2878bd"], navy: ["#86adca", "#4f7f9f", "#2f5a78"], warm: ["#fff0b0", "#ffc24d", "#e08f1c"],
  ivory: ["#ffffff", "#e3ebff", "#b4c4ec"], teal: ["#9ff7ee", "#35d0c2", "#1a8f8c"], rose: ["#ffc9d6", "#f4799a", "#c04570"], vio: ["#e0d4ff", "#a78bf5", "#6a4bc4"],
};
const INK = "#0f2c42", f = (n) => +n.toFixed(1);
const grad = (col) => `<radialGradient id="g${col.slice(1)}"><stop offset="0" stop-color="${col}" stop-opacity=".5"/><stop offset=".6" stop-color="${col}" stop-opacity=".14"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
const GD = ["#4cb2fa", "#ffc24d", "#5ff3ff", "#f4799a", "#35d0c2", "#a78bf5"].map(grad).join("");
const glow = (cx, cy, r, col) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#g${col.slice(1)})"/>`;
const wrap = (label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="240" height="160" role="img" aria-label="${label}"><defs>${GD}</defs>${body}</svg>\n`;
const txt = (x, y, s, size = 14, col = INK, anc = "middle") => `<text x="${x}" y="${y}" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="800" font-size="${size}" fill="${col}" text-anchor="${anc}">${s}</text>`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f(rx / 8)}" fill="#0b2338" opacity=".14"/>`;
const wheel = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="5" fill="${C.navy[2]}" stroke="#fff" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="2" fill="${C.ivory[2]}"/>`;
const rail = (y) => `<rect x="8" y="${y}" width="224" height="4" rx="2" fill="${C.navy[1]}" opacity=".55"/>`;
/* toa tàu: x trái, y trên, rộng 36, cao 40; s = giá trị; col = bộ màu */
function car(x, y, s, col, lit) {
  return `<rect x="${x + 36}" y="${y + 28}" width="6" height="5" rx="2" fill="${C.navy[2]}"/><rect x="${x}" y="${y}" width="36" height="40" rx="8" fill="${lit ? C.warm[1] : col[1]}" stroke="#fff" stroke-width="1.8"/>` +
    `<rect x="${x + 4}" y="${y + 3}" width="28" height="7" rx="3.5" fill="#fff" opacity=".4"/>` + txt(x + 18, y + 29, s, 18, INK) + wheel(x + 9, y + 42) + wheel(x + 27, y + 42);
}
const loco = (x, y) => `<rect x="${x + 14}" y="${y - 12}" width="9" height="16" rx="3" fill="${C.navy[1]}" stroke="#fff" stroke-width="1.4"/><rect x="${x + 36}" y="${y + 28}" width="6" height="5" rx="2" fill="${C.navy[2]}"/>` +
  `<rect x="${x}" y="${y + 4}" width="36" height="36" rx="9" fill="${C.warm[1]}" stroke="#fff" stroke-width="1.8"/><rect x="${x + 4}" y="${y + 8}" width="14" height="10" rx="3" fill="#fff" opacity=".8"/>` +
  `<circle cx="${x + 2}" cy="${y + 28}" r="4.5" fill="#5ff3ff" stroke="#fff" stroke-width="1.4"/>` + wheel(x + 9, y + 42) + wheel(x + 27, y + 42);
const tag = (cx, cy, s, col = "#fff", w = 28) => `<g><rect x="${cx - w / 2}" y="${cy - 10}" width="${w}" height="20" rx="6" fill="${col}" opacity=".95"/>${txt(cx, cy + 5, s, 13)}</g>`;
const arrowDown = (x, y, col = C.rose[1]) => `<path d="M${x},${y}v14m-7,-7l7,8l7,-8" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const bead = (cx, cy, s, col, r = 15, lit) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${lit ? C.warm[1] : col[1]}" stroke="#fff" stroke-width="1.8"/><ellipse cx="${f(cx - r * .35)}" cy="${f(cy - r * .4)}" rx="${f(r * .3)}" ry="${f(r * .2)}" fill="#fff" opacity=".7" transform="rotate(-30 ${f(cx - r * .35)} ${f(cy - r * .4)})"/>` + txt(cx, cy + 5, s, 16, INK);
const string = (y, x1 = 14, x2 = 226) => `<path d="M${x1},${y}H${x2}" stroke="${C.navy[2]}" stroke-width="3.4" stroke-linecap="round" opacity=".7"/>`;
const train = (vals, x0 = 52, y = 74, hl = [], col = [C.blue, C.vio]) => rail(y + 46) + loco(x0 - 46, y) + vals.map((v, i) => car(x0 + i * 40, y, v, col[i % 2], hl.includes(i))).join("");
const beads = (s, x0, cy, hl = [], col = [C.blue, C.vio], r = 15, step = 34) => string(cy) + [...s].map((c, i) => bead(x0 + i * step, cy, c, col[i % 2], r, hl.includes(i))).join("");
const lab = (x, y, s, size = 13) => txt(x, y, s, size);
const out = {}, L = "lop-10/img/learn/";
const ok = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#35d0c2" stroke="#fff" stroke-width="1.6"/><path d="M${x - 4},${y}l3,3.5l5.5,-6.5" fill="none" stroke="#0b2338" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const bad = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#f4799a" stroke="#fff" stroke-width="1.6"/><path d="M${x - 4},${y - 4}l8,8m0,-8l-8,8" fill="none" stroke="#0b2338" stroke-width="2.6" stroke-linecap="round"/>`;
/* b22 */
out[L + "b22-1.svg"] = wrap("Đoàn tàu năm toa, mỗi toa chứa một số", glow(120, 90, 112, "#4cb2fa") + shadow(120, 140, 108) + train([3, 2, 1, 5]) + tag(120, 30, "A = [3, 2, 1, 5]", C.ivory[0], 140));
out[L + "b22-2.svg"] = wrap("Mỗi toa có chỉ số 0, 1, 2, 3 ghi phía trên", glow(120, 90, 112, "#ffc24d") + shadow(120, 140, 108) + train([3, 2, 1, 5], 52, 74, [2]) +
  [0, 1, 2, 3].map((i) => tag(70 + i * 40, 56, i, i === 2 ? C.warm[1] : "#fff")).join("") + arrowDown(130, 24) + lab(160, 40, "A[2]", 15));
out[L + "b22-3.svg"] = wrap("Chỉ số dương đếm từ đầu, chỉ số âm đếm từ cuối", glow(120, 90, 112, "#a78bf5") + shadow(120, 144, 108) + train([3, 2, 1, 5]) +
  [0, 1, 2, 3].map((i) => tag(70 + i * 40, 56, i)).join("") + [0, 1, 2, 3].map((i) => tag(70 + i * 40, 134, i - 4, C.rose[0], 32)).join("") + lab(24, 24, "đầu → cuối", 12));
out[L + "b22-4.svg"] = wrap("Mũi tên đi qua từng toa và cộng dồn vào tổng", glow(120, 90, 112, "#35d0c2") + shadow(120, 140, 108) + train([3, 2, 1, 5], 52, 80) +
  `<path d="M70,70Q100,36 130,70T190,70" fill="none" stroke="#35d0c2" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 7"/>` + tag(190, 36, "S = 11", C.warm[1], 64) + arrowDown(110, 40, C.teal[1]));
/* b23 */
out[L + "b23-1.svg"] = wrap("Toa mới được móc vào cuối đoàn tàu bằng append", glow(120, 90, 112, "#ffc24d") + shadow(120, 140, 108) + train([1, 2, 6], 52, 80) +
  car(172, 36, 9, C.teal, true) + `<path d="M190,86v14" stroke="${C.teal[2]}" stroke-width="3.4" stroke-linecap="round"/>` + arrowDown(190, 90, C.teal[1]) + tag(120, 30, "A.append(9)", C.ivory[0], 112));
out[L + "b23-2.svg"] = wrap("Toa số 5 rơi xuống chen vào vị trí 2, các toa sau lùi lại", glow(120, 90, 112, "#4cb2fa") + shadow(120, 140, 108) + rail(126) + loco(6, 80) +
  car(52, 80, 1, C.blue) + car(92, 80, 2, C.vio) + car(136, 80, 6, C.blue) + car(176, 80, 10, C.vio) + car(114, 24, 5, C.warm, true) + arrowDown(132, 66, C.rose[1]) + tag(190, 30, "insert(2, 5)", C.ivory[0], 96));
out[L + "b23-3.svg"] = wrap("Toa số 3 được tháo ra, các toa sau dồn lên", glow(120, 90, 112, "#f4799a") + shadow(120, 140, 108) + rail(126) + loco(6, 80) +
  car(52, 80, 2, C.blue) + car(92, 80, 6, C.vio) + car(132, 80, 10, C.blue) + car(172, 20, 3, C.rose) + bad(212, 22) + `<path d="M186,66l-4,12m6,-12l-2,12" stroke="${C.rose[2]}" stroke-width="3" stroke-linecap="round"/>` + tag(80, 30, "remove(3)", C.ivory[0], 90));
out[L + "b23-4.svg"] = wrap("Kính lúp kiểm tra số 6 có trong đoàn tàu không", glow(120, 90, 112, "#5ff3ff") + shadow(120, 140, 108) + train([1, 2, 6, 10], 52, 80, [2]) +
  `<circle cx="132" cy="64" r="26" fill="#fff" opacity=".18" stroke="${C.warm[2]}" stroke-width="5"/><path d="M152,84l16,16" stroke="${C.warm[2]}" stroke-width="7" stroke-linecap="round"/>` + ok(132, 34) + tag(190, 26, "6 in A", C.ivory[0], 70));
/* b24 */
const PY = "Python";
out[L + "b24-1.svg"] = wrap("Xâu Python là chuỗi sáu hạt chữ trên một sợi dây", glow(120, 80, 112, "#4cb2fa") + shadow(120, 134, 100) + beads(PY, 38, 84) + tag(120, 30, 's = "Python"', C.ivory[0], 112));
out[L + "b24-2.svg"] = wrap("Mỗi hạt có chỉ số dương phía trên và chỉ số âm phía dưới", glow(120, 80, 112, "#ffc24d") + shadow(120, 140, 100) + beads(PY, 38, 84, [4]) +
  [...PY].map((_, i) => tag(38 + i * 34, 52, i, i === 4 ? C.warm[1] : "#fff", 24) + tag(38 + i * 34, 118, i - 6, C.rose[0], 28)).join(""));
out[L + "b24-3.svg"] = wrap("Hạt bị khoá lại nên không thể đổi chữ từng hạt", glow(120, 80, 112, "#f4799a") + shadow(120, 134, 100) + beads("abc", 70, 90, [], [C.blue, C.vio], 18, 50) +
  `<rect x="66" y="30" width="26" height="20" rx="5" fill="${C.warm[1]}" stroke="#fff" stroke-width="1.8"/><path d="M71,30v-6a8,8 0 0 1 16,0v6" fill="none" stroke="${C.warm[2]}" stroke-width="3.4"/>` + bad(176, 90) + tag(176, 52, "s[0] = 'A'", C.ivory[0], 90));
out[L + "b24-4.svg"] = wrap("Dấu ngoặc ôm các hạt từ chỉ số 1 đến 3 để cắt xâu con", glow(120, 80, 112, "#a78bf5") + shadow(120, 134, 100) + beads(PY, 38, 84, [1, 2, 3]) +
  `<path d="M58,56v-8h68v8" fill="none" stroke="${C.rose[1]}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` + tag(92, 32, "s[1:4]", C.ivory[0], 66) + tag(120, 124, "= 'yth'", C.warm[1], 80));
/* b25 */
const NAM = "Hà Nam";
out[L + "b25-1.svg"] = wrap("Kính lúp tìm thấy Nam bắt đầu ở hạt số 3", glow(120, 80, 112, "#5ff3ff") + shadow(120, 134, 100) + beads("Hà Nam", 38, 84, [3, 4, 5]) +
  `<circle cx="140" cy="84" r="40" fill="#fff" opacity=".14" stroke="${C.warm[2]}" stroke-width="5"/><path d="M168,114l16,16" stroke="${C.warm[2]}" stroke-width="7" stroke-linecap="round"/>` + tag(72, 30, "find('Nam')", C.ivory[0], 100) + tag(160, 30, "= 3", C.warm[1], 40));
out[L + "b25-2.svg"] = wrap("Kéo cắt tách dây hạt thành hai từ rời nhau", glow(120, 80, 112, "#f4799a") + shadow(120, 134, 100) +
  string(86, 14, 100) + string(86, 140, 226) + [..."Hà"].map((c, i) => bead(40 + i * 34, 86, c, C.blue)).join("") + [..."Nam"].map((c, i) => bead(160 + i * 30, 86, c, C.vio, 14)).join("") +
  `<g transform="translate(120 86)"><path d="M-8,-14l16,28M8,-14l-16,28" stroke="${C.rose[2]}" stroke-width="3.4" stroke-linecap="round"/><circle cx="-8" cy="-16" r="4" fill="none" stroke="${C.rose[2]}" stroke-width="2.6"/><circle cx="8" cy="-16" r="4" fill="none" stroke="${C.rose[2]}" stroke-width="2.6"/></g>` + tag(120, 30, "split()", C.ivory[0], 80));
out[L + "b25-3.svg"] = wrap("Hai từ được nối lại bằng dấu gạch ngang", glow(120, 80, 112, "#35d0c2") + shadow(120, 134, 100) + string(86, 14, 226) +
  [..."Hà"].map((c, i) => bead(46 + i * 34, 86, c, C.blue)).join("") + `<rect x="112" y="78" width="16" height="16" rx="5" fill="${C.rose[1]}" stroke="#fff" stroke-width="1.6"/>` + txt(120, 91, "-", 15) +
  [..."Nam"].map((c, i) => bead(160 + i * 30, 86, c, C.vio, 14)).join("") + tag(120, 30, "'-'.join(...)", C.ivory[0], 120));
out[L + "b25-4.svg"] = wrap("Mũi tên đi qua từng từ sau khi tách để xử lí", glow(120, 80, 112, "#a78bf5") + shadow(120, 134, 100) +
  ["Lê", "Văn", "An"].map((w, i) => `<rect x="${20 + i * 70}" y="62" width="60" height="38" rx="12" fill="${[C.blue, C.vio, C.teal][i][1]}" stroke="#fff" stroke-width="1.8"/>` + txt(50 + i * 70, 87, w, 17)).join("") +
  `<path d="M50,52Q120,12 190,52" fill="none" stroke="${C.rose[1]}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 7"/>` + arrowDown(190, 40) + tag(120, 128, "for w in s.split():", C.ivory[0], 150));
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
