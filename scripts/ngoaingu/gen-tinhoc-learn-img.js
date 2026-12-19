/* Sinh hình minh hoạ bước "Học" b01 lớp 10 + icon ví dụ/máy cho widget ống xử lí (3D isometric mềm, tự vẽ).
   Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img.js   (docs/TINHOC-FORMAT.md mục learn) */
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
/* 1. Dữ liệu: khối và kí hiệu rời rạc, chưa sáng */
out["lop-10/img/learn/b01-1.svg"] = wrap("Những khối số và kí hiệu rải rác, chưa có ý nghĩa gì", glow(120, 84, 110, "#4cb2fa") + shadow(120, 140, 92) +
  box(62, 118, 26, 26, C.navy, { pips: [[0, 1], [-.4, .75], [.4, 1.25]] }) + box(128, 130, 22, 20, C.navy, { pips: [[0, 1]] }) +
  box(176, 108, 24, 34, C.navy, { pips: [[-.35, .8], [.35, 1.2], [0, 1]] }) + box(104, 92, 20, 22, C.blue, { pips: [[0, 1], [-.4, 1.3], [.4, .7]], pip: "#fff" }) +
  box(150, 74, 17, 16, C.navy, { pips: [[0, 1]] }) +
  `<circle cx="48" cy="62" r="11" fill="${C.blue[1]}" opacity=".85"/><circle cx="44" cy="58" r="4" fill="#fff" opacity=".6"/>` +
  `<polygon points="196,52 208,72 184,72" fill="${C.teal[1]}" opacity=".85"/><rect x="86" y="40" width="20" height="14" rx="4" fill="${C.ivory[1]}" opacity=".85"/>` +
  `<path d="M30,96 l8,-8 m0,8 l-8,-8" stroke="#8fd3ff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`, GD);
/* 2. Thông tin: bóng đèn sáng trên cột số liệu có ý nghĩa */
out["lop-10/img/learn/b01-2.svg"] = wrap("Bóng đèn sáng trên các cột số liệu: dữ liệu đã có ý nghĩa", glow(120, 70, 105, "#ffc24d") + shadow(120, 142, 90) +
  box(120, 134, 70, 12, C.ivory) + box(84, 124, 15, 18, C.blue) + box(120, 124, 15, 34, C.teal) + box(156, 124, 15, 52, C.blue, { pip: "#fff" }) +
  bulb(120, 38, 22) + `<path d="M120,2v8M84,16l5,6M156,16l-5,6M70,40h8M170,40h-8" stroke="${C.warm[1]}" stroke-width="3.4" stroke-linecap="round"/>` +
  `<circle cx="196" cy="108" r="16" fill="${C.teal[1]}"/><path d="M188,108l6,6l11,-12" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`, GD);
/* 3. Xử lí: dữ liệu vào máy, thông tin ra */
out["lop-10/img/learn/b01-3.svg"] = wrap("Máy xử lí nhận các khối dữ liệu rồi đưa ra một khối thông tin sáng", glow(120, 80, 110, "#4cb2fa") + glow(206, 90, 40, "#ffc24d") + shadow(120, 142, 100) +
  box(30, 128, 14, 14, C.navy, { pips: [[0, 1]] }) + box(30, 100, 14, 14, C.navy, { pips: [[0, 1], [-.4, 1.2]] }) + box(52, 114, 14, 14, C.navy, { pips: [[0, 1]] }) + arrow(78, 108) +
  box(122, 126, 42, 52, C.blue) + `<rect x="96" y="96" width="22" height="22" rx="5" fill="#0f2c42" transform="skewY(26.6)" transform-origin="96 96"/>` +
  gear(122, 62, 17, C.ivory[1]) + `<rect x="150" y="98" width="14" height="6" rx="3" fill="#5ff3ff" opacity=".9" transform="skewY(-26.6)" transform-origin="150 98"/>` +
  arrow(176, 108) + box(210, 126, 18, 24, C.warm, { pips: [[0, 1]], pip: "#fff" }), GD);
