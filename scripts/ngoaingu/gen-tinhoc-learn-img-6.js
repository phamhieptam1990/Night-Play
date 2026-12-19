/* Sinh hình bước "Học" b05, b16, b19, b20, b21 lớp 10 (lôgic, Python bậc cao, rẽ nhánh, lặp for/while): 3D isometric mềm, tự vẽ, cùng bộ khối với gen-tinhoc-learn-img-5.js. Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-6.js */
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
const wrap = (label, body, defs = "", vb = "0 0 240 160") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="240" height="160" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
const GD = grad("#4cb2fa") + grad("#ffc24d") + grad("#5ff3ff") + grad("#f4799a") + grad("#35d0c2");
const out = {};
const L = "lop-10/img/learn/";
/* khối phẳng bo tròn có mép dưới tối (khối sơ đồ) */
const plate = (x, y, w, h, col, r = 8) => `<rect x="${x}" y="${f(y + 4)}" width="${w}" height="${h}" rx="${r}" fill="${col[2]}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${col[1]}"/>` +
  `<rect x="${x + 3}" y="${f(y + 2.5)}" width="${w - 6}" height="${f(h * .36)}" rx="${f(r * .6)}" fill="#fff" opacity=".35"/>`;
const dia = (cx, cy, w, h, col) => `<polygon points="${P([[cx - w / 2, cy + 4], [cx, cy - h / 2 + 4], [cx + w / 2, cy + 4], [cx, cy + h / 2 + 4]])}" fill="${col[2]}"/>` +
  `<polygon points="${P([[cx - w / 2, cy], [cx, cy - h / 2], [cx + w / 2, cy], [cx, cy + h / 2]])}" fill="${col[1]}" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/>`;
const bar = (x, y, w, col, h = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${col}"/>`;
const arr = (x1, y1, x2, y2, col = "#5ff3ff", w = 3.6) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hx = (k, d) => f(x2 - 9 * Math.cos(a) + k * 5.2 * Math.sin(a) * d);
  const hy = (k) => f(y2 - 9 * Math.sin(a) - k * 5.2 * Math.cos(a));
  return `<line x1="${x1}" y1="${y1}" x2="${f(x2 - 6 * Math.cos(a))}" y2="${f(y2 - 6 * Math.sin(a))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<polygon points="${f(x2)},${f(y2)} ${hx(1, 1)},${hy(1)} ${hx(-1, 1)},${hy(-1)}" fill="${col}"/>`;
};
const dot = (cx, cy, r, fill, st = "#fff") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${st}" stroke-width="1.6"/>`;
const txt = (x, y, s, sz, fill = "#0f2c42") => `<text x="${x}" y="${y}" font-size="${sz}" font-weight="800" font-family="Arial,Helvetica,sans-serif" text-anchor="middle" fill="${fill}">${s}</text>`;
const ring = (cx, cy, r, col, a0 = -60, a1 = 250) => {
  const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)], s = p(a0), e = p(a1), big = a1 - a0 > 180 ? 1 : 0;
  return `<path d="M${f(s[0])},${f(s[1])}A${r},${r} 0 ${big} 1 ${f(e[0])},${f(e[1])}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>` +
    `<polygon points="${f(e[0] + 9)},${f(e[1] - 4)} ${f(e[0] - 4)},${f(e[1] - 8)} ${f(e[0] - 2)},${f(e[1] + 7)}" fill="${col}"/>`;
};
function bulb(cx, cy, r, lit = true) {
  const w = lit ? C.warm : C.ivory;
  return `<g>${lit ? glow(cx, cy - r * .2, r * 2.2, "#ffc24d") : ""}<path d="M${cx - r * .5},${cy + r * .95}h${r}v${r * .38}a${r * .5},${r * .18} 0 0 1 -${r},0z" fill="${C.navy[1]}"/>` +
    `<path d="M${cx - r * .62},${cy + r * .6}A${r},${r} 0 1 1 ${cx + r * .62},${cy + r * .6}Q${cx + r * .45},${cy + r * .85} ${cx + r * .45},${cy + r * 1}h-${r * .9}Q${cx - r * .45},${cy + r * .85} ${cx - r * .62},${cy + r * .6}z" fill="${w[1]}" stroke="${lit ? "none" : C.ivory[2]}" stroke-width="1.4"/>` +
    `<ellipse cx="${f(cx - r * .3)}" cy="${f(cy - r * .35)}" rx="${f(r * .22)}" ry="${f(r * .34)}" fill="#fff" opacity=".75" transform="rotate(25 ${cx - r * .3} ${cy - r * .35})"/></g>`;
}
/* công tắc: nền + núm trượt (on = núm bên phải, sáng) */
const sw = (x, y, on) => plate(x, y, 36, 22, on ? C.teal : C.navy, 11) + dot(on ? x + 25 : x + 11, y + 11, 7.5, on ? "#fff" : C.ivory[1]);
const wire = (d, col = "#5ff3ff") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
const warn = (cx, cy, s, col) => `<polygon points="${P([[cx, cy - s], [cx + s * 1.1, cy + s * .8], [cx - s * 1.1, cy + s * .8]])}" fill="${col[1]}" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>` +
  `<rect x="${f(cx - 1.8)}" y="${f(cy - s * .35)}" width="3.6" height="${f(s * .55)}" rx="1.8" fill="#fff"/>${dot(cx, f(cy + s * .52), 2.2, "#fff", "none")}`;
