/* Sinh hình SVG cho skin sortmatch/quiz-pick Tin học (3D isometric mềm, tự vẽ):
   engine/img/scene/<skin>/<1..4>.svg (hình nhóm), engine/img/scene/hot/{toolbar,bezier}.svg (cảnh chạm vào hình).
   Chạy: node scripts/ngoaingu/gen-tinhoc-scene.js */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../landing/tinhoc/engine/img/scene");
const PAL = [
  ["#a6dcff", "#4cb2fa", "#2878bd"], ["#9ff7ee", "#35d0c2", "#1a8f8c"], ["#fff0b0", "#ffc24d", "#e08f1c"], ["#ffc9d6", "#f4799a", "#c04570"],
];
const NAVY = ["#86adca", "#4f7f9f", "#2f5a78"], IVORY = ["#ffffff", "#e3ebff", "#b4c4ec"];
const f = (n) => +n.toFixed(1), P = (pts) => pts.map((p) => f(p[0]) + "," + f(p[1])).join(" ");
function box(cx, cy, s, ht, c, pips) {
  const t = cy - ht;
  let g = `<polygon points="${P([[cx - s, t], [cx, t + s / 2], [cx, cy + s / 2], [cx - s, cy]])}" fill="${c[1]}"/>` +
    `<polygon points="${P([[cx, t + s / 2], [cx + s, t], [cx + s, cy], [cx, cy + s / 2]])}" fill="${c[2]}"/>` +
    `<polygon points="${P([[cx, t - s / 2], [cx + s, t], [cx, t + s / 2], [cx - s, t]])}" fill="${c[0]}"/>` +
    `<polyline points="${P([[cx - s, t], [cx, t + s / 2], [cx + s, t]])}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1" stroke-linejoin="round"/>`;
  (pips || []).forEach(([dx, dy]) => (g += `<rect x="${f(cx + dx * s - 2)}" y="${f(t + dy * s / 2 - 1.5)}" width="4" height="3" rx="1" fill="#fff" opacity=".85"/>`));
  return g;
}
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f(rx / 6)}" fill="#0b2338" opacity=".16"/>`;
const rr = (x, y, w, h, r, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const SK = {
  shelf: (c) => shadow(60, 72, 44) + box(60, 70, 40, 5, NAVY) + box(38, 62, 12, 16, c, [[0, 1]]) + box(62, 60, 12, 24, PAL[(PAL.indexOf(c) + 1) % 4], [[0, 1], [0, 1.6]]) + box(84, 58, 11, 14, IVORY),
  drawer: (c) => shadow(60, 72, 34) + box(60, 66, 30, 44, c) +
    rr(40, 40, 34, 11, 3, c[0], 'transform="skewY(26.6) translate(0 -16)"') + rr(40, 54, 34, 11, 3, c[0], 'transform="skewY(26.6) translate(0 -16)"') +
    `<rect x="52" y="44" width="10" height="3" rx="1.5" fill="${c[2]}" transform="skewY(26.6) translate(0 -16)"/>`,
  city: (c) => shadow(60, 72, 46) + box(36, 68, 14, 30, NAVY, [[-.4, .6], [.4, 1.1], [-.4, 1.6]]) + box(82, 66, 15, 40, c, [[-.4, .6], [.4, 1.1], [-.4, 1.6], [.4, 2.1]]) + box(58, 74, 15, 22, PAL[(PAL.indexOf(c) + 2) % 4], [[0, 1], [0, 1.7]]),
  toolbox: (c) => shadow(60, 72, 40) + box(60, 68, 36, 26, c) + box(60, 42, 36, 5, c) +
    `<path d="M48,30 q12,-16 24,0" fill="none" stroke="${NAVY[2]}" stroke-width="4" stroke-linecap="round"/>` + rr(55, 52, 10, 6, 2, "#fff", 'opacity=".85"'),
  lane: (c) => shadow(60, 72, 48) + [0, 1, 2, 3, 4].map((i) => box(26 + i * 17, 62 - i * 3, 9, 3, NAVY)).join("") +
    `<path d="M14,60 L106,44 M14,66 L106,50" stroke="${IVORY[2]}" stroke-width="3" stroke-linecap="round"/>` + box(60, 56, 14, 18, c, [[0, 1]]),
  funnel: (c) => shadow(60, 74, 24) + `<polygon points="22,22 98,22 68,58 52,58" fill="${c[1]}"/><polygon points="60,22 98,22 68,58 60,58" fill="${c[2]}"/>` +
    `<ellipse cx="60" cy="22" rx="38" ry="8" fill="${c[0]}"/><ellipse cx="60" cy="22" rx="30" ry="5" fill="${c[2]}" opacity=".55"/>` + rr(52, 56, 16, 16, 4, NAVY[1]),
  layer: (c) => shadow(60, 74, 48) + box(60, 66, 42, 12, PAL[(PAL.indexOf(c) + 2) % 4]) + box(60, 52, 36, 12, IVORY) + box(60, 38, 30, 12, c),
  desk: (c) => shadow(60, 74, 46) + box(60, 68, 44, 6, NAVY) + rr(44, 28, 32, 24, 4, NAVY[2]) + rr(47, 31, 26, 17, 2, c[0]) + rr(56, 52, 8, 6, 1, NAVY[2]) +
    box(86, 58, 8, 8, c) + `<path d="M50,38 h12 M50,42 h18" stroke="${c[2]}" stroke-width="2" stroke-linecap="round"/>`,
  roles: (c) => shadow(60, 74, 26) + `<path d="M34,72 q0,-26 26,-26 q26,0 26,26z" fill="${c[1]}"/><path d="M60,46 q26,0 26,26 h-26z" fill="${c[2]}"/>` +
    `<circle cx="60" cy="30" r="15" fill="#ffd9b8"/><path d="M45,28 q2,-16 15,-16 q13,0 15,16 q-8,-8 -30,0z" fill="${NAVY[2]}"/>` + `<circle cx="55" cy="32" r="2" fill="#2f5a78"/><circle cx="66" cy="32" r="2" fill="#2f5a78"/>` + rr(52, 56, 16, 8, 3, "#fff", 'opacity=".85"'),
};
const svg = (vb, label, body, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>\n`;
for (const k of Object.keys(SK)) {
  fs.mkdirSync(path.join(OUT, k), { recursive: true });
  PAL.forEach((c, i) => fs.writeFileSync(path.join(OUT, k, i + 1 + ".svg"), svg("0 0 120 80", "Hình " + k, SK[k](c), 120, 80)));
}
/* cảnh chạm vào hình: thanh công cụ vẽ (vị trí 6 ô theo % trong b12) và đường Bézier có điểm neo (b14) */
fs.mkdirSync(path.join(OUT, "hot"), { recursive: true });
const TOOLS = [
  ["Chọn", '<path d="M-6,-8 L-6,8 L-2,4 L1,10 L4,9 L1,3 L7,3z" fill="#2f5a78"/>'],
  ["Nút", '<path d="M-8,6 Q-2,-10 8,-6" fill="none" stroke="#2f5a78" stroke-width="2.4"/><rect x="-10" y="4" width="6" height="6" fill="#4cb2fa"/><rect x="5" y="-9" width="6" height="6" fill="#4cb2fa"/>'],
  ["Chữ nhật", '<rect x="-9" y="-6" width="18" height="12" rx="1" fill="none" stroke="#2f5a78" stroke-width="2.6"/>'],
  ["Tròn", '<circle r="8" fill="none" stroke="#2f5a78" stroke-width="2.6"/>'],
  ["Chữ", '<path d="M-8,-8 h16 M0,-8 v16 M-4,8 h8" stroke="#2f5a78" stroke-width="2.8" fill="none"/>'],
  ["Bút Bézier", '<path d="M-8,8 L2,-2 L6,2 L-4,12z M2,-2 L7,-9 L11,-5 L6,2" fill="#f4799a" stroke="#c04570" stroke-width="1.4"/>'],
];
let tb = rr(0, 0, 200, 60, 10, "#e9f1ff") + rr(1.5, 1.5, 197, 57, 9, "none", 'stroke="#b4c4ec" stroke-width="2"');
TOOLS.forEach(([n, g], i) => (tb += `<g transform="translate(${20 + i * 32} 30)"><rect x="-14" y="-14" width="28" height="28" rx="7" fill="#fff" stroke="#c9d8f5" stroke-width="1.5"/>${g}</g>`));
fs.writeFileSync(path.join(OUT, "hot/toolbar.svg"), svg("0 0 200 60", "Thanh công cụ vẽ: Chọn, Nút, Chữ nhật, Tròn, Chữ, Bút Bézier", tb, 200, 60));
/* Bézier: A(30,70) trơn, B(100,20) góc (thoi), C(170,70) trơn; tay cầm tại (55,20),(75,40)... */
let bz = rr(0, 0, 200, 100, 10, "#f2f7ff") + `<path d="M30,70 C55,20 80,20 100,20 C120,20 140,20 170,70" fill="none" stroke="#2878bd" stroke-width="3.4" stroke-linecap="round"/>`;
bz += `<path d="M30,70 L55,22 M100,20 L80,20 M100,20 L120,20 M170,70 L145,22" stroke="#f4799a" stroke-width="1.6" stroke-dasharray="3 3"/>`;
[[55, 22], [80, 20], [120, 20], [145, 22]].forEach(([x, y]) => (bz += `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#f4799a" stroke-width="2.4"/>`));
[[30, 70], [170, 70]].forEach(([x, y]) => (bz += `<circle cx="${x}" cy="${y}" r="7" fill="#4cb2fa" stroke="#fff" stroke-width="2.4"/>`));
bz += `<polygon points="100,11 109,20 100,29 91,20" fill="#ffc24d" stroke="#fff" stroke-width="2.4"/>`;
fs.writeFileSync(path.join(OUT, "hot/bezier.svg"), svg("0 0 200 100", "Đường cong có hai điểm neo tròn, một điểm neo thoi và các tay cầm", bz, 200, 100));
