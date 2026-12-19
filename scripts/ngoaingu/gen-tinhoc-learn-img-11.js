/* Sinh hình bước "Học" b03, b11, b12, b13, b14 lớp 10 (3D isometric mềm, tự vẽ; cùng bộ hình khối với gen-tinhoc-learn-img-8.js). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-11.js */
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
const G = (x) => glow(120, 80, 112, x) + shadow(120, 146, 104);
const rect = (x, y, w, h, r, fill, st = "#fff") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${st}" stroke-width="2"/>`;
/* b03-1: bốn nhóm dữ liệu */
out[L + "b03-1.svg"] = wrap("Bốn hộp màu: số, chữ, công tắc lôgic và ảnh", G("#4cb2fa") +
  [[60, 62, C.blue, "12"], [120, 62, C.warm, "Aa"], [180, 62, C.teal, "0/1"]].map(([x, y, c, s]) => box(x, y + 40, 24, 30, c) + lab(x, y - 4, s, "#0f2c42", 15)).join("") +
  rect(78, 108, 84, 30, 9, C.rose[1]) + `<circle cx="100" cy="123" r="6" fill="#fff"/><path d="M92,134l12,-11l10,8l8,-9l12,12z" fill="${C.rose[2]}"/>`, GD);
/* b03-2: số */
out[L + "b03-2.svg"] = wrap("Số nguyên và số thực: ba thẻ số và một thẻ có dấu phẩy", G("#ffc24d") +
  [[44, "7"], [92, "-3"], [140, "8,5"], [188, "0,25"]].map(([x, s], i) => rect(x - 20, 52, 40, 52, 10, [C.blue, C.navy, C.warm, C.teal][i][1]) + lab(x, 84, s, "#0b2338", 15)).join("") +
  chip(66, 32, "nguyên", C.blue, 74) + chip(166, 32, "thực", C.warm, 60) + curve(60, 124, 180, 124, 140, "#5ff3ff"), GD);
/* b03-3: văn bản = dãy kí tự */
out[L + "b03-3.svg"] = wrap("Dãy ô kí tự chữ A B C nối thành từ, mỗi ô có số mã nhỏ bên dưới", G("#35d0c2") +
  ["A", "B", "C", "a", " "].map((s, i) => rect(24 + i * 38, 46, 34, 40, 8, i < 4 ? C.ivory[0] : C.ivory[1]) + lab(41 + i * 38, 73, s, "#0f2c42", 20) + lab(41 + i * 38, 102, [65, 66, 67, 97, 32][i], "#e08f1c", 12)).join("") +
  chip(120, 130, "mỗi kí tự một mã", C.teal, 140), GD);
/* b03-4: bảng mã chung */
out[L + "b03-4.svg"] = wrap("Hai máy nối nhau, chữ đi qua bảng mã chung nên hiện giống nhau", G("#f4799a") +
  box(52, 108, 26, 30, C.blue) + box(188, 108, 26, 30, C.warm) + lab(52, 66, "Aa", "#0f2c42", 18) + lab(188, 66, "Aa", "#0f2c42", 18) +
  rect(92, 62, 56, 40, 10, C.ivory[1]) + lab(120, 88, "65", "#e08f1c", 18) + `<path d="M82,82h-6M164,82h-6" stroke="#5ff3ff" stroke-width="3.4" stroke-linecap="round"/>` + ok(120, 124), GD);
/* b11-1: đạo đức & pháp luật */
out[L + "b11-1.svg"] = wrap("Cán cân, một bên là trái tim, một bên là cuốn luật", G("#ffc24d") +
  `<path d="M120,44v78M96,126h48" stroke="${C.navy[1]}" stroke-width="6" stroke-linecap="round"/><path d="M52,58L188,58" stroke="${C.navy[1]}" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M52,58l-20,44h40zM188,58l-20,44h40z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><path d="M30,102a22,9 0 0 0 44,0zM166,102a22,9 0 0 0 44,0z" fill="${C.warm[1]}"/>` +
  `<path d="M52,96c-14,-8 -12,-20 -2,-20c4,0 2,4 2,4c0,0 -2,-4 2,-4c10,0 12,12 -2,20z" fill="${C.rose[1]}"/>` + rect(178, 74, 22, 24, 4, C.teal[1]) + `<path d="M183,82h12M183,89h12" stroke="#0b2338" stroke-width="2" opacity=".6"/>`, GD);
