/* Sinh landing/ngoaingu/js/icons.js (icon nét outline đồng bộ) từ scripts/ngoaingu/ui-icons-src.js. Tệp đích SINH TỰ ĐỘNG, không sửa tay.
   Dùng: node scripts/ngoaingu/gen-ui-icons.js   (kiểm: chỉ path/circle/rect/line, không filter/gradient/image; dòng ≤200 ký tự) */
const fs = require("fs"), path = require("path");
const { ICONS, FILLED, ALIAS, OVERRIDE, LEGACY_TO } = require("./ui-icons-src.js");
const ROOT = path.join(__dirname, "..", "..", "landing", "ngoaingu");
const legacy = new Set(fs.readdirSync(path.join(ROOT, "assets", "icons")).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)));
const all = { ...ICONS, ...FILLED };
const num = (s) => s.replace(/\d*\.\d+/g, (n) => String(+n));
const ALLOW = /^(path|circle|rect|line)$/;
const err = [];
const P = {};
for (const [k, els] of Object.entries(all)) {
  if (legacy.has(k) && !OVERRIDE.includes(k)) err.push("trùng tên icon 3D cũ: " + k);
  P[k] = els.map((e) => {
    const tag = (e.match(/^<(\w+)/) || [])[1];
    if (!ALLOW.test(tag || "") || /filter|gradient|image|url\(/i.test(e)) err.push("thẻ không hợp lệ ở " + k + ": " + e);
    return num(e);
  });
}
for (const [a, b] of Object.entries({ ...ALIAS, ...LEGACY_TO })) if (!all[b]) err.push("alias " + a + " -> " + b + " không tồn tại");
for (const k of OVERRIDE) if (!all[k] && !ALIAS[k] && !LEGACY_TO[k]) err.push("OVERRIDE thiếu icon mới: " + k);
if (err.length) { console.error(err.join("\n")); process.exit(1); }
const MAP = { ...ALIAS, ...LEGACY_TO };
const out = `/* TỆP SINH TỰ ĐỘNG — KHÔNG SỬA TAY. Nguồn: scripts/ngoaingu/ui-icons-src.js; sinh: node scripts/ngoaingu/gen-ui-icons.js
   Icon nét (outline) lưới 24×24, nét 1.75, bo tròn, currentColor, aria-hidden. icon(name, size, cls) trả về <svg>; tên không có trong bộ nét
   (chủ đề từ vựng: food, family, puzzle…) dùng icon 3D mềm cũ (<img> trong assets/icons). Biến thể đặc: hậu tố -fill. Ô cắt của *-circle-fill: --ic-cut. */
const NS = "http://www.w3.org/2000/svg";
const ALIAS = {
${Object.entries(MAP).map(([a, b]) => `  ${JSON.stringify(a)}: ${JSON.stringify(b)},`).join("\n")}
};
const P = {
${Object.entries(P).map(([k, v]) => `  ${JSON.stringify(k)}: ${"[" + v.map((e) => JSON.stringify(e)).join(",\n    ") + "]"},`).join("\n")}
};
export function iconName(name) { const n = ALIAS[name] || name; return P[n] ? n : ""; }
export function icon(name, size, cls) {
  const n = iconName(name), px = size || 24;
  if (!n) {
    const i = document.createElement("img");
    i.src = "/ngoaingu/assets/icons/" + name + ".svg"; i.alt = ""; i.width = i.height = px;
    i.className = "ic" + (cls ? " " + cls : ""); i.decoding = "async"; i.setAttribute("aria-hidden", "true");
    return i;
  }
  const s = document.createElementNS(NS, "svg");
  for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", width: px, height: px, fill: "none", stroke: "currentColor", "stroke-width": 1.75,
    "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false", "data-ic": n })) s.setAttribute(k, v);
  s.setAttribute("class", "ic" + (cls ? " " + cls : ""));
  s.innerHTML = P[n].join("");
  return s;
}
`;
const bad = out.split("\n").filter((l) => l.length > 200);
if (bad.length) { console.error("dòng > 200 ký tự: " + bad.length); process.exit(1); }
fs.writeFileSync(path.join(ROOT, "js", "icons.js"), out);
console.log("icons.js: " + Object.keys(all).length + " icon nét, " + Object.keys(MAP).length + " alias, " + out.split("\n").length + " dòng");
