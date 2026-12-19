/* Sinh hình bước "Học" b26-b34 lớp 10 (phần dùng chung + b26-b28) (3D isometric mềm, tự vẽ; cùng bộ hình khối với gen-tinhoc-learn-img-2.js). Chạy: node scripts/ngoaingu/gen-tinhoc-learn-img-10.js */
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
/* ---- phần tử thêm ---- */
const screen = (x, y, w, h, lines) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${C.navy[2]}" stroke="#fff" stroke-width="2"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="5" fill="#0f2c42"/>` +
  lines.map((s, i) => txt(x + 11, y + 24 + i * 20, s, 14, i ? "#35d0c2" : "#5ff3ff", "start")).join("");
const funnel = (cx, cy, w, col) => `<path d="M${cx - w / 2},${cy - 20}h${w}l-${w * .3},22h-${w * .4}z" fill="${col[1]}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><rect x="${cx - w * .1}" y="${cy + 2}" width="${w * .2}" height="12" rx="3" fill="${col[2]}"/>`;
const room = (x, y, w, h, col, label) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${col[0]}" opacity=".55" stroke="${col[1]}" stroke-width="2.4"/>` + txt(x + 8, y + 15, label, 11, "#0b2338", "start");
const person = (cx, cy, col, extra = "") => `<ellipse cx="${cx}" cy="${cy + 26}" rx="22" ry="4" fill="#0b2338" opacity=".14"/><path d="M${cx - 18},${cy + 24}q0,-24 18,-24q18,0 18,24z" fill="${col[1]}" stroke="#fff" stroke-width="1.6"/><circle cx="${cx}" cy="${cy - 12}" r="13" fill="${C.warm[0]}" stroke="#fff" stroke-width="1.6"/><circle cx="${cx - 4.5}" cy="${cy - 13}" r="1.7" fill="#0b2338"/><circle cx="${cx + 4.5}" cy="${cy - 13}" r="1.7" fill="#0b2338"/><path d="M${cx - 4},${cy - 6}q4,3.5 8,0" fill="none" stroke="#0b2338" stroke-width="1.6" stroke-linecap="round"/>${extra}`;
const lens = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" fill-opacity=".35" stroke="${C.navy[2]}" stroke-width="4"/><path d="M${cx + r * .72},${cy + r * .72}l${r * .8},${r * .8}" stroke="${C.navy[2]}" stroke-width="5" stroke-linecap="round"/>`;
const bugd = (cx, cy) => `<ellipse cx="${cx}" cy="${cy}" rx="9" ry="11" fill="${C.rose[1]}" stroke="#fff" stroke-width="1.6"/><path d="M${cx - 9},${cy - 4}l-7,-5m16,5l7,-5m-16,9l-8,0m16,0l8,0m-15,6l-6,6m14,-6l6,6" stroke="${C.rose[2]}" stroke-width="2.2" stroke-linecap="round"/>`;
const T = (v) => `${v}`;
/* ===== b26 Hàm ===== */
out[L + "b26-1.svg"] = wrap("Hộp dụng cụ chứa các hàm có sẵn abs, len, int", glow(120, 80, 112, "#4cb2fa") + shadow(120, 146, 104) +
  box(120, 128, 54, 30, C.warm) + chip(120, 88, "abs()", C.blue, 66) + chip(74, 56, "len()", C.teal, 62) + chip(166, 56, "int()", C.rose, 62) + chip(120, 30, "round()", C.ivory, 78), GD);
out[L + "b26-2.svg"] = wrap("Máy hàm có phễu nhận tham số và ống trả giá trị", glow(120, 80, 112, "#ffc24d") + shadow(120, 148, 104) +
  funnel(120, 34, 56, C.teal) + txt(120, 28, "x", 15, "#0b2338") + box(120, 124, 38, 52, C.navy, { pips: [[0, 1], [-.4, 1.3]] }) + gear(120, 90, 15, C.warm[1]) + `<rect x="158" y="108" width="40" height="10" rx="5" fill="${C.navy[1]}"/>` + arrow(206, 112), GD);