/* 4. Đơn vị: 8 bit = 1 byte, bậc thang tăng dần */
out["lop-10/img/learn/b01-4.svg"] = wrap("Cầu thang năm bậc đơn vị thông tin, mỗi bậc lớn hơn bậc dưới nhiều lần", glow(130, 78, 105, "#5ff3ff") + shadow(125, 142, 100) +
  [0, 1, 2, 3, 4].map((i) => box(36 + i * 38, 132 - i * 8, 17, 14 + i * 14, [C.navy, C.blue, C.teal, C.warm, C.rose][i])).join("") +
  `<g>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${24 + i * 11}" y="22" width="8" height="8" rx="2" fill="${i < 8 ? "#5ff3ff" : "#fff"}" opacity="${i % 2 ? 1 : .55}"/>`).join("")}</g>` +
  `<path d="M120,40 l0,10 m-6,-5 l6,6 l6,-6" fill="none" stroke="#5ff3ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(-30 -8)"/>`, GD);
/* icon ví dụ cho nút chọn (96x96) + máy xử lí */
const sq = (l, b, d = "") => wrap(l, b + d, GD, "0 0 96 96");
out["engine/img/pipe/score.svg"] = sq("Bảng điểm có ngôi sao", shadow(48, 84, 30) + box(48, 76, 30, 8, C.ivory) + `<rect x="24" y="22" width="48" height="52" rx="8" fill="${C.ivory[0]}" stroke="${C.blue[1]}" stroke-width="3"/>` +
  `<path d="M34,36h28M34,46h28M34,56h16" stroke="${C.blue[1]}" stroke-width="4" stroke-linecap="round"/><path d="M68,50l4,8l9,1l-6.5,6l1.7,9l-8.2,-4.5l-8.2,4.5l1.7,-9l-6.5,-6l9,-1z" fill="${C.warm[1]}" stroke="${C.warm[2]}" stroke-width="2" stroke-linejoin="round"/>`);
out["engine/img/pipe/weather.svg"] = sq("Mặt trời sau đám mây", glow(46, 40, 40, "#ffc24d") + `<circle cx="42" cy="36" r="17" fill="${C.warm[1]}"/><ellipse cx="36" cy="30" rx="5" ry="7" fill="#fff" opacity=".6"/>` +
  `<path d="M42,8v6M16,36h6M62,36h6M24,18l4,4M60,18l-4,4" stroke="${C.warm[1]}" stroke-width="3.4" stroke-linecap="round"/>` +
  `<path d="M30,76a13,13 0 0 1 2,-25a18,18 0 0 1 34,-2a14,14 0 0 1 2,27z" fill="${C.ivory[1]}" stroke="${C.blue[1]}" stroke-width="3" stroke-linejoin="round"/><path d="M36,62a10,10 0 0 1 10,-8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`);
out["engine/img/pipe/medical.svg"] = sq("Nhiệt kế và dấu thập y tế", shadow(48, 86, 28) + `<rect x="18" y="26" width="60" height="56" rx="14" fill="${C.rose[1]}"/><rect x="18" y="26" width="60" height="30" rx="14" fill="#fff" opacity=".22"/>` +
  `<path d="M48,38v32M32,54h32" stroke="#fff" stroke-width="9" stroke-linecap="round"/><rect x="60" y="8" width="12" height="38" rx="6" fill="${C.ivory[0]}" stroke="${C.blue[2]}" stroke-width="2.6" transform="rotate(18 66 27)"/>` +
  `<circle cx="73" cy="44" r="8" fill="${C.rose[1]}" stroke="${C.blue[2]}" stroke-width="2.6"/>`);
out["engine/img/pipe/keyboard.svg"] = sq("Bàn phím với các phím sáng", shadow(48, 84, 36) + box(48, 74, 38, 12, C.navy) +
  [[-22, 52], [-8, 52], [6, 52], [20, 52]].map(([dx, y]) => `<rect x="${42 + dx - 6}" y="${y - 4}" width="12" height="9" rx="3" fill="${dx === 6 ? "#5ff3ff" : C.ivory[1]}"/>`).join("") +
  [[-15, 63], [-1, 63], [13, 63]].map(([dx, y]) => `<rect x="${44 + dx - 6}" y="${y - 3}" width="12" height="8" rx="3" fill="${C.ivory[1]}" opacity=".9"/>`).join("") + glow(48, 48, 40, "#5ff3ff"));
out["engine/img/pipe/machine.svg"] = sq("Máy xử lí có bánh răng", glow(48, 50, 44, "#4cb2fa") + shadow(48, 86, 36) + box(48, 78, 30, 40, C.blue) + gear(48, 34, 15, C.ivory[1]) +
  `<rect x="56" y="62" width="12" height="7" rx="3.5" fill="#5ff3ff" transform="skewY(-26.6)" transform-origin="56 62"/><rect x="26" y="56" width="16" height="18" rx="4" fill="#0f2c42" transform="skewY(26.6)" transform-origin="26 56"/>`);
for (const [k, v] of Object.entries(out)) fs.writeFileSync(path.join(TH, k), v);
console.log("đã sinh", Object.keys(out).length, "hình");
