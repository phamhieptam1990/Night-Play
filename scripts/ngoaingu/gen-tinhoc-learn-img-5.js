/* Sinh hình bước "Học" b06 lớp 10 (3D isometric mềm, tự vẽ; cùng bộ hình khối với gen-tinhoc-learn-img-2.js). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-5.js */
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
const wavePath = (x0, x1, cy, a, cyc) => { let d = ""; for (let i = 0; i <= 60; i++) { const t = i / 60; d += (i ? "L" : "M") + f(x0 + (x1 - x0) * t) + "," + f(cy - a * Math.sin(t * cyc * 2 * Math.PI)); } return d; };
const tile = (x, y, s, col, r = 3) => `<rect x="${f(x)}" y="${f(y)}" width="${s}" height="${s}" rx="${r}" fill="${col}"/>`;
/* b06-1: sóng liên tục -> các cột mẫu bậc thang */
{
  const cols = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = Math.sin(((i + .5) / 8) * 2 * Math.PI); const hh = 20 + 22 * (a + 1); return box(40 + i * 23, 138, 10.5, hh, [C.blue, C.teal][i % 2] , { pips: [[0, 1]] }); }).join("");
  out[L + "b06-1.svg"] = wrap("Sóng âm liên tục đổi thành các cột bậc thang số", glow(120, 70, 110, "#4cb2fa") + shadow(120, 146, 100) +
    `<path d="${wavePath(26, 214, 50, 26, 1)}" fill="none" stroke="#5ff3ff" stroke-width="4" stroke-linecap="round"/><path d="${wavePath(26, 214, 50, 26, 1)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${f(40 + i * 23 + 3)}" cy="${f(50 - 26 * Math.sin(((i + .5) / 8) * 2 * Math.PI))}" r="3.6" fill="#ffc24d" stroke="#fff" stroke-width="1.4"/>`).join("") + cols, GD);
}
/* b06-2: lưới điểm ảnh */
{
  const pal = [C.blue[1], C.teal[1], C.warm[1], C.rose[1], C.navy[1], C.ivory[1]], t = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) t.push(tile(46 + c * 21, 24 + r * 21, 18, pal[(c * 3 + r * 5 + (c ^ r)) % pal.length]));
  out[L + "b06-2.svg"] = wrap("Lưới ô vuông nhiều màu ghép thành bức ảnh", glow(120, 76, 112, "#ffc24d") + shadow(120, 146, 92) + t.join("") +
    `<rect x="46" y="24" width="18" height="18" rx="3" fill="none" stroke="#fff" stroke-width="3"/><rect x="42" y="20" width="26" height="26" rx="5" fill="none" stroke="#5ff3ff" stroke-width="2.4" stroke-dasharray="5 4"/>`, GD);
}
/* b06-3: ba kênh đỏ lục lam trộn ra màu mới */
out[L + "b06-3.svg"] = wrap("Ba khối đỏ lục lam trộn thành khối màu mới", glow(120, 80, 108, "#f4799a") + shadow(120, 146, 100) +
  box(46, 90, 20, 30, C.rose, { pips: [[0, 1]], pip: "#fff" }) + box(46, 132, 20, 30, C.teal, { pips: [[0, 1]], pip: "#fff" }) + box(46, 48, 20, 30, C.blue, { pips: [[0, 1]], pip: "#fff" }) +
  arrow(90, 48) + arrow(90, 90) + arrow(90, 132) + box(170, 112, 40, 52, C.warm, { pips: [[0, 1], [-.4, 1.3]], pip: "#fff" }) +
  "", GD);
/* b06-4: bàn ép nén khối to thành khối nhỏ */
out[L + "b06-4.svg"] = wrap("Khối dữ liệu lớn được ép thành khối nhỏ bởi bàn ép", glow(120, 80, 108, "#35d0c2") + shadow(120, 146, 100) +
  box(62, 126, 36, 62, C.navy, { pips: [[0, 1], [-.4, 1.3], [.3, 1.6]] }) + arrow(112, 100) + arrow(122, 100) +
  box(176, 126, 24, 20, C.teal, { pips: [[0, 1]] }) + `<polygon points="${P([[146, 66], [176, 51], [206, 66], [176, 81]])}" fill="${C.ivory[1]}"/><polygon points="${P([[146, 66], [176, 81], [176, 87], [146, 72]])}" fill="${C.ivory[2]}"/><polygon points="${P([[206, 66], [176, 81], [176, 87], [206, 72]])}" fill="${C.navy[1]}"/>` +
  `<rect x="173" y="22" width="6" height="30" rx="3" fill="${C.navy[1]}"/>`, GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
