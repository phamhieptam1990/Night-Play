/* Sinh hình bước "Học" b07 + b15 lớp 10 (3D isometric mềm, tự vẽ; cùng bộ hình khối với gen-tinhoc-learn-img-2.js). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-3.js */
const fs = require("fs"), path = require("path");
const TH = path.join(__dirname, "../../landing/tinhoc");
const C = {
  blue: ["#a6dcff", "#4cb2fa", "#2878bd"], navy: ["#86adca", "#4f7f9f", "#2f5a78"], warm: ["#fff0b0", "#ffc24d", "#e08f1c"],
  ivory: ["#ffffff", "#e3ebff", "#b4c4ec"], teal: ["#9ff7ee", "#35d0c2", "#1a8f8c"], rose: ["#ffc9d6", "#f4799a", "#c04570"],
};
const f = (n) => +n.toFixed(1);
const P = (pts) => pts.map((p) => f(p[0]) + "," + f(p[1])).join(" ");
function box(cx, cy, s, ht, col, o = {}) {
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
const wrap = (label, body, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="240" height="160" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
const GD = grad("#4cb2fa") + grad("#ffc24d") + grad("#5ff3ff") + grad("#35d0c2");
const wifi = (cx, cy, s, col = "#5ff3ff") => [1, 2, 3].map((i) => `<path d="M${cx - s * i * .55},${cy - s * i * .3}a${s * i * .62},${s * i * .62} 0 0 1 ${s * i * 1.1},0" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" opacity="${1.1 - i * .22}"/>`).join("") + `<circle cx="${cx}" cy="${cy + 2}" r="3.4" fill="${col}"/>`;
const link = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5ff3ff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 8"/>`;
const cloud = (cx, cy, s) => `<path d="M${cx - s},${cy + s * .4}a${s * .5},${s * .5} 0 0 1 ${s * .2},-${s * .9}a${s * .7},${s * .7} 0 0 1 ${s * 1.3},-${s * .1}a${s * .5},${s * .5} 0 0 1 ${s * .3},${s}z" fill="${C.ivory[0]}" stroke="${C.blue[1]}" stroke-width="2.4" stroke-linejoin="round"/>`;
const out = {};
const L = "lop-10/img/learn/";
const circ = (cx, cy, r, c, o = ".8") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="${o}"/>`;
const bulb = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r * 1.9}" fill="url(#g${"#ffc24d".slice(1)})"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.warm[1]}"/><path d="M${cx - r * .4},${cy + r * 1.4}h${r * .8}" stroke="${C.navy[1]}" stroke-width="4" stroke-linecap="round"/>`;
/* ---- b07 ---- */
out[L + "b07-1.svg"] = wrap("Điện thoại khối nổi có lưới ứng dụng, toả sóng và bóng đèn", glow(120, 78, 110, "#4cb2fa") + shadow(120, 144, 82) + box(120, 128, 40, 58, C.blue, { pips: [[0, 1]], pip: "#fff" }) +
  box(104, 62, 8, 6, C.rose) + box(124, 72, 8, 6, C.warm) + box(104, 82, 8, 6, C.teal) + box(144, 62, 8, 6, C.navy) + wifi(120, 28, 13) + bulb(200, 62, 11) + box(48, 128, 14, 16, C.navy, { pips: [[0, 1]] }), GD);
out[L + "b07-2.svg"] = wrap("Điện thoại mổ xẻ: pin, camera, loa và SIM nối vào chip", glow(120, 84, 105, "#5ff3ff") + shadow(120, 144, 100) + box(120, 108, 52, 12, C.ivory) + box(120, 104, 18, 12, C.navy, { pips: [[0, 1]] }) +
  box(66, 100, 14, 22, C.teal) + `<circle cx="168" cy="80" r="14" fill="#0f2c42"/><circle cx="168" cy="80" r="9" fill="${C.blue[1]}"/><circle cx="165" cy="77" r="3" fill="#fff" opacity=".8"/>` + box(72, 68, 10, 8, C.rose) + `<rect x="160" y="108" width="22" height="26" rx="4" fill="${C.warm[1]}"/>` +
  link(80, 96, 104, 102) + link(150, 88, 136, 100) + link(160, 118, 138, 108) + link(82, 72, 106, 96), GD);
out[L + "b07-3.svg"] = wrap("Ba khối ứng dụng, khối bên phải nối lên đám mây", glow(120, 78, 110, "#4cb2fa") + shadow(120, 144, 100) + box(52, 128, 26, 34, C.blue, { pips: [[0, 1]] }) + box(120, 128, 26, 34, C.warm, { pips: [[0, 1]], pip: "#fff" }) + box(188, 128, 26, 34, C.teal, { pips: [[0, 1]], pip: "#fff" }) +
  cloud(188, 54, 24) + link(188, 78, 188, 98) + wifi(52, 66, 10) + `<path d="M104,56h32M110,66h20" stroke="${C.warm[2]}" stroke-width="4" stroke-linecap="round"/>`, GD);
out[L + "b07-4.svg"] = wrap("Cây thư mục nhiều tầng, một nhánh nối lên đám mây", glow(120, 80, 105, "#35d0c2") + shadow(120, 146, 100) + box(120, 56, 20, 12, C.warm) + link(110, 64, 70, 94) + link(130, 64, 170, 94) +
  box(70, 104, 18, 12, C.blue) + box(170, 104, 18, 12, C.blue) + link(60, 112, 40, 130) + link(80, 112, 100, 130) + box(40, 142, 12, 10, C.teal) + box(100, 142, 12, 10, C.teal) + cloud(202, 40, 18) + link(176, 88, 196, 56), GD);
/* ---- b15 ---- */
out[L + "b15-1.svg"] = wrap("Trang giấy chia ô: tiêu đề, hình, chữ và logo", glow(120, 80, 105, "#ffc24d") + shadow(120, 146, 100) + `<rect x="36" y="22" width="168" height="112" rx="10" fill="${C.ivory[0]}" stroke="${C.navy[1]}" stroke-width="3"/>` +
  `<rect x="46" y="30" width="148" height="22" rx="5" fill="${C.warm[1]}"/><path d="M60,41h70" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="46" y="58" width="68" height="66" rx="5" fill="${C.blue[1]}"/><path d="M52,114l20,-24l14,16l10,-10l14,18z" fill="${C.teal[1]}"/>` +
  `<path d="M124,66h62M124,78h62M124,90h40" stroke="${C.navy[1]}" stroke-width="4.4" stroke-linecap="round"/><circle cx="172" cy="112" r="11" fill="${C.rose[1]}"/>`, GD);
const ar = (x, y) => `<path d="M${x},${y}h26M${x + 18},${y - 7}l8,7l-8,7" fill="none" stroke="#5ff3ff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const mk = `<mask id="mk"><rect width="240" height="160" fill="#fff"/><circle cx="206" cy="118" r="22" fill="#000"/></mask>`;
out[L + "b15-2.svg"] = wrap("Hai hình tròn chồng nhau: Union gộp thành một hình, Difference cắt bớt", glow(120, 80, 105, "#4cb2fa") + shadow(120, 148, 100) +
  circ(46, 50, 24, C.blue[1], ".85") + circ(68, 50, 24, C.warm[1], ".85") + ar(104, 50) + circ(166, 50, 24, C.blue[1], "1") + circ(188, 50, 24, C.blue[1], "1") +
  circ(46, 112, 24, C.blue[1], ".85") + circ(68, 112, 24, C.warm[1], ".85") + ar(104, 112) + `<circle cx="184" cy="118" r="26" fill="${C.blue[1]}" mask="url(#mk)"/>`, GD + mk);
out[L + "b15-3.svg"] = wrap("Ba lớp hình xếp chồng được gom lại thành một nhóm", glow(120, 80, 105, "#35d0c2") + shadow(120, 146, 90) + box(110, 134, 44, 14, C.navy) + box(110, 112, 36, 14, C.blue) + box(110, 90, 28, 14, C.warm, { pips: [[0, 1]] }) +
  `<path d="M168,52q12,0 12,12v50q0,12 -12,12 M180,90h14" fill="none" stroke="#5ff3ff" stroke-width="4" stroke-linecap="round"/><rect x="198" y="78" width="24" height="24" rx="6" fill="${C.teal[1]}"/>`, GD);
let grid = "";
for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) grid += `<rect x="${34 + i * 14}" y="${34 + j * 14}" width="12" height="12" rx="2" fill="${[C.blue, C.teal, C.warm, C.rose][(i + j) % 4][1]}"/>`;
out[L + "b15-4.svg"] = wrap("Lưới điểm ảnh được xuất ra tệp PNG", glow(120, 80, 105, "#5ff3ff") + shadow(120, 146, 100) + `<rect x="28" y="28" width="96" height="66" rx="8" fill="${C.ivory[0]}" stroke="${C.navy[1]}" stroke-width="3"/>` + grid +
  `<path d="M132,62h28M152,54l10,8l-10,8" fill="none" stroke="#5ff3ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` + box(196, 112, 24, 40, C.teal) + `<text x="196" y="84" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="900" fill="#fff">PNG</text>`, GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