out[L + "b26-3.svg"] = wrap("Lệnh f(5) đi vào máy hàm và ra 10", glow(120, 80, 112, "#f4799a") + shadow(120, 146, 104) +
  chip(36, 96, "f(5)", C.rose, 52) + arrow(74, 96) + box(120, 124, 30, 44, C.navy, { pips: [[0, 1]] }) + txt(120, 92, "x*2", 14, "#fff") + arrow(166, 96) + chip(204, 96, "10", C.teal, 38), GD);
out[L + "b26-4.svg"] = wrap("Hàm return trả giá trị về hộp, print chỉ hiện lên màn hình", glow(120, 80, 112, "#35d0c2") + shadow(120, 148, 104) +
  box(60, 124, 24, 36, C.navy, { pips: [[0, 1]] }) + curve(80, 90, 146, 56, 40) + chip(60, 58, "return", C.teal, 62) + screen(150, 76, 76, 52, ["Chào"]) + curve(80, 110, 148, 112, 128, "#ffc24d") + chip(196, 44, "x = 10", C.ivory, 62), GD);
/* ===== b27 Tham số ===== */
out[L + "b27-1.svg"] = wrap("Hàm f_sum có ba phễu tham số a, b, c", glow(120, 80, 112, "#4cb2fa") + shadow(120, 148, 104) +
  [[52, "a"], [120, "b"], [188, "c"]].map(([cx, n], i) => funnel(cx, 56, 52, [C.blue, C.teal, C.warm][i]) + txt(cx, 50, n, 15, "#0b2338")).join("") + box(120, 128, 70, 30, C.navy, { pips: [[-.5, 1], [0, 1], [.5, 1]] }), GD);
out[L + "b27-2.svg"] = wrap("Đối số 10, 5, 3 rơi vào phễu a, b, c theo thứ tự", glow(120, 80, 112, "#ffc24d") + shadow(120, 148, 104) +
  [[52, "a", "10"], [120, "b", "5"], [188, "c", "3"]].map(([cx, n, v], i) => chip(cx, 22, v, C.ivory, 34) + `<path d="M${cx},38v10" stroke="#5ff3ff" stroke-width="3.2" stroke-linecap="round"/>` + funnel(cx, 70, 52, [C.blue, C.teal, C.warm][i]) + txt(cx, 64, n, 14, "#0b2338")).join("") + box(120, 134, 60, 22, C.navy, { pips: [[0, 1]] }), GD);
out[L + "b27-3.svg"] = wrap("Thiếu một đối số nên phễu b trống và máy báo lỗi", glow(120, 80, 112, "#f4799a") + shadow(120, 148, 104) +
  chip(60, 24, "2", C.ivory, 34) + funnel(60, 64, 52, C.blue) + txt(60, 58, "a", 14, "#0b2338") + funnel(150, 64, 52, C.rose) + txt(150, 58, "b", 14, "#0b2338") + bad(150, 28) +
  box(70, 134, 40, 22, C.navy, { pips: [[0, 1]], pip: "#f4799a" }) + chip(170, 112, "TypeError", C.rose, 84), GD);
out[L + "b27-4.svg"] = wrap("Đối số có thể là biểu thức x cộng 1 đi vào phễu n", glow(120, 80, 112, "#35d0c2") + shadow(120, 148, 104) +
  chip(50, 52, "x + 1", C.warm, 60) + arrow(96, 52) + chip(130, 52, "6", C.ivory, 36) + curve(130, 66, 130, 92, 78) + funnel(130, 112, 56, C.teal) + txt(130, 106, "n", 14, "#0b2338") + box(200, 126, 24, 32, C.navy, { pips: [[0, 1]] }), GD);
/* ===== b28 Phạm vi ===== */
out[L + "b28-1.svg"] = wrap("Phòng ngoài hàm có hộp t bằng 10, phòng trong hàm có hộp n", glow(120, 80, 112, "#4cb2fa") + shadow(120, 150, 104) +
  room(10, 12, 106, 128, C.blue, "ngoài hàm") + room(126, 12, 104, 128, C.teal, "trong hàm") + box(63, 112, 20, 30, C.warm, { pips: [[0, 1]] }) + chip(63, 64, "10", C.ivory, 32) + tag(63, 98, "t") +
  box(178, 112, 20, 30, C.rose, { pips: [[0, 1]] }) + chip(178, 64, "6", C.ivory, 32) + tag(178, 98, "n"), GD);
