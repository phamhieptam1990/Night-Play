/* Sinh hình bước "Học" b17, b18 lớp 10 (3D isometric mềm, tự vẽ; cùng bộ hình khối với gen-tinhoc-learn-img-2.js). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-7.js */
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
/* b17-1: ba hộp nhãn trên kệ */
out[L + "b17-1.svg"] = wrap("Ba hộp có nhãn x, y, z trên kệ, mỗi hộp chứa một số", glow(120, 80, 112, "#4cb2fa") + shadow(120, 146, 104) +
  `<rect x="22" y="128" width="196" height="8" rx="4" fill="${C.navy[1]}"/>` +
  [[56, "x", "5", C.blue], [120, "y", "7", C.teal], [184, "z", "3", C.warm]].map(([cx, n, v, col]) => box(cx, 126, 22, 34, col, { pips: [[0, 1]] }) + chip(cx, 70, v, C.ivory, 30) + tag(cx, 112, n)).join(""), GD);
/* b17-2: x -> máy +1 -> y */
out[L + "b17-2.svg"] = wrap("Hộp x chứa 5 đi qua phép cộng 1 rồi đổ vào hộp y chứa 6", glow(120, 80, 110, "#ffc24d") + shadow(120, 146, 104) +
  box(46, 124, 22, 34, C.blue, { pips: [[0, 1]] }) + chip(46, 72, "5", C.ivory, 30) + tag(46, 108, "x") + arrow(84, 96) + gear(120, 92, 22, C.warm[1]) + txt(120, 98, "+1", 15, "#fff") +
  arrow(156, 96) + box(194, 124, 22, 34, C.teal, { pips: [[0, 1]] }) + chip(194, 72, "6", C.ivory, 30) + tag(194, 108, "y"), GD);
/* b17-3: đổi chỗ */
out[L + "b17-3.svg"] = wrap("Hai hộp x và y đổi giá trị cho nhau bằng hai mũi tên cong", glow(120, 80, 110, "#5ff3ff") + shadow(120, 146, 104) +
  box(60, 126, 24, 36, C.blue, { pips: [[0, 1]] }) + box(180, 126, 24, 36, C.teal, { pips: [[0, 1]] }) + tag(60, 112, "x") + tag(180, 112, "y") +
  chip(60, 62, "6", C.ivory, 30) + chip(180, 62, "5", C.warm, 30) + curve(76, 46, 164, 46, 14) + curve(164, 82, 76, 82, 108), GD);
/* b17-4: quy tắc đặt tên */
out[L + "b17-4.svg"] = wrap("Tên so_luong có dấu tích, tên 2so và my var bị gạch", glow(120, 80, 112, "#35d0c2") + shadow(120, 148, 100) +
  chip(100, 40, "so_luong", C.teal, 120) + ok(184, 40) + chip(100, 82, "2so", C.rose, 120) + bad(184, 82) + chip(100, 124, "my var", C.rose, 120) + bad(184, 124), GD);
/* b18-1: bàn phím -> băng chuyền -> hộp */
out[L + "b18-1.svg"] = wrap("Bàn phím đưa chữ vào hộp qua lệnh input", glow(120, 80, 110, "#4cb2fa") + shadow(120, 146, 104) +
  box(50, 124, 34, 16, C.navy) + keys(22, 98) + arrow(96, 102) + `<rect x="106" y="108" width="50" height="10" rx="5" fill="${C.navy[1]}"/>` + chip(131, 92, "12", C.rose, 40) +
  arrow(166, 102) + box(204, 124, 22, 32, C.teal, { pips: [[0, 1]] }) + tag(204, 112, "n"), GD);
/* b18-2: xâu -> máy int -> số */
out[L + "b18-2.svg"] = wrap("Xâu 12 đi vào máy int và ra số 12", glow(120, 80, 110, "#f4799a") + shadow(120, 146, 104) +
  chip(34, 96, '"12"', C.rose, 46) + arrow(68, 96) + box(120, 124, 30, 42, C.navy, { pips: [[0, 1], [-.4, 1.3]] }) + txt(120, 86, "int()", 14, "#fff") +
  arrow(172, 96) + chip(208, 96, "12", C.teal, 38), GD);
/* b18-3: máy báo lỗi */
out[L + "b18-3.svg"] = wrap("Máy int gặp xâu 10.35 thì báo lỗi", glow(120, 80, 110, "#f4799a") + shadow(120, 146, 104) +
  chip(40, 96, '"10.35"', C.rose, 62) + arrow(86, 96) + box(130, 124, 30, 42, C.navy, { pips: [[0, 1]], pip: "#f4799a" }) + txt(130, 86, "int()", 14, "#fff") +
  bad(190, 78) + `<rect x="170" y="94" width="58" height="22" rx="8" fill="${C.rose[1]}" stroke="#fff" stroke-width="1.6"/>` + txt(199, 110, "Error", 13, "#0b2338"), GD);
/* b18-4: print ra màn hình */
out[L + "b18-4.svg"] = wrap("Hộp n đưa giá trị 9 ra màn hình bằng lệnh print", glow(120, 80, 110, "#5ff3ff") + shadow(120, 146, 104) +
  box(48, 124, 22, 32, C.blue, { pips: [[0, 1]] }) + tag(48, 112, "n") + arrow(92, 102) +
  `<rect x="112" y="46" width="108" height="72" rx="10" fill="${C.navy[2]}" stroke="#fff" stroke-width="2"/><rect x="118" y="52" width="96" height="60" rx="6" fill="#0f2c42"/>` +
  txt(124, 72, "&gt; 9", 18, "#5ff3ff", "start") + txt(124, 98, "&gt; _", 16, "#35d0c2", "start") + `<rect x="150" y="118" width="44" height="7" rx="3" fill="${C.navy[1]}"/>`, GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
