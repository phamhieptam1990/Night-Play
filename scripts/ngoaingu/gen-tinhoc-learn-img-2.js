/* Sinh hình bước "Học" b02 + b09 lớp 10 (3D isometric mềm, tự vẽ; cùng bộ hình khối với gen-tinhoc-learn-img.js). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-2.js */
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
const GD = grad("#4cb2fa") + grad("#ffc24d") + grad("#5ff3ff");
const out = {};
const wifi = (cx, cy, s, col = "#5ff3ff") => [1, 2, 3].map((i) => `<path d="M${cx - s * i * .55},${cy - s * i * .3}a${s * i * .62},${s * i * .62} 0 0 1 ${s * i * 1.1},0" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" opacity="${1.1 - i * .22}"/>`).join("") + `<circle cx="${cx}" cy="${cy + 2}" r="3.4" fill="${col}"/>`;
const link = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5ff3ff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 8"/>`;
const bug = (cx, cy, r, col) => `<g><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${f(r * 1.15)}" fill="${col}"/>` + [-1, 0, 1].map((k) => `<path d="M${cx - r},${cy + k * r * .55}l-${r * .7},${k * r * .35} M${cx + r},${cy + k * r * .55}l${r * .7},${k * r * .35}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`).join("") +
  `<circle cx="${cx - r * .38}" cy="${cy - r * .35}" r="${f(r * .17)}" fill="#fff"/><circle cx="${cx + r * .38}" cy="${cy - r * .35}" r="${f(r * .17)}" fill="#fff"/><path d="M${cx - r * .3},${cy + r * .25}h${r * .6}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></g>`;
const shield = (cx, cy, s, col) => `<path d="M${cx},${cy - s}L${cx + s * .85},${cy - s * .65}V${cy + s * .1}C${cx + s * .85},${cy + s * .6} ${cx + s * .4},${cy + s * .9} ${cx},${cy + s}C${cx - s * .4},${cy + s * .9} ${cx - s * .85},${cy + s * .6} ${cx - s * .85},${cy + s * .1}V${cy - s * .65}Z" fill="${col}" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>`;
const L = "lop-10/img/learn/";
/* ---- b02 ---- */
out[L + "b02-1.svg"] = wrap("Điện thoại khối nổi toả sóng Wi-Fi: thiết bị thông minh", glow(120, 78, 110, "#4cb2fa") + shadow(120, 142, 80) + box(120, 128, 40, 58, C.blue, { pips: [[0, 1], [-.4, 1.4]], pip: "#fff" }) + wifi(120, 52, 14) + bulb(196, 50, 12, true) + box(54, 128, 16, 18, C.navy, { pips: [[0, 1]] }), GD);
out[L + "b02-2.svg"] = wrap("Hai khối nối với nhau bằng dây sáng: kết nối và tự chủ", glow(120, 80, 100, "#5ff3ff") + shadow(120, 142, 100) + box(54, 124, 28, 38, C.blue, { pips: [[0, 1]] }) + box(186, 124, 28, 38, C.teal, { pips: [[0, 1]], pip: "#fff" }) + link(84, 96, 156, 96) + gear(120, 96, 14, C.ivory[1]) + wifi(54, 54, 10) + wifi(186, 54, 10), GD);
out[L + "b02-3.svg"] = wrap("Trung tâm sáng nối bốn thiết bị: Internet vạn vật", glow(120, 80, 105, "#5ff3ff") + shadow(120, 144, 100) + box(120, 100, 26, 20, C.warm, { pips: [[0, 1]], pip: "#fff" }) +
  box(40, 66, 17, 18, C.blue, { pips: [[0, 1]] }) + box(200, 66, 17, 18, C.teal, { pips: [[0, 1]] }) + box(44, 136, 17, 18, C.navy, { pips: [[0, 1]] }) + box(196, 136, 17, 18, C.rose, { pips: [[0, 1]] }) +
  link(52, 56, 104, 84) + link(188, 56, 136, 84) + link(54, 126, 104, 108) + link(186, 126, 136, 108), GD);
out[L + "b02-4.svg"] = wrap("Cầu thang bốn bậc dẫn tới bóng đèn: bốn cuộc cách mạng công nghiệp", glow(130, 60, 100, "#ffc24d") + shadow(120, 144, 100) +
  [0, 1, 2, 3].map((i) => box(48 + i * 46, 136 - i * 10, 21, 16 + i * 16, [C.navy, C.blue, C.teal, C.warm][i], { pips: [[0, 1]] })).join("") + bulb(186, 28, 16, true) + gear(52, 64, 13, C.ivory[1]), GD);
/* ---- b09 ---- */
out[L + "b09-1.svg"] = wrap("Con bọ nằm trên khối dữ liệu: mã độc", glow(120, 78, 110, "#f4799a") + shadow(120, 142, 85) + box(120, 128, 42, 36, C.navy, { pips: [[0, 1], [-.4, 1.3]] }) + bug(120, 70, 20, C.rose[1]) + `<path d="M192,44l12,22h-24z" fill="${C.warm[1]}"/><path d="M192,52v8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`, GD);
out[L + "b09-2.svg"] = wrap("Ba khối khác nhau: virus, worm và trojan", glow(120, 78, 110, "#4cb2fa") + shadow(120, 144, 100) + box(48, 128, 24, 34, C.rose, { pips: [[0, 1]], pip: "#fff" }) + box(120, 128, 24, 34, C.warm, { pips: [[0, 1]], pip: "#fff" }) + box(192, 128, 24, 34, C.teal, { pips: [[0, 1]], pip: "#fff" }) +
  bug(48, 58, 13, C.rose[1]) + wifi(120, 62, 10, C.warm[1]) + `<rect x="178" y="48" width="28" height="22" rx="5" fill="${C.teal[1]}"/><path d="M184,50l8,10l8,-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, GD);
out[L + "b09-3.svg"] = wrap("Phong thư lạ có dấu cảnh báo: thư lừa đảo", glow(120, 80, 105, "#ffc24d") + shadow(120, 142, 85) + box(120, 124, 48, 30, C.ivory) + `<path d="M72,92l48,30l48,-30" fill="none" stroke="${C.blue[1]}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` +
  `<path d="M120,22l22,40h-44z" fill="${C.warm[1]}" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><path d="M120,34v12" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="54" r="2.6" fill="#fff"/>`, GD);
out[L + "b09-4.svg"] = wrap("Khiên sáng có dấu tích che chắn khối dữ liệu", glow(120, 76, 110, "#35d0c2") + shadow(120, 144, 85) + box(120, 134, 38, 26, C.navy, { pips: [[0, 1]] }) + shield(120, 70, 44, C.teal[1]) + `<path d="M100,70l14,14l26,-30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