/* ---------- b05: lôgic ---------- */
out[L + "b05-1.svg"] = wrap("Hai bóng đèn, một sáng một tắt", glow(70, 80, 70, "#ffc24d") + shadow(70, 140, 52) + shadow(172, 140, 52) +
  box(70, 138, 36, 18, C.navy) + bulb(70, 78, 30, true) + box(172, 138, 36, 18, C.navy) + bulb(172, 78, 30, false) +
  txt(70, 22, "1", 22, "#c05a00") + txt(172, 22, "0", 22, "#2f5a78"), GD);
out[L + "b05-2.svg"] = wrap("Hai công tắc nối tiếp rồi tới bóng đèn sáng", glow(200, 70, 56, "#ffc24d") + wire("M14,80H44M80,80H100M136,80H168") + sw(44, 69, true) + sw(100, 69, true) +
  bulb(196, 62, 26, true) + wire("M168,80H190", "#ffc24d") + txt(62, 112, "K1", 12, "#1a8f8c") + txt(118, 112, "K2", 12, "#1a8f8c") + txt(196, 130, "AND", 13, "#c05a00"), GD);
out[L + "b05-3.svg"] = wrap("Hai công tắc song song, một đóng một mở, đèn vẫn sáng", glow(200, 76, 56, "#ffc24d") + wire("M14,80H34V46H60M96,46H140V80H168M34,80V114H60M96,114H140V80") +
  sw(60, 35, true) + sw(60, 103, false) + bulb(198, 64, 26, true) + wire("M168,80H190", "#ffc24d") + txt(78, 78, "K1", 11, "#1a8f8c") + txt(78, 146, "K2", 11, "#2f5a78") + txt(198, 130, "OR", 13, "#c05a00"), GD);
out[L + "b05-4.svg"] = wrap("Mũi tên đảo khối sáng thành khối tối qua cổng NOT", glow(54, 70, 56, "#ffc24d") + shadow(54, 136, 40) + shadow(188, 136, 40) +
  box(54, 134, 30, 30, C.warm, { pips: [[0, 1]], pip: "#fff" }) + arr(92, 92, 120, 92) +
  `<polygon points="${P([[124, 66], [124, 118], [166, 92]])}" fill="${C.teal[2]}" transform="translate(0,4)"/><polygon points="${P([[124, 66], [124, 118], [166, 92]])}" fill="${C.teal[1]}" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>` +
  dot(171, 92, 5, C.ivory[1], C.teal[2]) + arr(180, 92, 192, 92) + box(206, 134, 24, 24, C.navy, { pips: [[0, 1]], pip: "#86adca" }) + txt(145, 108, "NOT", 11, "#0f2c42"), GD);