out[L + "b28-2.svg"] = wrap("Biến b chỉ có trong hàm, ngoài hàm gọi tên b thì báo lỗi", glow(120, 80, 112, "#f4799a") + shadow(120, 150, 104) +
  room(10, 12, 106, 128, C.blue, "ngoài hàm") + room(126, 12, 104, 128, C.teal, "trong hàm") + box(178, 112, 20, 30, C.rose, { pips: [[0, 1]] }) + tag(178, 98, "b") + chip(178, 62, "6", C.ivory, 32) +
  chip(63, 70, "print(b)", C.rose, 80) + bad(100, 100) + chip(63, 118, "NameError", C.ivory, 86), GD);
out[L + "b28-3.svg"] = wrap("Từ khoá global mở cửa kính giữa phòng trong và phòng ngoài", glow(120, 80, 112, "#ffc24d") + shadow(120, 150, 104) +
  room(10, 12, 106, 128, C.blue, "ngoài hàm") + room(126, 12, 104, 128, C.teal, "trong hàm") + `<rect x="112" y="48" width="18" height="60" rx="6" fill="#fff" opacity=".85" stroke="${C.warm[2]}" stroke-width="2"/>` +
  box(176, 112, 20, 30, C.warm, { pips: [[0, 1]] }) + tag(176, 98, "t") + chip(176, 62, "global", C.warm, 66) + curve(150, 84, 54, 84, 60) + box(52, 112, 20, 30, C.warm, { pips: [[0, 1]] }) + tag(52, 98, "t"), GD);
out[L + "b28-4.svg"] = wrap("Hai hộp cùng tên t nhưng nằm ở hai phòng nên giữ hai giá trị khác nhau", glow(120, 80, 112, "#35d0c2") + shadow(120, 150, 104) +
  room(10, 12, 106, 128, C.blue, "ngoài hàm") + room(126, 12, 104, 128, C.teal, "trong hàm") + box(63, 112, 20, 30, C.warm, { pips: [[0, 1]] }) + tag(63, 98, "t") + chip(63, 62, "10", C.ivory, 34) +
  box(178, 112, 20, 30, C.warm, { pips: [[0, 1]] }) + tag(178, 98, "t") + chip(178, 62, "6", C.rose, 34) + txt(120, 46, "≠", 20, "#0b2338"), GD);
/* ===== b31 Thực hành ===== */
out[L + "b31-1.svg"] = wrap("Số 100 chia dần cho 2, 2, 5, 5 cho tới khi còn 1", glow(120, 80, 112, "#4cb2fa") + shadow(120, 148, 104) +
  [["100", 26], ["50", 70], ["25", 114], ["5", 158], ["1", 204]].map(([v, x], i) => chip(x, 64, v, i === 4 ? C.teal : C.ivory, 38)).join("") +
  [["2", 48], ["2", 92], ["5", 136], ["5", 181]].map(([v, x]) => `<path d="M${x - 8},80q8,12 16,0" fill="none" stroke="#5ff3ff" stroke-width="3" stroke-linecap="round"/>` + tag(x, 110, v)).join("") + txt(120, 140, "thừa số: 2 2 5 5", 13, "#0b2338"), GD);
out[L + "b31-2.svg"] = wrap("Giá trị delta quyết định phương trình có hai, một hay không nghiệm", glow(120, 80, 112, "#ffc24d") + shadow(120, 148, 104) +
  chip(120, 24, "Δ = b² − 4ac", C.warm, 112) + `<path d="M120,38V52M120,52L50,76M120,52L120,76M120,52L190,76" fill="none" stroke="#5ff3ff" stroke-width="3" stroke-linecap="round"/>` +
  chip(50, 92, "Δ > 0", C.teal, 54) + chip(120, 92, "Δ = 0", C.blue, 54) + chip(190, 92, "Δ &lt; 0", C.rose, 54) + tag(50, 126, "2") + tag(120, 126, "1") + bad(190, 126), GD);
