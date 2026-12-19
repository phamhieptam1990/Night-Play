/* Sinh hình bước "Học" b04, b29, b30 lớp 10 (3D isometric mềm, tự vẽ; cùng bộ hình khối với gen-tinhoc-learn-img-2.js). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-8.js */
const fs = require("fs"), path = require("path");
const TH = path.join(__dirname, "../../landing/tinhoc");
const C = {
  blue: ["#a6dcff", "#4cb2fa", "#2878bd"], navy: ["#86adca", "#4f7f9f", "#2f5a78"], warm: ["#fff0b0", "#ffc24d", "#e08f1c"],
  ivory: ["#ffffff", "#e3ebff", "#b4c4ec"], teal: ["#9ff7ee", "#35d0c2", "#1a8f8c"], rose: ["#ffc9d6", "#f4799a", "#c04570"],
};
const f = (n) => +n.toFixed(1);
const P = (pts) => pts.map((p) => f(p[0]) + "," + f(p[1])).join(" ");
function box(cx, cy, s, ht, col, o = {}) {   /* hộp isometric: đáy tâm (cx,cy), nửa chéo s, cao ht */
  const t = cy - ht, c = col, g = [];
  g.push(`<polygon points="${P([[cx - s, t], [cx, t + s / 2], [cx, cy + s / 2], [cx - s, cy]])}" fill="${c[1]}"/>`);
  g.push(`<polygon points="${P([[cx, t + s / 2], [cx + s, t], [cx + s, cy], [cx, cy + s / 2]])}" fill="${c[2]}"/>`);
  g.push(`<polygon points="${P([[cx, t - s / 2], [cx + s, t], [cx, t + s / 2], [cx - s, t]])}" fill="${c[0]}"/>`);
  g.push(`<polyline points="${P([[cx - s, t], [cx, t + s / 2], [cx + s, t]])}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round"/>`);
  if (o.pips) for (const [dx, dy] of o.pips) g.push(`<ellipse cx="${f(cx + dx * s)}" cy="${f(t + dy * s / 2)}" rx="${f(s * .13)}" ry="${f(s * .07)}" fill="${o.pip || "#5ff3ff"}" opacity=".9"/>`);
  return g.join("");
}
const glow = (cx, cy, r0, col, r = Math.min(r0, 156 - cy)) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#g${col.slice(1)})"/>`;
const grad = (col) => `<radialGradient id="g${col.slice(1)}"><stop offset="0" stop-color="${col}" stop-opacity=".5"/><stop offset=".6" stop-color="${col}" stop-opacity=".14"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f(rx / 7)}" fill="#0b2338" opacity=".14"/>`;
const arrow = (x, y, col = "#5ff3ff") => `<path d="M${x},${y - 9}L${x + 9},${y}L${x},${y + 9}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
function bulb(cx, cy, r, lit = true) {
  const w = lit ? C.warm : C.ivory;
  return `<g>${lit ? glow(cx, cy - r * .2, r * 2.2, "#ffc24d") : ""}<path d="M${cx - r * .5},${cy + r * .95}h${r}v${r * .38}a${r * .5},${r * .18} 0 0 1 -${r},0z" fill="${C.navy[1]}"/>` +
    `<path d="M${cx - r * .62},${cy + r * .6}A${r},${r} 0 1 1 ${cx + r * .62},${cy + r * .6}Q${cx + r * .45},${cy + r * .85} ${cx + r * .45},${cy + r * 1}h-${r * .9}Q${cx - r * .45},${cy + r * .85} ${cx - r * .62},${cy + r * .6}z" fill="${w[1]}"/>` +
    `<ellipse cx="${f(cx - r * .3)}" cy="${f(cy - r * .35)}" rx="${f(r * .22)}" ry="${f(r * .34)}" fill="#fff" opacity=".75" transform="rotate(25 ${cx - r * .3} ${cy - r * .35})"/>` +
    `<path d="M${cx - r * .25},${cy + r * .2}l${r * .25},${r * .3}l${r * .25},-${r * .3}" fill="none" stroke="${w[2]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