/* ---------- b16: ngôn ngữ bậc cao ---------- */
out[L + "b16-1.svg"] = wrap("Ba bậc thang: ngôn ngữ máy, hợp ngữ, ngôn ngữ bậc cao", glow(190, 60, 80, "#ffc24d") + shadow(120, 148, 104) +
  box(52, 140, 30, 18, C.navy, { pips: [[0, 1], [-.4, 1.3]] }) + box(120, 140, 30, 44, C.blue, { pips: [[0, 1]] }) + box(188, 140, 30, 72, C.warm, { pips: [[0, 1], [.4, 1.3]], pip: "#fff" }) +
  arr(64, 100, 96, 80, "#5ff3ff", 3) + arr(132, 76, 164, 54, "#5ff3ff", 3) + dot(188, 26, 5, "#fff", "#e08f1c"), GD);
out[L + "b16-2.svg"] = wrap("Ống dịch biến khối mã thành khối 0 và 1", glow(120, 80, 100, "#35d0c2") + shadow(120, 144, 100) +
  box(42, 126, 26, 34, C.warm) + bar(26, 80, 30, "#e08f1c", 6) + bar(26, 90, 22, "#e08f1c", 6) + bar(26, 100, 26, "#e08f1c", 6) +
  `<rect x="82" y="86" width="76" height="34" rx="17" fill="${C.teal[2]}"/><rect x="82" y="80" width="76" height="34" rx="17" fill="${C.teal[1]}"/><rect x="92" y="85" width="56" height="9" rx="4.5" fill="#fff" opacity=".4"/>` +
  arr(104, 97, 138, 97, "#fff", 3.4) + box(198, 126, 26, 34, C.navy, { pips: [[0, 1], [-.4, 1.4], [.3, 1.8]] }) + txt(190, 92, "0 1", 12, "#9ff7ee") + txt(204, 108, "1 0", 12, "#9ff7ee"), GD);
out[L + "b16-3.svg"] = wrap("Màn hình lệnh hiện lời chào", glow(120, 80, 100, "#4cb2fa") + shadow(120, 146, 92) +
  `<rect x="38" y="34" width="164" height="104" rx="12" fill="${C.navy[2]}"/><rect x="38" y="30" width="164" height="104" rx="12" fill="#0f2c42" stroke="${C.navy[1]}" stroke-width="3"/>` +
  `<rect x="38" y="30" width="164" height="18" rx="12" fill="${C.navy[1]}"/>${dot(52, 39, 3.4, "#f4799a", "none")}${dot(63, 39, 3.4, "#ffc24d", "none")}${dot(74, 39, 3.4, "#35d0c2", "none")}` +
  `<path d="M52,66l10,8l-10,8" fill="none" stroke="#5ff3ff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>${bar(72, 70, 70, "#ffc24d", 8)}${bar(52, 96, 96, "#35d0c2", 8)}${bar(52, 112, 60, "#4cb2fa", 8)}`, GD);
out[L + "b16-4.svg"] = wrap("Khối mã có dấu cảnh báo tam giác", glow(120, 76, 100, "#f4799a") + shadow(120, 146, 88) + box(110, 138, 44, 54, C.navy, { pips: [[0, 1], [-.4, 1.4]] }) +
  bar(70, 60, 34, "#ffc24d", 7) + bar(70, 74, 50, "#5ff3ff", 7) + warn(170, 62, 28, C.rose), GD);
/* ---------- b19: rẽ nhánh if ---------- */
out[L + "b19-1.svg"] = wrap("Biển chỉ đường rẽ thành hai nhánh", glow(120, 70, 100, "#35d0c2") + shadow(120, 148, 90) +
  wire("M120,142V104C120,86 70,92 56,52M120,104C120,86 170,92 184,52", "#b4c4ec") + wire("M120,142V104C120,86 170,92 184,52") + arr(184, 66, 188, 38, "#5ff3ff", 4) + arr(56, 66, 52, 38, "#b4c4ec", 4) +
  dot(120, 104, 8, C.warm[1], "#fff") + box(56, 40, 16, 8, C.navy) + box(184, 40, 16, 8, C.teal), GD);
