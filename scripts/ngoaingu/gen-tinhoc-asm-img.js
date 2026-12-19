/* Sinh hình cho widget assemble (Tin học 10): bản vẽ máy mổ xẻ (phone, router, page) và linh kiện 64x64 (3D mềm, tự vẽ).
   Chạy: node scripts/ngoaingu/gen-tinhoc-asm-img.js  → landing/tinhoc/engine/img/scene/{phone,router,page}/ */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../landing/tinhoc/engine/img/scene");
const C = {
  blue: ["#a6dcff", "#4cb2fa", "#2878bd"], navy: ["#86adca", "#4f7f9f", "#2f5a78"], warm: ["#fff0b0", "#ffc24d", "#e08f1c"],
  ivory: ["#ffffff", "#e3ebff", "#b4c4ec"], teal: ["#9ff7ee", "#35d0c2", "#1a8f8c"], rose: ["#ffc9d6", "#f4799a", "#c04570"],
};
const f = (n) => +n.toFixed(1), P = (a) => a.map((p) => f(p[0]) + "," + f(p[1])).join(" ");
const wrap = (vb, w, h, label, body, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
function box(cx, cy, s, ht, c, o = {}) {   /* hộp isometric: đáy tâm (cx,cy), nửa chéo s, cao ht */
  const t = cy - ht;
  return `<polygon points="${P([[cx - s, t], [cx, t + s / 2], [cx, cy + s / 2], [cx - s, cy]])}" fill="${c[1]}"/>` +
    `<polygon points="${P([[cx, t + s / 2], [cx + s, t], [cx + s, cy], [cx, cy + s / 2]])}" fill="${c[2]}"/>` +
    `<polygon points="${P([[cx, t - s / 2], [cx + s, t], [cx, t + s / 2], [cx - s, t]])}" fill="${c[0]}"/>` +
    `<polyline points="${P([[cx - s, t], [cx, t + s / 2], [cx + s, t]])}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round"/>` +
    (o.cap ? `<ellipse cx="${cx}" cy="${t}" rx="${f(s * .5)}" ry="${f(s * .25)}" fill="${o.cap}"/>` : "");
}
const sh = (w = 22) => `<ellipse cx="32" cy="58" rx="${w}" ry="3.6" fill="#0b2338" opacity=".16"/>`;
const sp = (label, body) => wrap("0 0 64 64", 64, 64, label, sh() + body);
const S = (w, col = "#fff", sw = 3) => `fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`;
const parts = {
  "phone/bat": sp("Pin", box(32, 50, 20, 26, C.teal) + `<rect x="27" y="14" width="10" height="5" rx="2" fill="${C.navy[2]}"/><path d="M34,26 l-7,10 h7 l-4,9" ${S(0, "#fff", 3.4)}/>`),
  "phone/cam": sp("Camera", box(32, 50, 20, 18, C.navy) + `<circle cx="32" cy="30" r="13" fill="#0f2c42"/><circle cx="32" cy="30" r="9" fill="${C.blue[1]}"/><circle cx="32" cy="30" r="4" fill="#0f2c42"/><circle cx="28" cy="26" r="2.2" fill="#fff" opacity=".8"/>`),
  "phone/spk": sp("Loa", box(32, 50, 20, 20, C.rose) + [0, 1, 2].map((i) => `<path d="M${22 + i * 10},22v10" ${S(0, "#fff", 3.4)}/>`).join("") + `<path d="M46,20a10,10 0 0 1 0,14M51,15a16,16 0 0 1 0,24" ${S(0, "#ffc24d", 2.6)}/>`),
  "phone/sim": sp("Thẻ SIM", `<path d="M16,10h22l12,12v32H16z" fill="${C.warm[1]}" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linejoin="round"/><rect x="24" y="30" width="18" height="16" rx="3" fill="${C.warm[2]}"/><path d="M24,38h18M33,30v16" ${S(0, "#fff7d6", 1.6)}/>`),
  "phone/hdd": sp("Ổ cứng", box(32, 50, 22, 12, C.navy) + `<circle cx="32" cy="38" r="9" fill="${C.ivory[2]}"/><circle cx="32" cy="38" r="3" fill="#0f2c42"/><path d="M32,38l8,-6" ${S(0, "#fff", 2)}/>`),
  "router/ant": sp("Ăng-ten", `<rect x="29" y="12" width="6" height="34" rx="3" fill="${C.navy[1]}"/>` + box(32, 54, 14, 10, C.navy) + `<path d="M20,14a16,16 0 0 1 0,-9M44,14a16,16 0 0 0 0,-9" ${S(0, "#5ff3ff", 2.6)}/><circle cx="32" cy="12" r="4" fill="#5ff3ff"/>`),
  "router/wan": sp("Cổng WAN", box(32, 52, 22, 20, C.warm) + `<rect x="20" y="28" width="24" height="12" rx="3" fill="#0f2c42"/><path d="M24,28v-4h16v4M25,34h14" ${S(0, "#ffc24d", 2)}/><circle cx="32" cy="14" r="8" ${S(0, "#35d0c2", 2.6)}/><path d="M24,14h16M32,6c-5,5,-5,11,0,16c5,-5,5,-11,0,-16" ${S(0, "#35d0c2", 2)}/>`),
  "router/lan": sp("Cổng LAN", box(32, 52, 22, 20, C.blue) + [0, 1, 2].map((i) => `<rect x="${17 + i * 11}" y="28" width="9" height="11" rx="2" fill="#0f2c42"/><rect x="${19 + i * 11}" y="36" width="5" height="3" fill="#ffc24d"/>`).join("") + `<path d="M22,18h20M26,12h12" ${S(0, "#4cb2fa", 2.6)}/>`),
  "router/led": sp("Đèn báo", box(32, 52, 22, 16, C.navy) + [0, 1, 2].map((i) => `<circle cx="${20 + i * 12}" cy="33" r="4" fill="${["#5ff3ff", "#7dffb0", "#ffc24d"][i]}"/><circle cx="${20 + i * 12}" cy="33" r="7" fill="${["#5ff3ff", "#7dffb0", "#ffc24d"][i]}" opacity=".25"/>`).join("")),
  "router/mouse": sp("Chuột", box(32, 50, 18, 18, C.rose) + `<path d="M32,22v10M22,32h20" ${S(0, "#fff", 2.4)}/>`),
  "page/head": wrap("0 0 64 64", 64, 64, "Tiêu đề", sh(24) + box(32, 50, 22, 14, C.warm) + `<path d="M16,26h32M22,34h20" ${S(0, "#fff", 5)}/>`),
  "page/pic": wrap("0 0 64 64", 64, 64, "Hình ảnh", sh(24) + `<rect x="9" y="9" width="46" height="42" rx="6" fill="${C.blue[0]}" stroke="${C.navy[1]}" stroke-width="3"/><circle cx="42" cy="22" r="6" fill="${C.warm[1]}"/><path d="M9,44l14,-16l12,12l8,-8l12,12v7h-46z" fill="${C.teal[1]}"/>`),
  "page/txt": wrap("0 0 64 64", 64, 64, "Đoạn chữ", sh(24) + `<rect x="10" y="8" width="44" height="44" rx="6" fill="${C.ivory[1]}" stroke="${C.navy[1]}" stroke-width="3"/><path d="M18,20h28M18,29h28M18,38h18" ${S(0, C.navy[1], 3.6)}/>`),
  "page/logo": wrap("0 0 64 64", 64, 64, "Logo", sh(20) + `<circle cx="32" cy="30" r="21" fill="${C.rose[1]}" stroke="#fff" stroke-opacity=".7" stroke-width="3"/><path d="M32,16l4.6,9.4l10.4,1.4l-7.5,7.2l1.9,10.2l-9.4,-5l-9.4,5l1.9,-10.2l-7.5,-7.2l10.4,-1.4z" fill="#fff"/>`),
  "page/deco": wrap("0 0 64 64", 64, 64, "Hình trang trí", sh(24) + `<circle cx="32" cy="30" r="22" fill="${C.ivory[2]}"/><path d="M18,34q14,-22,28,0" ${S(0, "#fff", 4)}/>`),
};
/* bản vẽ máy 500x300: vỏ có viền dày, mạch bên trong; ô lắp là nút HTML nét đứt phủ lên */
const shell = (body, inner, defs) => wrap("0 0 500 300", 500, 300, "Bản vẽ", `<rect x="8" y="18" width="484" height="276" rx="36" fill="#1f3f58"/><rect x="8" y="8" width="484" height="276" rx="36" fill="url(#sh)"/>` +
  `<rect x="22" y="22" width="456" height="248" rx="26" fill="url(#bd)"/>` + inner + body, `<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa6c4"/><stop offset="1" stop-color="#2f5a78"/></linearGradient>` +
  `<linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3ff"/><stop offset="1" stop-color="#b4c4ec"/></linearGradient>` + (defs || ""));
const trace = (d) => `<path d="${d}" fill="none" stroke="#35d0c2" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
const chip = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#4f7f9f"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="5" fill="#2f5a78"/>` +
  [0, 1, 2, 3].map((i) => `<rect x="${x + 12 + i * ((w - 30) / 3)}" y="${y + h / 2 - 3}" width="8" height="6" rx="2" fill="#5ff3ff" opacity=".85"/>`).join("");
const bodies = {
  "phone/body": shell(chip(190, 190, 120, 70), trace("M150,120 H180 V190 M310,220 H345 M345,100 V220 M120,175 H190 M345,150 H370")),
  "router/body": shell(chip(190, 130, 120, 70) + `<path d="M80,262h340" stroke="#4f7f9f" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round"/>`, trace("M150,70 H250 V130 M250,200 V230 H150 M350,200 V230 M350,70 H250")),
  "page/body": wrap("0 0 500 300", 500, 300, "Trang giấy", `<rect x="10" y="18" width="480" height="272" rx="18" fill="#1f3f58" opacity=".35"/><rect x="8" y="8" width="484" height="276" rx="18" fill="#fffdf6" stroke="#b4c4ec" stroke-width="4"/>` +
    `<path d="M250,8v276" stroke="#e3ebff" stroke-width="3" stroke-dasharray="3 9"/><path d="M8,96H492" stroke="#e3ebff" stroke-width="3" stroke-dasharray="3 9"/>`),
};
const jobs = Object.assign({}, bodies);
for (const k of Object.keys(parts)) jobs[k] = parts[k];
for (const [k, v] of Object.entries(jobs)) { const p = path.join(OUT, k + ".svg"); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("asm img:", Object.keys(jobs).length, "tệp");