out[L + "b31-3.svg"] = wrap("Vòng while hỏi lại cho tới khi người dùng nhập a lớn hơn 0", glow(120, 80, 112, "#35d0c2") + shadow(120, 148, 104) +
  chip(50, 56, "a = -2", C.rose, 62) + bad(50, 86) + `<path d="M88,56H150q30,0 30,24q0,24 -30,24H80" fill="none" stroke="#5ff3ff" stroke-width="3.4" stroke-linecap="round"/>` + arrow(86, 104) + chip(196, 48, "while", C.warm, 54) + chip(50, 120, "a = 5", C.teal, 62) + ok(86, 120), GD);
out[L + "b31-4.svg"] = wrap("Thuật toán Euclid: hai thanh 48 và 18 rút gọn dần tới ước chung 6", glow(120, 80, 112, "#f4799a") + shadow(120, 148, 104) +
  `<rect x="20" y="30" width="192" height="20" rx="7" fill="${C.blue[1]}" stroke="#fff" stroke-width="1.6"/>` + txt(116, 45, "48", 14, "#0b2338") +
  `<rect x="20" y="62" width="72" height="20" rx="7" fill="${C.teal[1]}" stroke="#fff" stroke-width="1.6"/>` + txt(56, 77, "18", 14, "#0b2338") +
  `<rect x="20" y="94" width="24" height="20" rx="7" fill="${C.warm[1]}" stroke="#fff" stroke-width="1.6"/>` + txt(32, 109, "6", 14, "#0b2338") + ok(120, 104) + txt(160, 109, "ƯCLN", 13, "#0b2338"), GD);
/* ===== b32 Ôn Python ===== */
out[L + "b32-1.svg"] = wrap("Hàm split tách xâu họ tên thành các từ rời", glow(120, 80, 112, "#4cb2fa") + shadow(120, 146, 104) +
  chip(120, 28, "Nguyễn Thị Mai", C.ivory, 130) + `<path d="M70,44l-20,26M120,44v26M170,44l20,26" stroke="#5ff3ff" stroke-width="3" stroke-linecap="round"/>` +
  chip(50, 90, "Nguyễn", C.blue, 62) + chip(120, 90, "Thị", C.teal, 50) + chip(190, 90, "Mai", C.rose, 50) + tag(50, 124, "0") + tag(120, 124, "1") + tag(190, 124, "-1"), GD);
out[L + "b32-2.svg"] = wrap("Hai danh sách song song ten và g cùng chỉ số i", glow(120, 80, 112, "#ffc24d") + shadow(120, 148, 104) +
  [0, 1, 2].map((i) => box(52 + i * 68, 70, 24, 22, C.blue) + txt(52 + i * 68, 58, ["Mặt Trăng", "Hỏa", "Kim"][i].slice(0, 5), 11, "#0b2338") + box(52 + i * 68, 126, 24, 22, C.warm) + txt(52 + i * 68, 114, ["1.62", "3.71", "8.83"][i], 11, "#0b2338") + tag(52 + i * 68, 92, String(i))).join(""), GD);