out[L + "b19-2.svg"] = wrap("Hình thoi điều kiện mở lối đi khi đúng", glow(120, 76, 100, "#ffc24d") + shadow(120, 148, 94) + dia(70, 78, 76, 62, C.warm) + txt(70, 86, "?", 26, "#7a4a00") +
  arr(110, 78, 156, 78, "#5ff3ff") + plate(158, 58, 56, 40, C.teal) + `<path d="M172,78l8,8l14,-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
  arr(70, 112, 70, 140, "#b4c4ec", 3) + `<circle cx="70" cy="146" r="5" fill="#b4c4ec"/>`, GD);
out[L + "b19-3.svg"] = wrap("Ba bậc thang ứng với if, elif và else", glow(120, 80, 100, "#4cb2fa") + shadow(120, 148, 100) +
  box(50, 138, 30, 62, C.blue) + box(120, 138, 30, 38, C.teal) + box(190, 138, 30, 16, C.rose) +
  dot(50, 52, 6, C.warm[1]) + arr(58, 48, 106, 66, "#5ff3ff", 2.6) + arr(128, 76, 176, 96, "#b4c4ec", 2.6) + dot(120, 84, 5, "#fff", C.teal[2]) + dot(190, 100, 5, "#fff", C.rose[2]), GD);
out[L + "b19-4.svg"] = wrap("Các thanh lệnh lùi vào bên dưới thanh if", glow(120, 80, 100, "#35d0c2") + shadow(120, 146, 88) +
  plate(36, 28, 110, 22, C.blue) + bar(46, 35, 48, "#fff", 8) + `<rect x="52" y="54" width="3.6" height="64" rx="1.8" fill="${C.teal[1]}"/>` +
  plate(66, 60, 100, 20, C.teal) + bar(74, 66, 40, "#fff", 8) + plate(66, 88, 120, 20, C.teal) + bar(74, 94, 60, "#fff", 8) + plate(36, 116, 110, 20, C.navy) + bar(46, 122, 44, "#fff", 8), GD);
/* ---------- b20: vòng lặp for ---------- */
out[L + "b20-1.svg"] = wrap("Mũi tên vòng tròn với ba khối đi theo", glow(120, 80, 96, "#4cb2fa") + shadow(120, 146, 70) + ring(120, 78, 50, "#5ff3ff") +
  box(120, 40, 14, 18, C.warm) + box(168, 96, 14, 18, C.teal) + box(72, 96, 14, 18, C.rose) + dot(120, 78, 9, C.blue[1]), GD);
out[L + "b20-2.svg"] = wrap("Dãy ô số 1 2 3 4 và ô dừng bị bỏ", glow(120, 80, 100, "#35d0c2") + shadow(120, 134, 100) +
  [1, 2, 3, 4].map((n, i) => plate(24 + i * 44, 56, 38, 38, [C.blue, C.teal][i % 2]) + txt(43 + i * 44, 83, n, 21, "#0f2c42")).join("") +
  `<rect x="200" y="56" width="26" height="38" rx="8" fill="none" stroke="#b4c4ec" stroke-width="3" stroke-dasharray="5 4"/>` + txt(213, 82, "5", 17, "#9aa9cf") + arr(100, 118, 200, 118, "#5ff3ff", 2.6), GD);
out[L + "b20-3.svg"] = wrap("Các cột tăng dần được gom vào khối tổng", glow(190, 80, 70, "#ffc24d") + shadow(120, 146, 104) +
  box(36, 140, 12, 14, C.blue) + box(66, 140, 12, 26, C.teal) + box(96, 140, 12, 38, C.blue) + box(126, 140, 12, 50, C.teal) + arr(142, 96, 164, 108, "#5ff3ff", 3) +
  box(194, 140, 28, 60, C.warm, { pips: [[0, 1], [-.4, 1.4]], pip: "#fff" }) + txt(194, 56, "S", 20, "#c05a00"), GD);
out[L + "b20-4.svg"] = wrap("Lệnh lùi vào nằm trong vòng for", glow(120, 80, 100, "#35d0c2") + shadow(120, 146, 88) +
  plate(54, 24, 120, 22, C.blue) + bar(64, 31, 54, "#fff", 8) + `<path d="M40,36V108H52" fill="none" stroke="#5ff3ff" stroke-width="4" stroke-linecap="round"/>` +
  plate(78, 54, 110, 20, C.teal) + bar(86, 60, 50, "#fff", 8) + plate(78, 82, 130, 20, C.teal) + bar(86, 88, 70, "#fff", 8) + plate(54, 112, 120, 20, C.navy) + bar(64, 118, 48, "#fff", 8), GD);
/* ---------- b21: vòng lặp while ---------- */
out[L + "b21-1.svg"] = wrap("Cốc được rót nước dần cho tới khi đầy", glow(120, 80, 100, "#4cb2fa") + shadow(120, 148, 64) +
  `<path d="M82,44H158L150,136Q149,144 140,144H100Q91,144 90,136Z" fill="#ffffff" fill-opacity=".5" stroke="${C.ivory[2]}" stroke-width="3.4" stroke-linejoin="round"/>` +
  `<path d="M86,86H154L150,136Q149,144 140,144H100Q91,144 90,136Z" fill="${C.blue[1]}"/><ellipse cx="120" cy="86" rx="34" ry="5" fill="${C.blue[0]}"/>` +
  `<path d="M120,16Q130,34 120,42Q110,34 120,16Z" fill="${C.blue[1]}" stroke="#fff" stroke-width="1.6"/>` + ring(196, 90, 18, "#ffc24d", -40, 230), GD);
out[L + "b21-2.svg"] = wrap("Hình thoi kiểm tra trước, đúng thì vào vòng, sai thì thoát", glow(100, 70, 96, "#ffc24d") + shadow(100, 148, 70) + dia(100, 40, 80, 50, C.warm) +
  arr(100, 66, 100, 90, "#5ff3ff", 3) + plate(66, 92, 68, 30, C.teal) + `<path d="M66,107H40V40H58" fill="none" stroke="#5ff3ff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
  arr(140, 40, 200, 40, "#b4c4ec", 3) + plate(176, 56, 44, 28, C.navy), GD);
