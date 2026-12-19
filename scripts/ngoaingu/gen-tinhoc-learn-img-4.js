/* Sinh hình bước "Học" b08 + b10 lớp 10 (mạng máy tính, khai thác Internet) (3D isometric mềm, tự vẽ; cùng bộ hình khối với gen-tinhoc-learn-img.js). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-4.js */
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

/* ---- b08 / b10 ---- */
const cloud = (cx, cy, k, col) => `<path d="M${cx - 30 * k},${cy + 14 * k}a${15 * k},${15 * k} 0 0 1 ${-2 * k},${-28 * k}a${20 * k},${20 * k} 0 0 1 ${38 * k},${-6 * k}a${15 * k},${15 * k} 0 0 1 ${8 * k},${34 * k}z" fill="${col[1]}"/>` +
  `<path d="M${cx - 30 * k},${cy + 14 * k}a${15 * k},${15 * k} 0 0 1 ${-2 * k},${-28 * k}a${20 * k},${20 * k} 0 0 1 ${38 * k},${-6 * k}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round"/>`;
const win = (x, y, w, hh, col) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="7" fill="${C.ivory[0]}" stroke="${col}" stroke-width="3"/><rect x="${x}" y="${y}" width="${w}" height="11" rx="7" fill="${col}"/>` +
  `<circle cx="${x + 9}" cy="${y + 5.5}" r="2.2" fill="#fff"/><circle cx="${x + 16}" cy="${y + 5.5}" r="2.2" fill="#fff"/>`;
const L = "lop-10/img/learn/";
/* ---- b08 ---- */
out[L + "b08-1.svg"] = wrap("Ba máy nối với nhau bằng dây sáng: mạng máy tính", glow(120, 80, 105, "#5ff3ff") + shadow(120, 144, 100) + box(120, 94, 22, 18, C.teal, { pips: [[0, 1]] }) +
  box(44, 122, 22, 32, C.blue, { pips: [[0, 1]] }) + box(196, 122, 22, 32, C.warm, { pips: [[0, 1]], pip: "#fff" }) + box(120, 140, 14, 14, C.rose, { pips: [[0, 1]] }) + link(60, 100, 102, 84) + link(180, 100, 138, 84), GD);
out[L + "b08-2.svg"] = wrap("Cụm máy nối switch ở nhà rồi nối đám mây Internet: LAN và Internet", glow(120, 78, 110, "#4cb2fa") + shadow(120, 146, 100) + box(34, 128, 18, 26, C.blue, { pips: [[0, 1]] }) +
  box(34, 70, 18, 26, C.navy, { pips: [[0, 1]] }) + box(94, 100, 20, 14, C.teal, { pips: [[0, 1], [-.4, 1.3]] }) + link(48, 118, 80, 104) + link(48, 82, 80, 96) + link(116, 96, 168, 62) +
  cloud(186, 50, 1, C.ivory) + `<rect x="168" y="28" width="38" height="0" fill="none"/>` + wifi(186, 128, 12), GD);
out[L + "b08-3.svg"] = wrap("Đám mây có ba tầng dịch vụ xếp chồng", glow(120, 70, 110, "#4cb2fa") + shadow(120, 146, 90) + cloud(120, 40, 1, C.ivory) +
  box(120, 142, 44, 18, C.navy, { pips: [[0, 1]] }) + box(120, 124, 44, 18, C.blue, { pips: [[0, 1]] }) + box(120, 106, 44, 18, C.teal, { pips: [[0, 1]] }) + `<path d="M120,66v14" stroke="#5ff3ff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 7"/>`, GD);
out[L + "b08-4.svg"] = wrap("Cảm biến và bóng đèn thông minh gửi dữ liệu về trung tâm: IoT", glow(120, 78, 108, "#ffc24d") + shadow(120, 146, 100) + box(120, 112, 26, 20, C.teal, { pips: [[0, 1]] }) +
  bulb(48, 60, 17, true) + box(196, 128, 18, 26, C.rose, { pips: [[0, 1]], pip: "#fff" }) + wifi(120, 72, 12) + link(66, 76, 102, 100) + link(190, 100, 138, 108), GD);
/* ---- b10 ---- */
out[L + "b10-1.svg"] = wrap("Hai khung chữ có mũi tên đổi chiều: dịch trực tuyến", glow(120, 80, 105, "#4cb2fa") + shadow(120, 144, 100) + win(20, 40, 80, 68, C.blue[1]) + win(140, 40, 80, 68, C.teal[1]) +
  `<path d="M32,66h44M32,78h30M32,90h38" stroke="${C.navy[1]}" stroke-width="4" stroke-linecap="round"/><path d="M152,66h44M152,78h34M152,90h40" stroke="${C.teal[2]}" stroke-width="4" stroke-linecap="round"/>` +
  `<circle cx="120" cy="74" r="14" fill="${C.warm[1]}"/><path d="M112,71h16m-4,-4l4,4l-4,4M128,78h-16m4,-4l-4,4l4,4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`, GD);
out[L + "b10-2.svg"] = wrap("Thanh địa chỉ trình duyệt có đường dẫn URL", glow(120, 78, 108, "#5ff3ff") + shadow(120, 146, 100) + win(24, 34, 192, 96, C.blue[1]) +
  `<rect x="36" y="52" width="168" height="20" rx="10" fill="${C.ivory[1]}" stroke="${C.blue[1]}" stroke-width="2"/><circle cx="50" cy="62" r="5" fill="${C.teal[1]}"/><path d="M62,62h86" stroke="${C.navy[1]}" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="M154,62h38" stroke="${C.warm[2]}" stroke-width="4" stroke-linecap="round"/><path d="M40,88h120M40,100h90M40,112h104" stroke="${C.navy[0]}" stroke-width="4" stroke-linecap="round"/>`, GD);
out[L + "b10-3.svg"] = wrap("Quả cầu tên miền đổi thành địa chỉ máy chủ: DNS", glow(120, 76, 108, "#ffc24d") + shadow(120, 146, 90) + box(48, 122, 20, 28, C.navy, { pips: [[0, 1]] }) + box(192, 122, 20, 28, C.teal, { pips: [[0, 1]] }) +
  `<circle cx="120" cy="64" r="30" fill="${C.blue[1]}"/><ellipse cx="120" cy="64" rx="12" ry="30" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4"/><path d="M90,64h60M96,46h48M96,82h48" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" fill="none"/>` +
  link(60, 100, 98, 84) + link(180, 100, 142, 84), GD);
out[L + "b10-4.svg"] = wrap("Cuốn sách mở trên đám mây: học liệu mở", glow(120, 78, 108, "#35d0c2") + shadow(120, 146, 90) + cloud(120, 44, 1, C.ivory) +
  `<path d="M120,100v32c-14,-10 -34,-10 -58,-4v-34c24,-6 44,-6 58,6z" fill="${C.blue[1]}"/><path d="M120,100v32c14,-10 34,-10 58,-4v-34c-24,-6 -44,-6 -58,6z" fill="${C.teal[1]}"/>` +
  `<path d="M120,100v32" stroke="#fff" stroke-width="2.4"/><path d="M72,104c14,-2 28,0 42,6M126,110c14,-6 28,-8 42,-6" stroke="#fff" stroke-opacity=".8" stroke-width="3" fill="none" stroke-linecap="round"/>`, GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