out[L + "b32-3.svg"] = wrap("Tờ lịch tháng hai có ngày 29 của năm nhuận", glow(120, 80, 112, "#f4799a") + shadow(120, 150, 100) +
  `<rect x="52" y="22" width="136" height="110" rx="12" fill="#fff" stroke="${C.navy[1]}" stroke-width="2.4"/><rect x="52" y="22" width="136" height="28" rx="12" fill="${C.rose[1]}"/>` + txt(120, 42, "Tháng 2", 14, "#0b2338") +
  [0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${62 + i * 17}" y="62" width="13" height="13" rx="3" fill="${C.blue[0]}"/><rect x="${62 + i * 17}" y="80" width="13" height="13" rx="3" fill="${C.blue[0]}"/>`).join("") +
  `<rect x="62" y="98" width="13" height="13" rx="3" fill="${C.blue[0]}"/><circle cx="92" cy="105" r="11" fill="${C.warm[1]}" stroke="#fff" stroke-width="1.6"/>` + txt(92, 110, "29", 11, "#0b2338"), GD);
out[L + "b32-4.svg"] = wrap("Vòng lặp dừng sớm bằng break ngay khi tìm ra ước của n", glow(120, 80, 112, "#35d0c2") + shadow(120, 148, 104) +
  [2, 3, 4, 5, 6, 7].map((v, i) => chip(26 + i * 38, 62, String(v), i < 5 ? C.ivory : C.warm, 30)).join("") + `<path d="M170,76l0,0" stroke="none"/>` + arrow(26 + 5 * 38, 40) + `<g transform="translate(216 40)"><path d="M0,-10L0,14M0,-10L16,-4L0,2" fill="${C.rose[1]}" stroke="${C.navy[2]}" stroke-width="2.4"/></g>` +
  chip(120, 112, "7 × 7 = 49", C.teal, 96) + txt(120, 140, "dừng: break", 12, "#0b2338"), GD);
/* ===== b33 Đồ hoạ ===== */
out[L + "b33-1.svg"] = wrap("Ba sản phẩm đồ hoạ: logo, áp phích và tờ rơi", glow(120, 80, 112, "#f4799a") + shadow(120, 148, 104) +
  `<circle cx="48" cy="84" r="28" fill="${C.warm[1]}" stroke="#fff" stroke-width="2"/><path d="M36,92l12,-24l12,24z" fill="${C.navy[2]}"/>` +
  `<rect x="92" y="38" width="56" height="86" rx="7" fill="${C.rose[1]}" stroke="#fff" stroke-width="2"/><rect x="100" y="48" width="40" height="30" rx="4" fill="#fff" opacity=".85"/><rect x="100" y="86" width="40" height="6" rx="3" fill="#fff"/><rect x="100" y="98" width="28" height="6" rx="3" fill="#fff"/>` +
  `<rect x="164" y="48" width="56" height="70" rx="7" fill="${C.teal[1]}" stroke="#fff" stroke-width="2"/><rect x="172" y="56" width="40" height="8" rx="3" fill="#fff"/><rect x="172" y="70" width="18" height="24" rx="3" fill="#fff" opacity=".85"/><rect x="194" y="70" width="18" height="24" rx="3" fill="#fff" opacity=".85"/>`, GD);
out[L + "b33-2.svg"] = wrap("Ảnh vector nét mịn còn ảnh bitmap vỡ thành các ô vuông khi phóng to", glow(120, 80, 112, "#4cb2fa") + shadow(120, 148, 104) +
  `<rect x="14" y="24" width="100" height="100" rx="10" fill="#fff" opacity=".9"/><circle cx="64" cy="74" r="32" fill="${C.blue[1]}" stroke="${C.navy[2]}" stroke-width="3"/>` +
  `<rect x="126" y="24" width="100" height="100" rx="10" fill="#fff" opacity=".9"/>` + [[0,1,1,1,0],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0]].map((r, y) => r.map((v, x) => v ? `<rect x="${136 + x * 16}" y="${34 + y * 16}" width="16" height="16" fill="${C.blue[1]}"/>` : "").join("")).join("") + tag(64, 138, "vector") + tag(176, 138, "bitmap"), GD);
out[L + "b33-3.svg"] = wrap("Bố cục áp phích gồm hình lớn, tiêu đề, chữ và logo", glow(120, 80, 112, "#ffc24d") + shadow(120, 150, 100) +
  `<rect x="60" y="10" width="120" height="136" rx="8" fill="#fff" stroke="${C.navy[1]}" stroke-width="2.4"/><rect x="68" y="18" width="104" height="58" rx="5" fill="${C.teal[1]}"/><circle cx="96" cy="40" r="9" fill="${C.warm[0]}"/><path d="M68,76l30,-22l24,16l22,-14l28,20z" fill="${C.blue[2]}"/>` +
  `<rect x="68" y="84" width="104" height="14" rx="4" fill="${C.rose[1]}"/><rect x="68" y="104" width="70" height="6" rx="3" fill="${C.navy[1]}"/><rect x="68" y="116" width="54" height="6" rx="3" fill="${C.navy[1]}"/><circle cx="154" cy="124" r="12" fill="${C.warm[1]}" stroke="#fff" stroke-width="1.6"/>`, GD);