function gear(cx, cy, r, col) {
  let d = "";
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; d += `<rect x="${f(cx - r * .17)}" y="${f(cy - r * 1.18)}" width="${f(r * .34)}" height="${f(r * .42)}" rx="2" fill="${col}" transform="rotate(${i * 45} ${cx} ${cy})"/>`; }
  return `<g>${d}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="${f(r * .42)}" fill="#0f2c42"/></g>`;
}
const wrap = (label, body, defs = "", vb = "0 0 240 160") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="240" height="160" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
const out = {};
const GD = grad("#4cb2fa") + grad("#ffc24d") + grad("#5ff3ff") + grad("#f4799a") + grad("#35d0c2");
const L = "lop-10/img/learn/";
const txt = (x, y, s, size = 14, col = "#0f2c42", anc = "middle") => `<text x="${x}" y="${y}" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="800" font-size="${size}" fill="${col}" text-anchor="${anc}">${s}</text>`;
const chip = (cx, cy, s, col, w = 34) => `<g><rect x="${cx - w / 2}" y="${cy - 13}" width="${w}" height="26" rx="9" fill="${col[1]}" stroke="#fff" stroke-width="1.6"/>${txt(cx, cy + 5, s, 14, "#0b2338")}</g>`;
const tag = (cx, cy, s) => `<g><rect x="${cx - 14}" y="${cy - 10}" width="28" height="20" rx="6" fill="#fff" opacity=".92"/>${txt(cx, cy + 5, s, 14)}</g>`;
const ok = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#35d0c2" stroke="#fff" stroke-width="1.6"/><path d="M${x - 4},${y}l3,3.5l5.5,-6.5" fill="none" stroke="#0b2338" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const bad = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#f4799a" stroke="#fff" stroke-width="1.6"/><path d="M${x - 4},${y - 4}l8,8m0,-8l-8,8" fill="none" stroke="#0b2338" stroke-width="2.6" stroke-linecap="round"/>`;
const curve = (x1, y1, x2, y2, cy, col = "#5ff3ff") => `<path d="M${x1},${y1}Q${(x1 + x2) / 2},${cy} ${x2},${y2}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/><path d="M${x2 - 6},${y2 - (cy < y1 ? -7 : 7)}L${x2},${y2}L${x2 + 6},${y2 - (cy < y1 ? -7 : 7)}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const keys = (x, y) => { let k = ""; for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) k += `<rect x="${x + c * 11}" y="${y + r * 11}" width="9" height="9" rx="2.5" fill="${C.ivory[0]}" opacity=".95"/>`; return k; };
const dots = (cx, cy, lit) => lit.map((on, i) => `<circle cx="${cx + i * 22}" cy="${cy}" r="8" fill="${on ? C.warm[1] : C.ivory[2]}" stroke="#fff" stroke-width="1.6"/>` + (on ? glow(cx + i * 22, cy, 22, "#ffc24d") : "")).join("");
const lab = (x, y, s, col = "#0f2c42", size = 13) => txt(x, y, s, size, col);
/* b04-1: cột đèn LED 0/1 */
out[L + "b04-1.svg"] = wrap("Tám công tắc bật tắt tạo thành một byte", glow(120, 80, 112, "#4cb2fa") + shadow(120, 146, 104) +
  [1, 0, 0, 1, 0, 1, 1, 0].map((v, i) => box(26 + i * 27, 112, 11, 30, v ? C.warm : C.navy, { pips: [[0, 1]], pip: v ? "#fff" : "#5ff3ff" }) + lab(26 + i * 27, 134, v, v ? "#e08f1c" : "#2f5a78", 15)).join("") +
  chip(120, 38, "1 byte = 8 bit", C.ivory, 130), GD);
/* b04-2: giá trị mỗi bit */
out[L + "b04-2.svg"] = wrap("Năm công tắc có giá trị 16, 8, 4, 2, 1; bật 16, 2, 1 được 19", glow(120, 80, 112, "#ffc24d") + shadow(120, 146, 104) +
  [16, 8, 4, 2, 1].map((w, i) => { const on = [1, 0, 0, 1, 1][i]; return box(34 + i * 43, 112, 15, 28, on ? C.warm : C.navy, { pips: [[0, 1]] }) + lab(34 + i * 43, 54 + 0, w, "#0f2c42", 15) + lab(34 + i * 43, 132, on, on ? "#e08f1c" : "#2f5a78", 15); }).join("") +
  chip(120, 28, "16 + 2 + 1 = 19", C.ivory, 140), GD);
/* b04-3: chia 2 */
out[L + "b04-3.svg"] = wrap("Chia 19 liên tiếp cho 2, số dư đọc ngược là 10011", glow(120, 80, 110, "#35d0c2") + shadow(120, 146, 104) +
  [19, 9, 4, 2, 1].map((n, i) => chip(30 + i * 45, 56, n, C.blue, 36) + `<path d="M${30 + i * 45 + 20},56h5" stroke="#5ff3ff" stroke-width="3" stroke-linecap="round"/>` + chip(30 + i * 45, 104, n % 2, n % 2 ? C.warm : C.ivory, 30)).join("") +
  txt(120, 134, "số dư đọc ngược: 10011", 13, "#0f2c42"), GD);
/* b04-4: cộng nhị phân */
out[L + "b04-4.svg"] = wrap("Cộng 1011 và 110 được 10001, nhớ 1 sang cột bên", glow(120, 80, 110, "#f4799a") + shadow(120, 146, 104) +
  txt(160, 54, "1 0 1 1", 22, "#0f2c42") + txt(160, 84, "+  1 1 0", 22, "#0f2c42") + `<path d="M66,92h130" stroke="#0f2c42" stroke-width="3"/>` + txt(160, 120, "1 0 0 0 1", 22, "#e08f1c") +
  chip(40, 28, "nhớ 1", C.rose, 52) + curve(40, 44, 112, 44, 16, "#f4799a"), GD);
/* b29-1: ba loại lỗi */
out[L + "b29-1.svg"] = wrap("Ba hộp: lỗi cú pháp, lỗi ngoại lệ, lỗi logic", glow(120, 80, 112, "#f4799a") + shadow(120, 146, 104) +
  [[48, C.rose, "( )", "cú pháp"], [120, C.warm, "÷0", "ngoại lệ"], [192, C.teal, "1≠2", "logic"]].map(([cx, col, s, n]) => box(cx, 112, 26, 40, col, { pips: [[0, 1]] }) + lab(cx, 66, s, "#0f2c42", 16) + lab(cx, 134, n, "#0f2c42", 12)).join(""), GD);
/* b29-2: cú pháp */
out[L + "b29-2.svg"] = wrap("Dòng print thiếu ngoặc đóng nên máy dừng trước khi chạy", glow(120, 80, 110, "#f4799a") + shadow(120, 146, 104) +
  `<rect x="22" y="40" width="150" height="56" rx="10" fill="#0f2c42" stroke="#fff" stroke-width="2"/>` + txt(36, 74, 'print("abc"', 17, "#5ff3ff", "start") + `<path d="M130,82q4,-4 8,0t8,0t8,0" fill="none" stroke="#f4799a" stroke-width="2.6"/>` +
  `<polygon points="${P([[196, 52], [212, 44], [228, 52], [228, 72], [212, 80], [196, 72]])}" fill="${C.rose[1]}" stroke="#fff" stroke-width="2"/>` + txt(212, 68, "!", 22, "#0b2338") + lab(120, 128, "dừng trước khi chạy", "#0f2c42", 13), GD);
/* b29-3: ngoại lệ */
out[L + "b29-3.svg"] = wrap("Đường chạy bị cắt giữa chừng vì chia cho 0", glow(120, 80, 110, "#ffc24d") + shadow(120, 146, 104) +
  `<rect x="20" y="86" width="180" height="12" rx="6" fill="${C.navy[1]}"/><rect x="20" y="86" width="100" height="12" rx="6" fill="${C.teal[1]}"/>` + [30, 60, 90].map((x) => ok(x, 70)).join("") +
  `<path d="M140,56l-14,22h12l-7,22l20,-28h-12l8,-16z" fill="#ffc24d" stroke="#e08f1c" stroke-width="2"/>` + chip(120, 128, "10 / 0", C.warm, 70) + bad(212, 92), GD);
/* b29-4: logic */
out[L + "b29-4.svg"] = wrap("Chạy hết không báo lỗi nhưng kết quả 3 khác với 6", glow(120, 80, 110, "#35d0c2") + shadow(120, 146, 104) +
  `<rect x="20" y="86" width="180" height="12" rx="6" fill="${C.teal[1]}"/><circle cx="200" cy="92" r="11" fill="#fff" stroke="${C.teal[2]}" stroke-width="3"/>` + `<path d="M195,92l4,4l7,-8" fill="none" stroke="#1a8f8c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
  chip(60, 50, "ra 3", C.warm, 54) + txt(120, 56, "≠", 24, "#e0463e") + chip(180, 50, "cần 6", C.teal, 60) + lab(110, 128, "chạy xong mà vẫn sai", "#0f2c42", 13), GD);