/* b11-2: ứng xử khi đăng tin */
out[L + "b11-2.svg"] = wrap("Khung bài đăng có dấu tích xanh, tin bị nghi ngờ có dấu chấm than", G("#35d0c2") +
  rect(24, 36, 92, 88, 12, C.ivory[0]) + `<circle cx="44" cy="56" r="9" fill="${C.blue[1]}"/><path d="M60,52h44M60,62h30M36,84h68M36,96h50" stroke="${C.navy[1]}" stroke-width="3.4" stroke-linecap="round" opacity=".6"/>` + ok(100, 112) +
  rect(132, 36, 92, 88, 12, C.ivory[1]) + `<circle cx="152" cy="56" r="9" fill="${C.warm[1]}"/><path d="M168,52h44M168,62h30M144,84h68M144,96h50" stroke="${C.navy[1]}" stroke-width="3.4" stroke-linecap="round" opacity=".6"/>` + bad(208, 112), GD);
/* b11-3: bản quyền */
out[L + "b11-3.svg"] = wrap("Ổ khoá bảo vệ một tác phẩm: bức tranh và nốt nhạc", G("#f4799a") +
  rect(30, 40, 70, 62, 10, C.warm[1]) + `<circle cx="52" cy="60" r="8" fill="#fff"/><path d="M36,98l20,-24l14,14l10,-12l14,22z" fill="${C.warm[2]}"/>` +
  `<path d="M128,92v-34l26,-8v34" fill="none" stroke="${C.teal[2]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="122" cy="94" rx="9" ry="6.5" fill="${C.teal[1]}"/><ellipse cx="148" cy="86" rx="9" ry="6.5" fill="${C.teal[1]}"/>` +
  `<path d="M178,92v-14a16,16 0 0 1 32,0v14" fill="none" stroke="${C.navy[2]}" stroke-width="6"/>` + rect(172, 90, 44, 34, 9, C.rose[1]) + `<circle cx="194" cy="104" r="5" fill="#0b2338"/>`, GD);
/* b11-4: bản lậu vs bản mua */
out[L + "b11-4.svg"] = wrap("Một đĩa cài bị sao thành hai bản bị gạch, một đĩa mua có dấu tích", G("#4cb2fa") +
  [[52, C.blue], [120, C.blue], [188, C.warm]].map(([x, c], i) => `<circle cx="${x}" cy="76" r="26" fill="${c[1]}" stroke="#fff" stroke-width="2.4"/><circle cx="${x}" cy="76" r="7" fill="#fff"/>` + (i == 1 ? bad(x + 20, 56) : i == 2 ? ok(x + 20, 56) : "")).join("") +
  `<path d="M82,76h8M150,76h8" stroke="#5ff3ff" stroke-width="3.4" stroke-linecap="round"/>` + lab(52, 124, "gốc", "#0f2c42", 13) + lab(120, 124, "sao lậu", "#c04570", 13) + lab(188, 124, "bản mua", "#1a8f8c", 13), GD);
/* b12-1: bitmap lưới điểm ảnh */
out[L + "b12-1.svg"] = wrap("Lưới ô vuông màu tạo thành hình trái tim, mỗi ô là một điểm ảnh", G("#f4799a") +
  [..."0110110011111111111111101111110011110000110000"].length && (() => { const m = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]; let s = ""; m.forEach((r, j) => [...r].forEach((v, i) => { s += `<rect x="${60 + i * 17}" y="${34 + j * 17}" width="16" height="16" rx="2" fill="${v == 1 ? ((i + j) % 2 ? C.rose[1] : C.rose[0]) : C.ivory[1]}"/>`; })); return s; })(), GD);