out[L + "b21-3.svg"] = wrap("Vòng lặp vô hạn kèm dấu cảnh báo", glow(120, 76, 100, "#f4799a") + shadow(120, 140, 80) +
  `<path d="M120,80C100,50 54,50 54,80C54,110 100,110 120,80C140,50 186,50 186,80C186,110 140,110 120,80Z" fill="none" stroke="${C.rose[1]}" stroke-width="9" stroke-linejoin="round"/>` +
  `<path d="M120,80C100,50 54,50 54,80" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.4"/>` + warn(120, 128, 14, C.warm) + plate(150, 14, 56, 24, C.teal) + bar(158, 22, 40, "#fff", 8), GD);
out[L + "b21-4.svg"] = wrap("Cửa thoát mở ra khi gặp break", glow(120, 80, 100, "#35d0c2") + shadow(120, 148, 88) +
  `<rect x="150" y="34" width="62" height="102" rx="6" fill="${C.navy[2]}"/><rect x="156" y="40" width="50" height="96" rx="3" fill="#0f2c42"/><polygon points="${P([[156, 40], [182, 50], [182, 126], [156, 136]])}" fill="${C.teal[1]}"/>` +
  `<circle cx="176" cy="88" r="2.8" fill="#fff"/>` + ring(66, 84, 34, "#b4c4ec", 20, 330) + arr(72, 58, 148, 88, "#ffc24d", 4) + dot(66, 84, 8, C.warm[1]), GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