out[L + "b33-4.svg"] = wrap("Bảng màu với các ô màu và cây bút của người thiết kế", glow(120, 80, 112, "#f4799a") + shadow(120, 148, 104) +
  `<ellipse cx="96" cy="84" rx="76" ry="56" fill="${C.ivory[1]}" stroke="#fff" stroke-width="2.4"/>` + [[60, 62, C.rose], [88, 48, C.warm], [120, 52, C.teal], [138, 80, C.blue], [58, 98, C.navy]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c[1]}" stroke="#fff" stroke-width="1.6"/>`).join("") +
  `<g transform="rotate(35 190 80)"><rect x="180" y="26" width="16" height="84" rx="6" fill="${C.warm[1]}" stroke="#fff" stroke-width="1.6"/><path d="M180,110h16l-8,22z" fill="${C.navy[2]}"/></g>`, GD);
/* ===== b34 Phần mềm ===== */
out[L + "b34-1.svg"] = wrap("Bảy công đoạn làm phần mềm nối thành một đường đi", glow(120, 80, 112, "#4cb2fa") + shadow(120, 148, 104) +
  [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = i < 4 ? 30 + i * 60 : 210 - (i - 4) * 60, y = i < 4 ? 50 : 112; return box(x, y + 10, 16, 14, [C.blue, C.teal, C.warm, C.rose][i % 4]) + txt(x, y - 4, String(i + 1), 13, "#0b2338"); }).join("") +
  `<path d="M46,56H200M214,66v36M200,118H46" fill="none" stroke="#5ff3ff" stroke-width="2.6" stroke-dasharray="5 5" stroke-linecap="round" opacity=".8"/>`, GD);
out[L + "b34-2.svg"] = wrap("Ba vai trò trong nhóm: lập trình viên, kĩ sư phần mềm, quản trị dự án", glow(120, 80, 112, "#35d0c2") + shadow(120, 148, 104) +
  person(46, 70, C.blue, `<rect x="30" y="86" width="32" height="16" rx="3" fill="#0f2c42"/>`) + person(120, 70, C.teal, `<rect x="104" y="88" width="32" height="12" rx="3" fill="#fff"/>`) + person(194, 70, C.rose, `<rect x="182" y="84" width="24" height="18" rx="3" fill="#fff"/>`) +
  chip(46, 130, "mã", C.ivory, 44) + chip(120, 130, "thiết kế", C.ivory, 70) + chip(194, 130, "dự án", C.ivory, 56), GD);
out[L + "b34-3.svg"] = wrap("Kính lúp tìm ra một con bọ lỗi trong chương trình khi kiểm thử", glow(120, 80, 112, "#f4799a") + shadow(120, 148, 104) +
  screen(20, 28, 130, 96, ["x = 5", "y = x/0", "print(y)"]) + lens(176, 62, 28) + bugd(176, 62) + bad(214, 28), GD);
out[L + "b34-4.svg"] = wrap("Bảo trì mở ra một vòng phát triển mới như mũi tên vòng tròn", glow(120, 80, 112, "#ffc24d") + shadow(120, 148, 104) +
  `<path d="M60,100A52,52 0 1 1 180,100" fill="none" stroke="#5ff3ff" stroke-width="5" stroke-linecap="round"/><path d="M172,88l10,18l-20,2" fill="none" stroke="#5ff3ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
  chip(120, 40, "Phát triển", C.blue, 84) + chip(60, 104, "Giao", C.teal, 50) + chip(180, 104, "Bảo trì", C.warm, 64) + gear(120, 84, 14, C.navy[1]), GD);
for (const [k, v] of Object.entries(out)) { const p = path.join(TH, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