/* b30-1: bộ test */
out[L + "b30-1.svg"] = wrap("Ba thẻ test, hai thẻ qua đèn xanh và một thẻ đèn đỏ", glow(120, 80, 112, "#35d0c2") + shadow(120, 146, 104) +
  [[48, C.warm, true], [120, C.blue, true], [192, C.rose, false]].map(([cx, col, g]) => `<rect x="${cx - 26}" y="38" width="52" height="64" rx="9" fill="${col[1]}" stroke="#fff" stroke-width="2"/><path d="M${cx - 14},52h28M${cx - 14},62h28M${cx - 14},72h18" stroke="#0b2338" stroke-width="2.4" opacity=".55" stroke-linecap="round"/>` + (g ? ok(cx, 114) : bad(cx, 114))).join("") +
  lab(120, 140, "bộ test", "#0f2c42", 13), GD);
/* b30-2: biên */
out[L + "b30-2.svg"] = wrap("Trục số từ 0 đến 1, hai đầu mút là test biên", glow(120, 80, 112, "#ffc24d") + shadow(120, 146, 104) +
  `<rect x="30" y="76" width="180" height="10" rx="5" fill="${C.teal[1]}"/>` + [[30, "0", true], [120, "0.5", false], [210, "1", true]].map(([x, s, e]) => `<circle cx="${x}" cy="81" r="${e ? 12 : 8}" fill="${e ? C.warm[1] : C.ivory[0]}" stroke="#fff" stroke-width="2.4"/>` + lab(x, 112, s, "#0f2c42", 14) + (e ? chip(x, 50, "biên", C.warm, 46) : "")).join("") +
  chip(120, 134, "(2, 2) ngoài miền", C.rose, 130), GD);
