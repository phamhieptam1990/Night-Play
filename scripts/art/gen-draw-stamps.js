/* Sinh tem con vật cho game vẽ tranh: 6 con trên cạn hoang dã + 7 con biết bay → shared/art/garden/stamp/st-<id>.svg (Pop, đồ chơi mềm).
   Chạy: node scripts/art/gen-draw-stamps.js. Vật nuôi trên cạn dùng sẵn animal_*.svg, vật dưới nước dùng ao/sv-*.svg (xem draw-stamps.js). */
"use strict";
const fs = require("fs"), path = require("path"), L = require("./gen-ao-lib.js");
const { mat, eye, blush, smile, shine, shape, dark, light, INK } = L;
const OUT = path.join(__dirname, "../../shared/art/garden/stamp");
const S = {};
function mk(id, vi, defs, body) { S[id] = L.svg(id, vi, defs, body).replace("Linh vật ao:", "Tem con vật:"); }
const E = (m, cx, cy, rx, ry, sw) => shape("ellipse", `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`, m, sw);
const C = (m, cx, cy, r) => shape("circle", `cx="${cx}" cy="${cy}" r="${r}"`, m);
const nose = (x, y, c = INK) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="${c}"/>`;
const face = (lx, rx, y, r = 11) => eye(lx, y, r) + eye(rx, y, r);
/* voi */
(() => { const id = "voi", m = mat(id, "#9FB4CC"), p = mat(id, "#F2A6B8", "p");
  mk(id, "Voi", m.def + p.def, `${E(m, 52, 118, 40, 52)}${E(p, 52, 120, 24, 36, 0)}${E(m, 204, 118, 40, 52)}${E(p, 204, 120, 24, 36, 0)}
  ${shape("path", 'd="M100 150C96 206 100 222 118 224C132 224 130 206 128 186C146 206 154 224 154 224C140 190 150 150 150 150Z"', m)}${C(m, 128, 118, 74)}
  ${shape("path", 'd="M104 150C100 198 104 214 120 214C134 214 130 190 138 170L150 150Z"', m)}${shine("M84 84C96 56 124 48 148 54C124 58 104 70 96 96Z")}${face(100, 156, 112)}${blush(84, 138)}${blush(172, 138)}`); })();
/* sư tử */
(() => { const id = "sutu", mane = mat(id, "#E58A2F", "m"), m = mat(id, "#FFCB6B");
  const rays = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return C(mane, (128 + Math.cos(a) * 80).toFixed(1), (130 + Math.sin(a) * 80).toFixed(1), 30); }).join("");
  mk(id, "Sư tử", mane.def + m.def, `${rays}${C(mane, 128, 130, 78)}${C(m, 128, 134, 62)}${C(m, 84, 78, 16)}${C(m, 172, 78, 16)}${E(shape ? { fill: "#FFF0C8", stroke: "none" } : m, 128, 156, 28, 20, 0)}
  ${nose(128, 146, "#B5503A")}<path d="M128 152V164M112 168Q128 180 144 168" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${face(104, 152, 118, 10)}${blush(86, 146)}${blush(170, 146)}${shine("M88 98C98 80 120 74 140 78C120 82 104 92 98 112Z")}`); })();
/* gấu */
(() => { const id = "gau", m = mat(id, "#B07A4F");
  mk(id, "Gấu", m.def, `${C(m, 66, 66, 28)}${C(m, 190, 66, 28)}<circle cx="66" cy="66" r="14" fill="#E9C29C"/><circle cx="190" cy="66" r="14" fill="#E9C29C"/>${C(m, 128, 132, 84)}
  ${E({ fill: "#F0D2AE", stroke: dark("#F0D2AE") }, 128, 158, 38, 30)}${nose(128, 146)}<path d="M128 152V166M112 170Q128 182 144 170" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${face(96, 160, 118)}${blush(78, 148)}${blush(178, 148)}${shine("M78 96C90 70 120 62 146 68C120 72 98 84 90 110Z")}`); })();
/* khỉ */
(() => { const id = "khi", m = mat(id, "#A9724A"), f = { fill: "#F6D9B8", stroke: dark("#F6D9B8") };
  mk(id, "Khỉ", m.def, `${C(m, 44, 120, 30)}${C(f, 44, 120, 16)}${C(m, 212, 120, 30)}${C(f, 212, 120, 16)}${C(m, 128, 124, 78)}${shape("path", 'd="M128 94C96 84 74 110 86 134C94 152 112 146 128 160C144 146 162 152 170 134C182 110 160 84 128 94Z"', f)}
  ${nose(128, 140, "#7A4A2E")}<path d="M110 160Q128 176 146 160" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${face(106, 150, 116, 10)}${shine("M82 90C94 62 124 56 150 62C126 66 104 78 94 100Z")}`); })();
/* hươu cao cổ */
(() => { const id = "huou", m = mat(id, "#FFD25A"), sp = `<g fill="#C9812F"><ellipse cx="116" cy="168" rx="10" ry="8"/><ellipse cx="146" cy="190" rx="9" ry="8"/><ellipse cx="120" cy="206" rx="8" ry="7"/><ellipse cx="148" cy="156" rx="7" ry="6"/></g>`;
  mk(id, "Hươu cao cổ", m.def, `${shape("path", 'd="M104 236L104 190M152 236L152 190"', { fill: "none", stroke: "#C9812F" }, 14)}${shape("path", 'd="M96 232C80 150 96 128 112 120L112 70L144 70L144 124C170 128 186 160 160 232Z"', m)}${sp}
  <path d="M110 72L106 40M146 72L150 40" stroke="#C9812F" stroke-width="5" stroke-linecap="round"/><circle cx="106" cy="38" r="6" fill="#C9812F"/><circle cx="150" cy="38" r="6" fill="#C9812F"/>${E(m, 128, 70, 38, 30)}${E({ fill: "#FFF0C8", stroke: dark("#FFF0C8") }, 128, 84, 20, 13)}
  ${nose(120, 84, "#C9812F")}${nose(136, 84, "#C9812F")}${face(108, 148, 62, 8)}${shine("M100 56C108 46 124 42 138 46C124 50 112 56 108 66Z")}`); })();
/* ếch */
(() => { const id = "ech", m = mat(id, "#6CCB6B");
  mk(id, "Ếch", m.def, `${E(m, 128, 156, 84, 64)}${C(m, 82, 82, 30)}${C(m, 174, 82, 30)}<circle cx="82" cy="82" r="20" fill="#fff"/><circle cx="174" cy="82" r="20" fill="#fff"/>${eye(86, 84, 12)}${eye(170, 84, 12)}
  <path d="M70 156Q128 206 186 156" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${blush(64, 150, 13, 8)}${blush(192, 150, 13, 8)}<path d="M88 120C100 116 114 116 124 118" stroke="#fff" stroke-width="6" fill="none" opacity=".5" stroke-linecap="round"/>
  ${E(m, 54, 216, 28, 14)}${E(m, 202, 216, 28, 14)}`); })();
/* chim nhỏ (sẻ) */
(() => { const id = "chim", m = mat(id, "#5BB8F0"), w = mat(id, "#3E94D1", "w");
  mk(id, "Chim sẻ", m.def + w.def, `${shape("path", 'd="M196 140L236 118L228 156Z"', w)}${C(m, 124, 134, 76)}${E({ fill: "#FFF3C4", stroke: dark("#FFF3C4") }, 120, 166, 46, 36)}${shape("path", 'd="M44 134L12 146L44 158Z"', { fill: "#FFB938", stroke: "#E08A1E" })}
  ${shape("path", 'd="M120 124C160 112 190 140 170 174C146 170 126 156 120 124Z"', w)}${eye(76, 116, 11)}${blush(70, 142)}${shine("M84 90C98 70 124 66 144 72C122 76 104 86 96 104Z")}<path d="M108 76C104 56 116 50 124 62" fill="none" stroke="${dark("#5BB8F0")}" stroke-width="5" stroke-linecap="round"/>`); })();