/* b12-2: vectơ đường cong */
out[L + "b12-2.svg"] = wrap("Hình trái tim viền trơn mượt cùng hai điểm neo nhỏ", G("#35d0c2") +
  `<path d="M120,128C60,92 62,46 94,46C108,46 116,54 120,64C124,54 132,46 146,46C178,46 180,92 120,128z" fill="${C.teal[1]}" stroke="#fff" stroke-width="3"/>` +
  [[94, 46], [146, 46], [120, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${C.warm[2]}" stroke-width="3"/>`).join(""), GD);
/* b12-3: phóng to */
out[L + "b12-3.svg"] = wrap("Kính lúp phóng hai hình: bên trái vỡ ô vuông, bên phải vẫn mịn", G("#4cb2fa") +
  rect(22, 40, 90, 74, 12, C.ivory[1]) + [0, 1, 2, 3, 4].map((j) => [0, 1, 2, 3, 4].map((i) => ((i + j) % 2 ? `<rect x="${36 + i * 12}" y="${48 + j * 12}" width="12" height="12" fill="${C.blue[1]}"/>` : `<rect x="${36 + i * 12}" y="${48 + j * 12}" width="12" height="12" fill="${C.blue[0]}"/>`)).join("")).join("") +
  rect(128, 40, 90, 74, 12, C.ivory[1]) + `<circle cx="173" cy="77" r="26" fill="${C.teal[1]}" stroke="#fff" stroke-width="3"/>` + bad(100, 126) + ok(206, 126), GD);
/* b12-4: lớp */
out[L + "b12-4.svg"] = wrap("Ba tấm kính xếp chồng nhau, mỗi tấm một hình: nền, sao, tròn", G("#ffc24d") +
  [[C.blue, 112, "m24,0l76,0l24,22l-76,0z"], [C.teal, 88, ""], [C.warm, 64, ""]].map(([c, y]) => `<polygon points="${P([[120, y - 22], [190, y + 4], [120, y + 30], [50, y + 4]])}" fill="${c[1]}" fill-opacity=".85" stroke="#fff" stroke-width="2"/>`).join("") +
  `<circle cx="120" cy="64" r="8" fill="#fff"/>` + `<path d="M120,92l4,8l9,1l-6,6l2,9l-9,-5l-9,5l2,-9l-6,-6l9,-1z" fill="#fff"/>` + `<path d="M196,118v-50M190,74l6,-8l6,8" fill="none" stroke="#5ff3ff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`, GD);
/* b13-1: ngôi sao vector */
out[L + "b13-1.svg"] = wrap("Ngôi sao năm cánh có điểm neo ở các đỉnh, bên cạnh thanh trượt", G("#ffc24d") +
  (() => { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 50, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([88 + r * Math.cos(a), 80 + r * Math.sin(a)]); } return `<polygon points="${P(pts)}" fill="${C.warm[1]}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` + pts.filter((_, i) => i % 2 == 0).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="4" fill="#fff" stroke="${C.warm[2]}" stroke-width="2"/>`).join(""); })() +
  `<rect x="164" y="50" width="10" height="64" rx="5" fill="${C.navy[1]}"/><circle cx="169" cy="76" r="9" fill="#fff" stroke="${C.teal[2]}" stroke-width="3"/><path d="M196,50v64" stroke="${C.navy[0]}" stroke-width="10" stroke-linecap="round" opacity=".5"/><circle cx="196" cy="98" r="9" fill="#fff" stroke="${C.teal[2]}" stroke-width="3"/>`, GD);
/* b13-2: hợp */
out[L + "b13-2.svg"] = wrap("Hình vuông và hình tròn chồng nhau hợp thành một mảng liền", G("#4cb2fa") +
  `<path d="M60,46h66v28a34,34 0 0 1 0,0h0a34,34 0 1 1 -24,58h-42z" fill="none"/>` +
  `<rect x="52" y="40" width="80" height="80" rx="4" fill="${C.blue[1]}" stroke="#fff" stroke-width="3"/><circle cx="144" cy="104" r="42" fill="${C.blue[1]}" stroke="#fff" stroke-width="3"/>` +
  `<rect x="54" y="42" width="76" height="76" rx="3" fill="${C.blue[1]}"/><circle cx="144" cy="104" r="40" fill="${C.blue[1]}"/>` + `<path d="M196,56l8,8m0,-8l-8,8" stroke="none"/>`, GD);
/* b13-3: giao và trừ */
out[L + "b13-3.svg"] = wrap("Hai cặp hình chồng nhau: một cặp chỉ còn phần chung, một cặp bị khoét", G("#35d0c2") +
  `<defs><clipPath id="cc"><circle cx="76" cy="84" r="28"/></clipPath></defs>` +
  `<rect x="30" y="38" width="50" height="50" rx="3" fill="${C.ivory[1]}" stroke="${C.ivory[2]}" stroke-width="2"/><circle cx="76" cy="84" r="28" fill="${C.ivory[1]}" stroke="${C.ivory[2]}" stroke-width="2"/>` +
  `<rect x="30" y="38" width="50" height="50" rx="3" fill="${C.teal[1]}" clip-path="url(#cc)"/>` +
  `<defs><mask id="mk"><rect x="0" y="0" width="240" height="160" fill="#fff"/><circle cx="192" cy="84" r="28" fill="#000"/></mask></defs>` +
  `<rect x="146" y="38" width="50" height="50" rx="3" fill="${C.rose[1]}" stroke="#fff" stroke-width="2" mask="url(#mk)"/><circle cx="192" cy="84" r="28" fill="none" stroke="${C.rose[2]}" stroke-width="2" stroke-dasharray="4 4"/>` +
  lab(60, 134, "giao", "#0f2c42", 13) + lab(176, 134, "trừ", "#0f2c42", 13), GD);
/* b13-4: cắt đường */
out[L + "b13-4.svg"] = wrap("Hai hình chồng nhau bị cắt thành nét viền đứt ở chỗ giao, kèm cây kéo", G("#f4799a") +
  `<rect x="40" y="38" width="76" height="76" rx="4" fill="none" stroke="${C.warm[2]}" stroke-width="4" stroke-dasharray="52 10"/><circle cx="116" cy="92" r="40" fill="none" stroke="${C.blue[2]}" stroke-width="4" stroke-dasharray="64 12"/>` +
  `<g transform="translate(176 56) rotate(-20)"><circle cx="-10" cy="22" r="9" fill="none" stroke="${C.rose[2]}" stroke-width="4"/><circle cx="10" cy="22" r="9" fill="none" stroke="${C.rose[2]}" stroke-width="4"/><path d="M-6,14L12,-18M6,14L-12,-18" stroke="${C.navy[2]}" stroke-width="5" stroke-linecap="round"/></g>`, GD);
/* b14-1: điểm neo */
out[L + "b14-1.svg"] = wrap("Đường uốn qua một điểm tròn và một điểm hình thoi", G("#35d0c2") +
  `<path d="M26,112C60,40 100,40 120,76S180,120 214,52" fill="none" stroke="${C.teal[1]}" stroke-width="7" stroke-linecap="round"/>` +
  `<circle cx="70" cy="62" r="9" fill="#fff" stroke="${C.warm[2]}" stroke-width="4"/>` + `<polygon points="120,64 132,76 120,88 108,76" fill="#fff" stroke="${C.rose[2]}" stroke-width="4"/>` + `<circle cx="26" cy="112" r="6" fill="${C.warm[1]}"/><circle cx="214" cy="52" r="6" fill="${C.warm[1]}"/>`, GD);
/* b14-2: Bézier tay cầm */
out[L + "b14-2.svg"] = wrap("Đường cong cùng hai tay cầm kéo ra từ điểm neo", G("#4cb2fa") +
  `<path d="M40,112C70,24 170,24 200,112" fill="none" stroke="${C.blue[1]}" stroke-width="7" stroke-linecap="round"/>` +
  `<path d="M40,112L70,24M200,112L170,24" stroke="${C.navy[1]}" stroke-width="2.6" stroke-dasharray="5 5"/>` +
  [[70, 24], [170, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y + 14}" r="7" fill="${C.warm[1]}" stroke="#fff" stroke-width="2.4"/>`).join("").replace(/cy="38"/g, 'cy="24"') + [[40, 112], [200, 112]].map(([x, y]) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="#fff" stroke="${C.rose[2]}" stroke-width="3.4"/>`).join(""), GD);
/* b14-3: hình khối -> đường */
out[L + "b14-3.svg"] = wrap("Hình chữ nhật chuyển thành đường có bốn điểm neo ở góc, mũi tên ở giữa", G("#ffc24d") +
  rect(24, 54, 66, 52, 6, C.warm[1]) + arrow(112, 80) + `<path d="M140,106V54h66v52z" fill="none" stroke="${C.warm[2]}" stroke-width="5" stroke-linejoin="round"/>` +
  [[140, 106], [140, 54], [206, 54], [206, 106]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="${C.rose[2]}" stroke-width="3.4"/>`).join(""), GD);
/* b14-4: chữ cong */
out[L + "b14-4.svg"] = wrap("Một dãy chấm chữ cái chạy theo đường vòng cung", G("#f4799a") +
  `<path d="M30,116A110,110 0 0 1 210,116" fill="none" stroke="${C.navy[0]}" stroke-width="3" stroke-dasharray="5 5"/>` +
  [..."CHÚC MỪNG"].map((ch, i, a) => { const t = Math.PI * (0.12 + 0.76 * i / (a.length - 1)), x = 120 - 92 * Math.cos(t), y = 134 - 92 * Math.sin(t) * 1.0; return ch == " " ? "" : `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(-90 + t * 180 / Math.PI)})">` + txt(0, 0, ch, 21, [C.rose[2], C.teal[2], C.warm[2]][i % 3]) + "</g>"; }).join(""), GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
