/* Sinh hình cho widget catch (Tin học 10): hộp thu isometric, khiên, đoạn băng chuyền. 3D mềm, tự vẽ.
   Chạy: node scripts/ngoaingu/gen-tinhoc-catch-img.js  → landing/tinhoc/engine/img/scene/{belt,shield}/ */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../landing/tinhoc/engine/img/scene");
const C = [
  ["#a6dcff", "#4cb2fa", "#2878bd"], ["#ffe9a0", "#ffc24d", "#e08f1c"], ["#9ff7ee", "#35d0c2", "#1a8f8c"], ["#ffc9d6", "#f4799a", "#c04570"],
];
const f = (n) => +n.toFixed(1), P = (a) => a.map((p) => f(p[0]) + "," + f(p[1])).join(" ");
const wrap = (vb, w, h, label, body, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
const mark = (i, cx, cy, s, col) => [
  `<rect x="${cx - s}" y="${cy - s / 3}" width="${s * 2}" height="${s * .66}" rx="${s / 3}" fill="${col}"/>`,
  `<circle cx="${cx}" cy="${cy}" r="${s * .8}" fill="${col}"/>`,
  `<polygon points="${P([[cx, cy - s], [cx + s, cy + s * .8], [cx - s, cy + s * .8]])}" fill="${col}"/>`,
  `<rect x="${cx - s * .8}" y="${cy - s * .8}" width="${s * 1.6}" height="${s * 1.6}" rx="2" fill="${col}" transform="rotate(45 ${cx} ${cy})"/>`,
][i % 4];
function bin(i) {   /* hộp thu mở nắp: 3 mặt isometric + miệng tối + dấu hiệu riêng (không chỉ phân biệt bằng màu) */
  const c = C[i], cx = 32, cy = 50, s = 24, t = 20, g = [];
  g.push(`<ellipse cx="32" cy="58" rx="26" ry="4" fill="#0b2338" opacity=".16"/>`);
  g.push(`<polygon points="${P([[cx - s, t], [cx, t + s / 2], [cx, cy + s / 2], [cx - s, cy]])}" fill="${c[1]}"/>`);
  g.push(`<polygon points="${P([[cx, t + s / 2], [cx + s, t], [cx + s, cy], [cx, cy + s / 2]])}" fill="${c[2]}"/>`);
  g.push(`<polygon points="${P([[cx, t - s / 2], [cx + s, t], [cx, t + s / 2], [cx - s, t]])}" fill="${c[0]}"/>`);
  g.push(`<polygon points="${P([[cx, t - s / 2 + 4], [cx + s - 6, t], [cx, t + s / 2 - 4], [cx - s + 6, t]])}" fill="#0f2c42" opacity=".85"/>`);
  g.push(mark(i, cx - s / 2, 36, 4.5, "#fff").replace("/>", ' opacity=".9" transform="skewY(26.6)" transform-origin="' + (cx - s / 2) + ' 36"/>'));
  g.push(`<polyline points="${P([[cx - s, t], [cx, t + s / 2], [cx + s, t]])}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linejoin="round"/>`);
  return wrap("0 0 64 64", 64, 64, "Hộp thu", g.join(""));
}
function shield(i) {   /* khiên phát sáng + dấu hiệu */
  const c = C[i], d = "M32,5 L55,13 V32 C55,46 45,56 32,61 C19,56 9,46 9,32 V13 Z";
  const defs = `<linearGradient id="s${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>` +
    `<radialGradient id="h${i}"><stop offset="0" stop-color="${c[1]}" stop-opacity=".55"/><stop offset="1" stop-color="${c[1]}" stop-opacity="0"/></radialGradient>`;
  const body = `<circle cx="32" cy="34" r="31" fill="url(#h${i})"/><path d="${d}" fill="url(#s${i})" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M32,12 L48,18 V32 C48,42 41,50 32,54 Z" fill="#fff" opacity=".18"/>` + mark(i, 32, 33, 8, "#fff").replace("/>", ' opacity=".92"/>');
  return wrap("0 0 64 64", 64, 64, "Khiên", body, defs);
}
const tile = () => wrap("0 0 24 20", 24, 20, "Băng chuyền",
  `<rect width="24" height="20" fill="#3b5d78"/><rect y="0" width="24" height="3" fill="#6f95b3"/><rect x="0" width="4" height="20" fill="#2f4d66"/>` +
  `<rect x="12" width="2" height="20" fill="#2f4d66" opacity=".5"/><rect y="17" width="24" height="3" fill="#264257"/>`);
const roller = () => wrap("0 0 28 28", 28, 28, "Con lăn",
  `<circle cx="14" cy="14" r="13" fill="#2f4d66"/><circle cx="14" cy="14" r="9" fill="#6f95b3"/><circle cx="14" cy="14" r="3.5" fill="#1f3a4f"/>` +
  `<path d="M7,10 a8,8 0 0 1 8,-4" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>`);
const jobs = { "belt/belt-tile.svg": tile(), "belt/roller.svg": roller() };
[0, 1, 2, 3].forEach((i) => { jobs[`belt/bin-${i}.svg`] = bin(i); });
[0, 1, 2, 3].forEach((i) => { jobs[`shield/shield-${i}.svg`] = shield(i); });
for (const [k, v] of Object.entries(jobs)) { const p = path.join(OUT, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("catch img:", Object.keys(jobs).length, "tệp");