/* cú */
(() => { const id = "cu", m = mat(id, "#B58863"), b = { fill: "#F6E3C6", stroke: dark("#F6E3C6") };
  mk(id, "Cú mèo", m.def, `${shape("path", 'd="M50 60L66 106L98 74ZM206 60L190 106L158 74Z"', m)}${E(m, 128, 140, 80, 92)}${E(b, 128, 176, 46, 50)}${E(m, 56, 156, 20, 54)}${E(m, 200, 156, 20, 54)}
  <circle cx="98" cy="114" r="30" fill="#fff" stroke="${dark("#B58863")}" stroke-width="3"/><circle cx="158" cy="114" r="30" fill="#fff" stroke="${dark("#B58863")}" stroke-width="3"/>${eye(100, 116, 15)}${eye(156, 116, 15)}
  ${shape("path", 'd="M114 134L128 158L142 134Z"', { fill: "#FFB938", stroke: "#E08A1E" })}<path d="M104 188Q112 198 120 188M136 188Q144 198 152 188M112 206Q120 216 128 206M128 206Q136 216 144 206" fill="none" stroke="#C9A67E" stroke-width="4" stroke-linecap="round"/>${blush(76, 142)}${blush(180, 142)}`); })();
/* vẹt */
(() => { const id = "vet", m = mat(id, "#FF5A5A"), w = mat(id, "#3E9CFF", "w"), y = mat(id, "#FFD23F", "y");
  mk(id, "Vẹt", m.def + w.def + y.def, `${shape("path", 'd="M118 210L106 246L128 232L140 246L146 210Z"', w)}${E(m, 128, 150, 66, 76)}${E(y, 128, 170, 36, 44)}${shape("path", 'd="M178 130C214 150 216 204 176 214C186 184 180 158 160 140Z"', w)}
  ${C(m, 118, 86, 52)}${shape("path", 'd="M96 44C100 24 124 18 134 36C142 22 160 30 152 46Z"', y)}<circle cx="102" cy="82" r="20" fill="#fff"/>${eye(104, 84, 12)}${shape("path", 'd="M112 96C112 120 150 124 156 100C150 82 124 78 112 96Z"', { fill: "#FFB938", stroke: "#E08A1E" })}${blush(96, 112)}`); })();
