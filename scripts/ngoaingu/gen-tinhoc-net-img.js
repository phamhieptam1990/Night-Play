/* Sinh hình thiết bị mạng cho widget netsim (Tin học 10): máy tính, switch, router, đám mây, máy chủ, IoT, DNS, trang web, điện thoại.
   3D mềm, có LED sáng. Chạy: node scripts/ngoaingu/gen-tinhoc-net-img.js  → landing/tinhoc/engine/img/scene/net/ */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../landing/tinhoc/engine/img/scene/net");
const C = {
  blue: ["#a6dcff", "#4cb2fa", "#2878bd"], navy: ["#86adca", "#4f7f9f", "#2f5a78"], warm: ["#fff0b0", "#ffc24d", "#e08f1c"],
  ivory: ["#ffffff", "#e3ebff", "#b4c4ec"], teal: ["#9ff7ee", "#35d0c2", "#1a8f8c"], rose: ["#ffc9d6", "#f4799a", "#c04570"],
};
const LED = "#5ff3ff", f = (n) => +n.toFixed(1), P = (a) => a.map((p) => f(p[0]) + "," + f(p[1])).join(" ");
const wrap = (label, body, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
const shadow = (rx = 24) => `<ellipse cx="32" cy="58" rx="${rx}" ry="4" fill="#0b2338" opacity=".16"/>`;
function box(cx, cy, s, ht, c, leds) {   /* hộp isometric: đáy tâm (cx,cy), nửa chéo s, cao ht; leds = số đèn trên mặt trái */
  const t = cy - ht, g = [];
  g.push(`<polygon points="${P([[cx - s, t], [cx, t + s / 2], [cx, cy + s / 2], [cx - s, cy]])}" fill="${c[1]}"/>`);
  g.push(`<polygon points="${P([[cx, t + s / 2], [cx + s, t], [cx + s, cy], [cx, cy + s / 2]])}" fill="${c[2]}"/>`);
  g.push(`<polygon points="${P([[cx, t - s / 2], [cx + s, t], [cx, t + s / 2], [cx - s, t]])}" fill="${c[0]}"/>`);
  g.push(`<polyline points="${P([[cx - s, t], [cx, t + s / 2], [cx + s, t]])}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round"/>`);
  for (let i = 0; i < (leds || 0); i++) g.push(`<circle cx="${f(cx - s + 5 + i * 4.6)}" cy="${f(t + 4 + (5 + i * 4.6) / 2)}" r="1.5" fill="${LED}"/>`);
  return g.join("");
}
const wifi = (cx, cy, k = 1) => [1, 2].map((i) => `<path d="M${cx - 5 * i * k},${cy - 3 * i * k}a${7 * i * k},${7 * i * k} 0 0 1 ${10 * i * k},0" fill="none" stroke="${LED}" stroke-width="2.2" stroke-linecap="round"/>`).join("");
const out = {};
out["pc"] = wrap("Máy tính", shadow(18) +
  `<rect x="13" y="8" width="38" height="29" rx="4" fill="${C.navy[2]}"/><rect x="16" y="11" width="32" height="23" rx="2.5" fill="${C.blue[1]}"/>` +
  `<path d="M16,11h32v7l-32,10z" fill="#fff" opacity=".22"/><circle cx="32" cy="36" r="1.2" fill="${LED}"/>` +
  `<rect x="28" y="37" width="8" height="8" fill="${C.navy[1]}"/><rect x="19" y="45" width="26" height="6" rx="3" fill="${C.navy[0]}"/><rect x="19" y="49" width="26" height="2.5" rx="1.2" fill="${C.navy[2]}"/>`);
out["switch"] = wrap("Switch", shadow(26) + box(32, 46, 26, 14, C.teal, 4) +
  [0, 1, 2, 3].map((i) => `<rect x="${f(30 + i * 5.5 - 1)}" y="${f(26 + i * 2.7 - 2)}" width="4" height="3" rx="1" fill="#0f2c42" opacity=".85" transform="translate(-2 3)"/>`).join(""));
out["router"] = wrap("Router", shadow(24) + `<rect x="13" y="8" width="3.4" height="22" rx="1.7" fill="${C.navy[2]}"/><rect x="47.6" y="8" width="3.4" height="22" rx="1.7" fill="${C.navy[2]}"/>` +
  box(32, 50, 24, 14, C.blue, 3) + wifi(32, 22, 1.1));
out["cloud"] = wrap("Đám mây Internet", shadow(22) +
  `<path d="M18,46a11,11 0 0 1 -1,-22a14,14 0 0 1 27,-3a12,12 0 0 1 3,25z" fill="${C.ivory[1]}"/><path d="M18,46a11,11 0 0 1 -1,-22a14,14 0 0 1 27,-3a12,12 0 0 1 3,25z" fill="${C.blue[0]}" opacity=".55"/>` +
  `<path d="M14,40h38a8,8 0 0 1 -8,6h-22a9,9 0 0 1 -8,-6z" fill="${C.ivory[2]}" opacity=".7"/><circle cx="26" cy="33" r="2.2" fill="${LED}"/><circle cx="33" cy="33" r="2.2" fill="${LED}"/><circle cx="40" cy="33" r="2.2" fill="${LED}"/>`);
out["server"] = wrap("Máy chủ", shadow(20) + box(32, 52, 20, 12, C.navy, 2) + box(32, 40, 20, 12, C.blue, 2) + box(32, 28, 20, 12, C.teal, 2));
out["iot"] = wrap("Thiết bị IoT", shadow(16) +
  `<circle cx="32" cy="26" r="15" fill="${C.warm[1]}"/><ellipse cx="26" cy="20" rx="4" ry="6" fill="#fff" opacity=".6" transform="rotate(25 26 20)"/>` +
  `<path d="M26,38h12v6a3,2 0 0 1 -3,2h-6a3,2 0 0 1 -3,-2z" fill="${C.navy[1]}"/><rect x="26" y="44" width="12" height="5" rx="2.5" fill="${C.navy[2]}"/>` + wifi(50, 14, .7));
out["dns"] = wrap("Máy chủ tên miền DNS", shadow(22) + box(32, 50, 22, 12, C.warm, 2) +
  `<circle cx="32" cy="24" r="14" fill="${C.blue[1]}"/><ellipse cx="32" cy="24" rx="6" ry="14" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/>` +
  `<path d="M18,24h28M21,16h22M21,32h22" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" fill="none"/><path d="M22,14a14,14 0 0 1 8,-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`);
out["page"] = wrap("Trang web", shadow(22) + `<rect x="9" y="9" width="46" height="42" rx="5" fill="${C.ivory[0]}" stroke="${C.navy[1]}" stroke-width="2.4"/>` +
  `<rect x="9" y="9" width="46" height="9" rx="5" fill="${C.blue[1]}"/><circle cx="16" cy="13.5" r="1.6" fill="#fff"/><circle cx="21" cy="13.5" r="1.6" fill="#fff"/>` +
  `<rect x="14" y="23" width="14" height="11" rx="2" fill="${C.warm[1]}"/><path d="M32,24h18M32,29h14M14,39h36M14,44h26" stroke="${C.navy[1]}" stroke-width="2.4" stroke-linecap="round"/>`);
out["phone"] = wrap("Điện thoại", shadow(14) + `<rect x="19" y="5" width="26" height="50" rx="6" fill="${C.navy[2]}"/><rect x="22" y="10" width="20" height="38" rx="3" fill="${C.teal[1]}"/>` +
  `<path d="M22,10h20v12l-20,14z" fill="#fff" opacity=".22"/><circle cx="32" cy="51.5" r="1.6" fill="${LED}"/>`);
fs.mkdirSync(OUT, { recursive: true });
for (const [k, v] of Object.entries(out)) fs.writeFileSync(path.join(OUT, k + ".svg"), v);
console.log("đã sinh", Object.keys(out).length, "hình thiết bị");