/* b30-3: gỡ lỗi */
out[L + "b30-3.svg"] = wrap("Mã có điểm dừng đỏ và bảng biến m, n bên cạnh", glow(120, 80, 110, "#5ff3ff") + shadow(120, 146, 104) +
  `<rect x="20" y="30" width="136" height="88" rx="9" fill="#0f2c42" stroke="#fff" stroke-width="2"/>` +
  [[0, 70], [1, 96], [2, 56], [3, 84]].map(([i, w]) => `<rect x="${42 + (i % 2) * 8}" y="${44 + i * 18}" width="${w}" height="7" rx="3.5" fill="${["#5ff3ff", "#ffc24d", "#9ff7ee", "#ffc9d6"][i]}" opacity=".8"/>`).join("") +
  `<circle cx="32" cy="${44 + 36 + 3.5}" r="5" fill="#f4799a"/><rect x="26" y="${44 + 36 - 4}" width="124" height="15" rx="4" fill="#ffc24d" opacity=".25"/>` +
  `<rect x="168" y="42" width="52" height="64" rx="9" fill="${C.ivory[1]}" stroke="#fff" stroke-width="2"/>` + lab(194, 62, "m  20", "#0f2c42", 13) + lab(194, 84, "n  16", "#0f2c42", 13) + lab(194, 100, "…", "#2f5a78", 13), GD);
/* b30-4: sửa rồi test lại */
out[L + "b30-4.svg"] = wrap("Cờ lê sửa lỗi rồi chạy lại cả bộ test, ba đèn xanh", glow(120, 80, 110, "#35d0c2") + shadow(120, 146, 104) +
  `<g transform="rotate(-40 62 84)"><rect x="54" y="70" width="16" height="64" rx="8" fill="${C.navy[1]}" stroke="#fff" stroke-width="2.2"/><circle cx="62" cy="64" r="20" fill="${C.warm[1]}" stroke="#fff" stroke-width="2.6"/><rect x="55" y="36" width="14" height="26" rx="3" fill="#e3ebff" opacity=".0"/><path d="M54,38h16v22h-16z" fill="#e3ebff"/></g>` +
  curve(108, 50, 150, 50, 24, "#5ff3ff") + [0, 1, 2].map((i) => ok(166 + i * 24, 70)).join("") + chip(170, 118, "chạy lại hết", C.teal, 104), GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