/* bướm */
(() => { const id = "buom", a = mat(id, "#FF8FC2"), b = mat(id, "#B58CFF", "b");
  mk(id, "Bướm", a.def + b.def, `${shape("path", 'd="M120 124C96 40 24 36 28 100C30 134 72 144 120 134Z"', a)}${shape("path", 'd="M136 124C160 40 232 36 228 100C226 134 184 144 136 134Z"', a)}
  ${shape("path", 'd="M120 140C86 150 54 186 72 214C92 230 116 188 124 156Z"', b)}${shape("path", 'd="M136 140C170 150 202 186 184 214C164 230 140 188 132 156Z"', b)}<circle cx="70" cy="92" r="14" fill="#fff" opacity=".7"/><circle cx="186" cy="92" r="14" fill="#fff" opacity=".7"/><circle cx="78" cy="198" r="8" fill="#fff" opacity=".7"/><circle cx="178" cy="198" r="8" fill="#fff" opacity=".7"/>
  <path d="M122 74C112 48 98 40 88 44M134 74C144 48 158 40 168 44" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="88" cy="44" r="5" fill="${INK}"/><circle cx="168" cy="44" r="5" fill="${INK}"/>${E({ fill: "#7A4A6E", stroke: "#4E2D47" }, 128, 140, 15, 62)}${C({ fill: "#7A4A6E", stroke: "#4E2D47" }, 128, 90, 20)}${eye(122, 88, 6)}${eye(134, 88, 6)}`); })();
