/* Sinh hình tĩnh cho skin widget cells: đầu tàu, biển ga (train/), móc khoá hai đầu dây hạt (beads/). 3D mềm tự vẽ + đèn LED.
   Chạy: node scripts/ngoaingu/gen-tinhoc-cells-img.js  -> landing/tinhoc/engine/img/scene/{train,beads}/ */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../landing/tinhoc/engine/img/scene");
const wrap = (w, h, label, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
const lg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rg = (id, c, o) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const wheel = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2f5a78" stroke="#fff" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="${r * 0.4}" fill="#b4c4ec"/>`;
const out = {};
/* đầu tàu: thân xanh, ống khói, đèn pha LED cyan */
out["train/loco.svg"] = wrap(76, 64, "Đầu tàu hoả nhỏ có đèn pha",
  lg("b", "#6cc4ff", "#2878bd") + lg("r", "#ffd37a", "#e08f1c") + rg("g", "#5ff3ff", 0.7),
  `<ellipse cx="38" cy="58" rx="34" ry="3.5" fill="#0b2338" opacity=".16"/>` +
  `<rect x="14" y="8" width="12" height="18" rx="3" fill="#4f7f9f" stroke="#fff" stroke-width="1.6"/><rect x="11" y="4" width="18" height="8" rx="4" fill="url(#r)" stroke="#fff" stroke-width="1.6"/>` +
  `<circle cx="20" cy="2" r="3" fill="#fff" opacity=".7"/><circle cx="26" cy="-1" r="2" fill="#fff" opacity=".45"/>` +
  `<rect x="34" y="14" width="34" height="38" rx="8" fill="url(#b)" stroke="#fff" stroke-width="1.8"/><rect x="40" y="20" width="22" height="14" rx="4" fill="#e3ebff" stroke="#fff" stroke-width="1.4"/>` +
  `<rect x="6" y="24" width="40" height="28" rx="10" fill="url(#b)" stroke="#fff" stroke-width="1.8"/><ellipse cx="18" cy="31" rx="7" ry="3.5" fill="#fff" opacity=".4"/>` +
  `<circle cx="5" cy="38" r="12" fill="url(#g)"/><circle cx="8" cy="38" r="4.4" fill="#5ff3ff" stroke="#fff" stroke-width="1.4"/>` +
  `<rect x="6" y="46" width="62" height="6" rx="3" fill="url(#r)"/>` + wheel(20, 52, 7) + wheel(52, 52, 7) + wheel(66, 52, 5));
/* biển ga cuối: cột + bảng có chữ GA */
out["train/station.svg"] = wrap(44, 64, "Biển ga cuối",
  lg("p", "#ffc9d6", "#f4799a") + rg("g", "#ffc24d", 0.6),
  `<ellipse cx="22" cy="60" rx="16" ry="3" fill="#0b2338" opacity=".16"/><rect x="19" y="18" width="6" height="42" rx="3" fill="#4f7f9f" stroke="#fff" stroke-width="1.4"/>` +
  `<circle cx="22" cy="12" r="14" fill="url(#g)"/><rect x="4" y="4" width="36" height="22" rx="8" fill="url(#p)" stroke="#fff" stroke-width="1.8"/>` +
  `<text x="22" y="20" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-weight="900" font-size="13" fill="#0b2338">GA</text>`);
/* móc khoá đầu dây hạt: vòng + khoá */
out["beads/clasp.svg"] = wrap(30, 40, "Móc khoá đầu dây hạt",
  lg("c", "#fff0b0", "#e08f1c"),
  `<ellipse cx="15" cy="37" rx="10" ry="2.4" fill="#0b2338" opacity=".14"/><circle cx="15" cy="12" r="9" fill="none" stroke="url(#c)" stroke-width="4"/>` +
  `<circle cx="15" cy="12" r="9" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/><rect x="9" y="21" width="12" height="14" rx="5" fill="url(#c)" stroke="#fff" stroke-width="1.6"/>` +
  `<circle cx="15" cy="28" r="2.2" fill="#5ff3ff"/>`);
for (const [k, v] of Object.entries(out)) { const p = path.join(OUT, k); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); }
console.log("đã sinh", Object.keys(out).length, "hình");