/* ong */
(() => { const id = "ong", m = mat(id, "#FFD23F"), w = `<ellipse cx="88" cy="74" rx="34" ry="46" transform="rotate(-24 88 74)" fill="#DFF3FF" stroke="#9CCBE8" stroke-width="3" opacity=".9"/><ellipse cx="168" cy="74" rx="34" ry="46" transform="rotate(24 168 74)" fill="#DFF3FF" stroke="#9CCBE8" stroke-width="3" opacity=".9"/>`;
  mk(id, "Ong", m.def, `${w}${shape("path", 'd="M196 176L238 192L196 204Z"', { fill: "#7A5A1E", stroke: "#4E3A10" })}${E(m, 124, 148, 82, 66)}<path d="M104 90C92 130 96 170 108 206M146 86C156 128 154 170 142 208" stroke="#3B2A1D" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M70 100C62 74 48 70 40 76M92 90C92 66 84 52 72 52" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" transform="translate(40 0)"/>${eye(60, 140, 12)}${blush(58, 164)}${smile(72, 168, 16)}${shine("M70 118C82 100 108 94 128 98C108 102 88 112 80 130Z")}`); })();
/* chuồn chuồn */
(() => { const id = "chuonchuon", m = mat(id, "#3FC8B0"), wg = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="52" ry="18" transform="rotate(${r} ${x} ${y})" fill="#E4F8FF" stroke="#9CCBE8" stroke-width="3" opacity=".92"/>`;
  mk(id, "Chuồn chuồn", m.def, `${wg(72, 98, -16)}${wg(184, 98, 16)}${wg(78, 132, 12)}${wg(178, 132, -12)}${shape("path", 'd="M120 140C124 190 124 214 128 238C132 214 132 190 136 140Z"', m)}${E(m, 128, 128, 26, 40)}${C(m, 128, 84, 34)}
  <circle cx="110" cy="80" r="16" fill="#fff"/><circle cx="146" cy="80" r="16" fill="#fff"/>${eye(112, 82, 10)}${eye(144, 82, 10)}${smile(128, 106, 16)}<path d="M120 158H136M121 174H135M122 190H134" stroke="#2A9A86" stroke-width="4" stroke-linecap="round"/>${blush(100, 100, 8, 5)}${blush(156, 100, 8, 5)}`); })();
/* bồ câu (hoà bình) */
(() => { const id = "bocau", m = mat(id, "#EEF3FA"), w = mat(id, "#CFDAEA", "w");
  mk(id, "Bồ câu", m.def + w.def, `${shape("path", 'd="M180 150L240 132L226 176L196 176Z"', w)}${shape("path", 'd="M110 130C80 70 114 22 150 26C136 56 140 92 160 118Z"', w)}${E(m, 122, 150, 78, 58)}${C(m, 76, 108, 40)}
  ${shape("path", 'd="M120 144C154 128 192 146 176 182C146 184 124 168 120 144Z"', w)}${shape("path", 'd="M40 108L14 118L40 128Z"', { fill: "#FFB938", stroke: "#E08A1E" })}${eye(70, 100, 10)}${blush(66, 124, 9, 6)}<path d="M30 214C54 196 84 196 100 210C78 218 50 222 30 214Z" fill="#7CCB6B" stroke="#4FA050" stroke-width="3"/>${shine("M54 88C62 76 80 72 92 78C80 80 68 88 64 98Z")}`); })();
fs.mkdirSync(OUT, { recursive: true });
Object.keys(S).forEach(id => fs.writeFileSync(path.join(OUT, "st-" + id + ".svg"), S[id]));
console.log("✓ " + Object.keys(S).length + " tem con vật → " + OUT);
