/* Sinh icon SVG "3D mềm" cho trang Học Vui Ngoại Ngữ -> landing/ngoaingu/assets/icons/*.svg (tệp SINH TỰ ĐỘNG, không sửa tay).
   Quy tắc vẽ (theo docs/MASCOT-ART-RULES.md): chỉ path/circle/ellipse/rect + linearGradient, không filter, không bitmap.
   Kiểu: khối bo tròn có gradient 2 điểm dừng, mảng bóng sáng (gloss) phía trên, bóng đổ đậm hơn lệch xuống dưới để có chiều sâu.
   Dùng: node scripts/ngoaingu/gen-icons.js */
const fs = require("fs"),
  path = require("path");
const OUT = path.join(__dirname, "..", "..", "landing", "ngoaingu", "assets", "icons");
fs.mkdirSync(OUT, { recursive: true });

/* màu nền ô (sáng -> đậm); bóng đổ lấy từ màu đậm */
const TILE = {
  food: ["#FFB65C", "#FF7A2F"],
  family: ["#FF9DBB", "#E94F85"],
  body: ["#86D9FF", "#2F9BEA"],
  home: ["#FFDB7E", "#F59E0B"],
  school: ["#93E693", "#2FB45A"],
  work: ["#B0A0FF", "#6A48F0"],
  travel: ["#84DEFF", "#2F8FEA"],
  shopping: ["#FFA3DB", "#E1479E"],
  weather: ["#FFE784", "#FFA41F"],
  time: ["#A6AEFF", "#5463F0"],
  feelings: ["#FFE04D", "#FF9F1C"],
  city: ["#94BBFF", "#4F6FE6"],
  greet: ["#FFCA85", "#FF8A3D"],
  intro: ["#84E6CC", "#25B896"],
  directions: ["#FF9494", "#E5484D"],
  hotel: ["#BEA4FF", "#7A52F0"],
  health: ["#86E8AC", "#22B866"],
  smalltalk: ["#79D6FF", "#3A8CF0"],
  animals: ["#C9A27A", "#8A5A2B"],
  colors: ["#FF9BD2", "#B340E0"],
  numbers: ["#7AD7F0", "#2A8FC8"],
  clothes: ["#FF9AA2", "#E2455C"],
  verbs: ["#A8F08A", "#3DB44A"],
  adjectives: ["#FFE27A", "#F0A020"],
  medical: ["#8EE6B5", "#18A864"],
  tech: ["#8AB2FF", "#3F5FE0"],
  nature: ["#9BE08A", "#2E9E4A"],
  jobs: ["#FFB27A", "#E0641E"],
  hobbies: ["#7FE0D0", "#18A89A"],
  money: ["#FFE066", "#E0A800"],
  phrases: ["#8FB8FF", "#3F6FE8"],
  puzzle: ["#D9A6FF", "#9B4FE0"],
  pencil: ["#FFE27A", "#F0A020"],
  speak: ["#FF9A9A", "#E5484D"],
  bulb: ["#FFE45C", "#FF9F1C"],
  "ix-crime": ["#FF9494", "#D93A3A"],
  "ix-media": ["#8AB2FF", "#3F5FE0"],
  "ix-globe": ["#7AD7F0", "#2A8FC8"],
  "ix-transport": ["#FFB27A", "#E0641E"],
  "ix-culture": ["#FFD27A", "#E0801E"],
  "ix-science": ["#B0A0FF", "#6A48F0"],
  "ix-gov": ["#C9A27A", "#8A5A2B"],
  "ix-sport": ["#FFB65C", "#FF7A2F"],
  "ix-ageing": ["#86E8AC", "#22B866"],
  "ix-youth": ["#FF9DBB", "#E94F85"],
  "ix-ads": ["#FFE45C", "#FF9F1C"],
  "lv-cefr": ["#86E6CC", "#25B896"],
  "lv-ielts": ["#FF9A9A", "#E5484D"],
};
/* glyph: {F} = tô trắng (gradient kem), {S} = nét trắng, {T} = màu đậm của ô (khoét), {O} = trắng mờ */
const G = {
  food: `<path d="M14 31h36c0 10-8 18-18 18s-18-8-18-18z" fill="{F}"/><path d="M24 25c-2-3 2-5 0-8M32 25c-2-3 2-5 0-8M40 25c-2-3 2-5 0-8" stroke="{S}" stroke-width="3" stroke-linecap="round" fill="none"/><rect x="36" y="12" width="3" height="20" rx="1.5" fill="{F}" transform="rotate(22 37 22)"/><rect x="42" y="13" width="3" height="19" rx="1.5" fill="{F}" transform="rotate(22 43 23)"/>`,
  family: `<circle cx="24" cy="22" r="6.5" fill="{F}"/><path d="M12 47c0-9 5-14 12-14s12 5 12 14z" fill="{F}"/><circle cx="43" cy="29" r="5" fill="{F}"/><path d="M34 47c0-7 3-11 9-11s9 4 9 11z" fill="{F}"/>`,
  body: `<circle cx="32" cy="19" r="6.5" fill="{F}"/><rect x="23" y="27" width="18" height="20" rx="8" fill="{F}"/><path d="M21 31l-6 12M43 31l6 12" stroke="{S}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
  home: `<path d="M12 32L32 14l20 18z" fill="{F}" stroke="{S}" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 31h28v18H18z" fill="{F}"/><rect x="28" y="37" width="8" height="12" rx="2.5" fill="{T}"/>`,
  school: `<path d="M32 21c-5-3-12-3-18-1v26c6-2 13-2 18 1z" fill="{F}"/><path d="M32 21c5-3 12-3 18-1v26c-6-2-13-2-18 1z" fill="{F}"/><path d="M32 22v25" stroke="{T}" stroke-width="2" opacity=".55"/><path d="M19 28c3-1 6-1 9 0M19 34c3-1 6-1 9 0M36 28c3-1 6-1 9 0M36 34c3-1 6-1 9 0" stroke="{T}" stroke-width="2" stroke-linecap="round" opacity=".4" fill="none"/>`,
  work: `<path d="M25 25v-3a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3" stroke="{S}" stroke-width="3.5" fill="none"/><rect x="13" y="24" width="38" height="25" rx="7" fill="{F}"/><path d="M13 35h38" stroke="{T}" stroke-width="2" opacity=".5"/><rect x="28.5" y="32" width="7" height="6" rx="2" fill="{T}"/>`,
  travel: `<ellipse cx="32" cy="32" rx="4.5" ry="18" fill="{F}"/><path d="M32 27L10 39v4l22-6 22 6v-4z" fill="{F}"/><path d="M32 45l-8 6v2l8-2 8 2v-2z" fill="{F}"/>`,
  shopping: `<path d="M25 29v-6a7 7 0 0 1 14 0v6" stroke="{S}" stroke-width="3.5" fill="none"/><path d="M15 27h34l-3 21a4.5 4.5 0 0 1-4.5 4H22.500a4.500 4.500 0 0 1-4.500-4z" fill="{F}"/><circle cx="26" cy="33" r="2" fill="{T}"/><circle cx="38" cy="33" r="2" fill="{T}"/>`,
  weather: `<circle cx="42" cy="23" r="9" fill="url(#sun)"/><path d="M19 47a9 9 0 0 1-1-18 12 12 0 0 1 23-2 9 9 0 0 1 4 20z" fill="{F}"/>`,
  time: `<circle cx="32" cy="33" r="17" fill="{F}"/><path d="M32 33V22M32 33l8 5" stroke="{T}" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="32" cy="33" r="2.5" fill="{T}"/><circle cx="19" cy="15" r="4.5" fill="{F}"/><circle cx="45" cy="15" r="4.5" fill="{F}"/>`,
  feelings: `<circle cx="32" cy="33" r="18" fill="{F}"/><circle cx="25.500" cy="29" r="2.800" fill="{T}"/><circle cx="38.500" cy="29" r="2.800" fill="{T}"/><path d="M23 37c3 7 15 7 18 0" stroke="{T}" stroke-width="3.200" stroke-linecap="round" fill="none"/>`,
  city: `<rect x="12" y="29" width="15" height="20" rx="2.5" fill="{F}"/><rect x="25" y="14" width="15" height="35" rx="2.5" fill="{F}"/><rect x="38" y="24" width="14" height="25" rx="2.5" fill="{F}"/><g fill="{T}" opacity=".45"><rect x="29" y="19" width="3" height="3.500" rx="1"/><rect x="34" y="19" width="3" height="3.500" rx="1"/><rect x="29" y="27" width="3" height="3.500" rx="1"/><rect x="34" y="27" width="3" height="3.500" rx="1"/><rect x="29" y="35" width="3" height="3.500" rx="1"/><rect x="34" y="35" width="3" height="3.500" rx="1"/><rect x="16" y="35" width="3" height="3.500" rx="1"/><rect x="42" y="30" width="3" height="3.500" rx="1"/><rect x="42" y="38" width="3" height="3.500" rx="1"/></g>`,
  greet: `<rect x="22" y="28" width="22" height="20" rx="9" fill="{F}"/><rect x="22" y="16" width="5.500" height="20" rx="2.750" fill="{F}"/><rect x="28" y="13" width="5.500" height="22" rx="2.750" fill="{F}"/><rect x="34" y="14" width="5.500" height="22" rx="2.750" fill="{F}"/><rect x="40" y="18" width="5.500" height="18" rx="2.750" fill="{F}"/><rect x="13" y="32" width="5.500" height="15" rx="2.750" fill="{F}" transform="rotate(-38 16 40)"/>`,
  intro: `<rect x="12" y="18" width="40" height="28" rx="7" fill="{F}"/><circle cx="24.500" cy="29" r="4.500" fill="{T}"/><path d="M16.500 41c0-4.500 3.500-6.500 8-6.500s8 2 8 6.500z" fill="{T}"/><rect x="36" y="26" width="12" height="3.500" rx="1.750" fill="{T}" opacity=".6"/><rect x="36" y="33" width="9" height="3.500" rx="1.750" fill="{T}" opacity=".6"/>`,
  directions: `<path d="M32 12c-9 0-14 6.500-14 14 0 10 14 25 14 25s14-15 14-25c0-7.500-5-14-14-14z" fill="{F}"/><circle cx="32" cy="26" r="5.500" fill="{T}"/>`,
  hotel: `<rect x="13" y="20" width="5.500" height="28" rx="2.750" fill="{F}"/><rect x="13" y="33" width="38" height="11" rx="5" fill="{F}"/><rect x="21" y="26" width="12" height="8.500" rx="4" fill="{O}"/><rect x="45.500" y="42" width="5.500" height="6" rx="2" fill="{F}"/>`,
  health: `<path d="M26 16h12v10h10v12H38v10H26V38H16V26h10z" fill="{F}" stroke="{S}" stroke-width="3" stroke-linejoin="round"/>`,
  smalltalk: `<rect x="11" y="15" width="28" height="20" rx="9" fill="{F}"/><path d="M19 34l-4 9 11-7z" fill="{F}"/><rect x="26" y="28" width="27" height="18" rx="9" fill="{O}"/><path d="M45 45l5 8-11-6z" fill="{O}"/><circle cx="19" cy="25" r="2" fill="{T}"/><circle cx="25" cy="25" r="2" fill="{T}"/><circle cx="31" cy="25" r="2" fill="{T}"/>`,
  animals: `<ellipse cx="32" cy="40" rx="11" ry="9" fill="{F}"/><circle cx="19" cy="29" r="4.5" fill="{F}"/><circle cx="27" cy="21" r="4.8" fill="{F}"/><circle cx="37" cy="21" r="4.8" fill="{F}"/><circle cx="45" cy="29" r="4.5" fill="{F}"/>`,
  colors: `<path d="M32 14c-10 0-18 7-18 17 0 9 7 17 17 17 4 0 5-3 3-5-2-3 0-6 4-6h6c4 0 6-3 6-7 0-9-8-16-18-16z" fill="{F}"/><circle cx="23" cy="28" r="3" fill="{T}"/><circle cx="31" cy="22" r="3" fill="{T}"/><circle cx="40" cy="26" r="3" fill="{T}"/>`,
  numbers: `<rect x="15" y="15" width="34" height="34" rx="8" fill="{F}"/><circle cx="24" cy="24" r="3.2" fill="{T}"/><circle cx="40" cy="24" r="3.2" fill="{T}"/><circle cx="32" cy="32" r="3.2" fill="{T}"/><circle cx="24" cy="40" r="3.2" fill="{T}"/><circle cx="40" cy="40" r="3.2" fill="{T}"/>`,
  clothes: `<path d="M22 16l-10 7 5 9 5-3v22h20V29l5 3 5-9-10-7c-2 4-6 6-10 6s-8-2-10-6z" fill="{F}"/>`,
  verbs: `<circle cx="32" cy="32" r="18" fill="{F}"/><path d="M27 23l15 9-15 9z" fill="{T}"/>`,
  adjectives: `<path d="M32 12c2 11 6 15 18 18-12 3-16 7-18 18-2-11-6-15-18-18 12-3 16-7 18-18z" fill="{F}"/><circle cx="47" cy="17" r="3.5" fill="{F}"/>`,
  medical: `<g transform="rotate(-40 32 32)"><rect x="10" y="24" width="44" height="16" rx="8" fill="{F}"/><path d="M32 24v16" stroke="{T}" stroke-width="2.5" opacity=".5"/></g>`,
  tech: `<rect x="17" y="18" width="30" height="20" rx="4" fill="{F}"/><rect x="21" y="22" width="22" height="12" rx="2" fill="{T}" opacity=".45"/><path d="M11 42h42l-4 5H15z" fill="{F}"/>`,
  nature: `<path d="M16 46C14 28 26 14 48 14c2 22-10 34-28 34-2 0-3-1-4-2z" fill="{F}"/><path d="M18 46c8-10 14-16 22-22" stroke="{T}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".5"/>`,
  jobs: `<path d="M14 40a18 18 0 0 1 36 0z" fill="{F}"/><rect x="11" y="40" width="42" height="7" rx="3.5" fill="{F}"/><rect x="28" y="19" width="8" height="12" rx="2" fill="{T}" opacity=".45"/>`,
  hobbies: `<circle cx="32" cy="32" r="18" fill="{F}"/><path d="M32 20l8 6-3 10H27l-3-10z" fill="{T}" opacity=".7"/>`,
  money: `<circle cx="32" cy="32" r="18" fill="{F}"/><circle cx="32" cy="32" r="12" fill="none" stroke="{T}" stroke-width="2.5" opacity=".5"/><path d="M32 23v18M37 27c-1-2-9-2-9 2s9 2 9 6-8 4-10 1" stroke="{T}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  phrases: `<rect x="11" y="14" width="42" height="29" rx="10" fill="{F}"/><path d="M22 42l-4 10 13-10z" fill="{F}"/><path d="M21 25h22M21 33h13" stroke="{T}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  puzzle: `<rect x="11" y="31" width="19" height="19" rx="5.500" fill="{F}"/><rect x="34" y="31" width="19" height="19" rx="5.500" fill="{F}"/><rect x="22.500" y="12" width="19" height="19" rx="5.500" fill="{O}"/>`,
  pencil: `<g transform="rotate(45 32 32)"><rect x="25.500" y="9" width="13" height="34" rx="3.500" fill="{F}"/><path d="M25.500 43h13L32 55z" fill="{F}"/><rect x="25.500" y="14" width="13" height="6" fill="{T}" opacity=".45"/></g>`,
  speak: `<rect x="25" y="11" width="14" height="26" rx="7" fill="{F}"/><path d="M18 31c0 9 6 14 14 14s14-5 14-14M32 45v7M24 52h16" stroke="{S}" stroke-width="3.800" stroke-linecap="round" fill="none"/>`,
  bulb: `<path d="M32 11c-9 0-14 6.500-14 13 0 5.500 3.500 8.500 5.500 12v4h17v-4c2-3.500 5.500-6.500 5.500-12 0-6.500-5-13-14-13z" fill="{F}"/><rect x="25.500" y="43" width="13" height="4.500" rx="2.250" fill="{O}"/><rect x="28" y="49.500" width="8" height="4" rx="2" fill="{O}"/>`,
  "ix-crime": `<path d="M32 12l16 6v13c0 11-7 18-16 21-9-3-16-10-16-21V18z" fill="{F}"/><path d="M25 32l5 5 9-10" stroke="{T}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  "ix-media": `<rect x="11" y="19" width="42" height="28" rx="6" fill="{F}"/><rect x="16" y="24" width="32" height="18" rx="3" fill="{T}" opacity=".55"/><path d="M24 12l8 7 8-7" stroke="{S}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M24 52h16" stroke="{S}" stroke-width="3.5" stroke-linecap="round"/>`,
  "ix-globe": `<circle cx="32" cy="32" r="18" fill="{F}"/><ellipse cx="32" cy="32" rx="7.5" ry="18" fill="none" stroke="{T}" stroke-width="2.5" opacity=".6"/><path d="M14 32h36M18 22h28M18 42h28" stroke="{T}" stroke-width="2.5" opacity=".6" fill="none"/>`,
  "ix-transport": `<path d="M12 38l4-11a5 5 0 0 1 4.700-3.300h22.600A5 5 0 0 1 48 27l4 11v8H12z" fill="{F}"/><path d="M19 28h26l3 8H16z" fill="{T}" opacity=".5"/><circle cx="21" cy="46" r="5.500" fill="{T}"/><circle cx="43" cy="46" r="5.500" fill="{T}"/>`,
  "ix-culture": `<path d="M14 18h36v14c0 10-8 17-18 17S14 42 14 32z" fill="{F}"/><circle cx="25" cy="28" r="3" fill="{T}"/><circle cx="39" cy="28" r="3" fill="{T}"/><path d="M24 38c4 5 12 5 16 0" stroke="{T}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  "ix-science": `<path d="M27 12h10v14l12 21a5 5 0 0 1-4.400 7.500H19.400A5 5 0 0 1 15 47l12-21z" fill="{F}"/><path d="M21 42h22" stroke="{T}" stroke-width="3" opacity=".55"/><circle cx="29" cy="48" r="2.200" fill="{T}" opacity=".6"/><circle cx="37" cy="45" r="1.800" fill="{T}" opacity=".6"/>`,
  "ix-gov": `<path d="M32 11l22 11H10z" fill="{F}"/><rect x="15" y="26" width="6" height="19" rx="2" fill="{F}"/><rect x="29" y="26" width="6" height="19" rx="2" fill="{F}"/><rect x="43" y="26" width="6" height="19" rx="2" fill="{F}"/><rect x="10" y="48" width="44" height="6" rx="3" fill="{F}"/>`,
  "ix-sport": `<circle cx="32" cy="32" r="18" fill="{F}"/><path d="M32 14v36M14 32h36M20 19c5 6 5 20 0 26M44 19c-5 6-5 20 0 26" stroke="{T}" stroke-width="2.800" opacity=".6" fill="none"/>`,
  "ix-ageing": `<path d="M20 12h24M20 52h24" stroke="{S}" stroke-width="4" stroke-linecap="round"/><path d="M22 14h20c0 9-6 14-10 18 4 4 10 9 10 18H22c0-9 6-14 10-18-4-4-10-9-10-18z" fill="{F}"/>`,
  "ix-youth": `<path d="M26 17a6 6 0 0 1 12 0" stroke="{S}" stroke-width="3.500" fill="none"/><rect x="16" y="19" width="32" height="34" rx="11" fill="{F}"/><rect x="23" y="35" width="18" height="12" rx="4" fill="{T}" opacity=".5"/><path d="M23 29h18" stroke="{T}" stroke-width="3" opacity=".55" stroke-linecap="round"/>`,
  "ix-ads": `<path d="M12 28h10l22-12v32L22 36H12z" fill="{F}"/><rect x="22" y="38" width="8" height="12" rx="3" fill="{F}"/><path d="M50 26c3 4 3 8 0 12" stroke="{S}" stroke-width="3.500" stroke-linecap="round" fill="none"/>`,
  "lv-cefr": `<rect x="12" y="40" width="12" height="12" rx="3" fill="{F}"/><rect x="26" y="30" width="12" height="22" rx="3" fill="{F}"/><rect x="40" y="18" width="12" height="34" rx="3" fill="{F}"/>`,
  "lv-ielts": `<circle cx="32" cy="33" r="19" fill="{F}"/><circle cx="32" cy="33" r="11" fill="{T}" opacity=".5"/><circle cx="32" cy="33" r="4.500" fill="{F}"/><path d="M34 31l14-14" stroke="{S}" stroke-width="3.500" stroke-linecap="round"/>`,
};

function tile(name) {
  const [c1, c2] = TILE[name],
    id = name;
  const sh = (g) =>
    g.replace(/\{F\}/g, "rgba(0,0,0,.18)").replace(/\{S\}/g, "rgba(0,0,0,.18)").replace(/\{O\}/g, "rgba(0,0,0,.14)").replace(/\{T\}/g, "transparent");
  const main = G[name]
    .replace(/\{F\}/g, "url(#w" + id + ")")
    .replace(/\{S\}/g, "#fff")
    .replace(/\{O\}/g, "rgba(255,255,255,.82)")
    .replace(/\{T\}/g, c2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"><defs>
<linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<linearGradient id="w${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E9E4FF"/></linearGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE66D"/><stop offset="1" stop-color="#FFB020"/></linearGradient>
</defs>
<rect x="4" y="8" width="56" height="52" rx="18" fill="${c2}" opacity=".55"/>
<rect x="4" y="4" width="56" height="52" rx="18" fill="url(#b${id})"/>
<ellipse cx="26" cy="13" rx="17" ry="6.500" fill="#fff" opacity=".38"/>
<g transform="translate(0 2.500)">${sh(G[name])}</g>
<g>${main}</g>
</svg>
`;
}
/* icon giao diện không có ô nền (bare): tự mang gradient + bóng đổ */
function bare(id, defs, body, shadow) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"><defs>${defs}</defs>
<g transform="translate(0 3)" opacity=".28" fill="#1B1442" stroke="#1B1442">${shadow || ""}</g>
${body}
</svg>
`;
}
const lg = (id, a, b) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const gloss = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".45"/>`;
const SPK = `<path d="M10 25h11l13-10v34L21 39H10z"/>`,
  HEART = `<path d="M32 54S10 41 10 25a11 11 0 0 1 22-3 11 11 0 0 1 22 3c0 16-22 29-22 29z"/>`;
const STAR = `<path d="M32 7l7.700 16.300 17.800 2.200-13.100 12.300 3.400 17.700L32 46.600 16.200 55.500l3.400-17.700L6.500 25.500l17.800-2.200z"/>`;
const BARE = {
  speaker: bare(
    "sp",
    lg("sp", "#8EC1FF", "#3B7BF0"),
    `<path d="M10 25h11l13-10v34L21 39H10z" fill="url(#sp)"/><path d="M41 24c5 5 5 11 0 16M47 17c9 9 9 21 0 30" stroke="#3B7BF0" stroke-width="4.500" stroke-linecap="round" fill="none"/>${gloss(24, 24, 8, 3)}`,
    SPK + `<path d="M41 24c5 5 5 11 0 16M47 17c9 9 9 21 0 30" stroke-width="4.500" stroke-linecap="round" fill="none"/>`,
  ),
  mic: bare(
    "mi",
    lg("mi", "#C2A8FF", "#6A48F0"),
    `<rect x="23" y="8" width="18" height="30" rx="9" fill="url(#mi)"/><path d="M16 29c0 11 7 17 16 17s16-6 16-17M32 46v8M24 54h16" stroke="#6A48F0" stroke-width="4.500" stroke-linecap="round" fill="none"/>${gloss(29, 15, 4, 5)}`,
    `<rect x="23" y="8" width="18" height="30" rx="9"/><path d="M16 29c0 11 7 17 16 17s16-6 16-17M32 46v8M24 54h16" stroke-width="4.500" stroke-linecap="round" fill="none"/>`,
  ),
  heart: bare(
    "he",
    lg("he", "#FF8FA8", "#E5484D"),
    `<g fill="url(#he)">${HEART}</g>${gloss(20, 22, 6, 3.5).replace("<ellipse", '<ellipse transform="rotate(-30 20 22)"')}`,
    HEART,
  ),
  "heart-off": bare(
    "hf",
    lg("hf", "#EDEBF5", "#BFBBD2"),
    `<g fill="url(#hf)">${HEART}</g>${gloss(20, 22, 6, 3.5).replace("<ellipse", '<ellipse transform="rotate(-30 20 22)"')}`,
    HEART,
  ),
  fire: bare(
    "fi",
    lg("fi", "#FFD35A", "#FF5A1F"),
    `<path d="M32 6c2 11 15 15 15 30a15 15 0 0 1-30 0c0-6 3-11 7-14 0 5 3 8 5 8 0-8-1-15 3-24z" fill="url(#fi)"/><path d="M32 28c1 6 8 8 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 2 4 3 4z" fill="#FFE98A"/>`,
    `<path d="M32 6c2 11 15 15 15 30a15 15 0 0 1-30 0c0-6 3-11 7-14 0 5 3 8 5 8 0-8-1-15 3-24z"/>`,
  ),
  bolt: bare(
    "bo",
    lg("bo", "#FFF27D", "#FFA41F"),
    `<path d="M37 5L14 36h14l-4 23 26-33H35z" fill="url(#bo)" stroke="#FFA41F" stroke-width="2" stroke-linejoin="round"/>`,
    `<path d="M37 5L14 36h14l-4 23 26-33H35z" stroke-width="2" stroke-linejoin="round"/>`,
  ),
  trophy: bare(
    "tr",
    lg("tr", "#FFE27A", "#F5A300"),
    `<path d="M20 11h24v14a12 12 0 0 1-24 0z" fill="url(#tr)"/><path d="M20 16h-8c0 9 5 13 10 13M44 16h8c0 9-5 13-10 13" stroke="#F5A300" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="28.500" y="36" width="7" height="9" fill="#F5A300"/><rect x="21" y="45" width="22" height="8" rx="3.500" fill="url(#tr)"/>${gloss(27, 17, 3.5, 6)}`,
    `<path d="M20 11h24v14a12 12 0 0 1-24 0z"/><rect x="21" y="45" width="22" height="8" rx="3.500"/>`,
  ),
  cards: bare(
    "ca",
    lg("ca", "#C2A8FF", "#6A48F0") + lg("cb", "#FFFFFF", "#E4DEFF"),
    `<rect x="10" y="14" width="30" height="38" rx="7" fill="url(#ca)" transform="rotate(-10 25 33)"/><rect x="22" y="12" width="30" height="38" rx="7" fill="url(#cb)" transform="rotate(8 37 31)"/><path d="M37 24l3 6 6.500 1-4.700 4.500 1.100 6.500-5.900-3-5.900 3 1.100-6.500-4.700-4.500 6.500-1z" fill="#FFB020" transform="translate(-1 -3) scale(.9)"/>`,
    `<rect x="22" y="12" width="30" height="38" rx="7" transform="rotate(8 37 31)"/>`,
  ),
  star: bare("st", lg("st", "#FFE47A", "#FFA41F"), `<g fill="url(#st)" stroke="#FFA41F" stroke-width="2" stroke-linejoin="round">${STAR}</g>`, STAR),
  "star-off": bare(
    "so",
    lg("so", "#EDEBF5", "#C9C5DA"),
    `<g fill="url(#so)" stroke="#C9C5DA" stroke-width="2" stroke-linejoin="round">${STAR}</g>`,
    STAR,
  ),
  check: bare(
    "ck",
    lg("ck", "#7CE8A6", "#1FB864"),
    `<circle cx="32" cy="32" r="24" fill="url(#ck)"/><path d="M21 33l8 8 15-17" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${gloss(26, 18, 11, 5)}`,
    `<circle cx="32" cy="32" r="24"/>`,
  ),
  notebook: bare(
    "nb",
    lg("nb", "#FF8FA8", "#E5484D"),
    `<g fill="url(#nb)">${HEART}</g>${gloss(20, 22, 6, 3.5).replace("<ellipse", '<ellipse transform="rotate(-30 20 22)"')}`,
    HEART,
  ),
};
/* Bộ glyph đơn sắc (trắng, nét dày 5, đầu tròn) cho các nút trên nền gradient: màn gọi của Học thử. Tô màu bằng CSS (nền nút), không có gradient/bóng. */
const GL = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>\n`;
const GLYPH = {
  "g-mic": GL('<rect x="24" y="9" width="16" height="28" rx="8"/><path d="M16 30c0 10 7 17 16 17s16-7 16-17M32 47v9M24 56h16"/>'),
  "g-chat": GL('<path d="M13 14h38a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H31l-12 10V44h-6a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z"/><path d="M22 25h20M22 34h11"/>'),
  "g-speaker": GL('<path d="M10 24h10l14-11v38L20 40H10z"/><path d="M43 23c4 5 4 13 0 18M50 16c8 9 8 23 0 32"/>'),
  "g-mute": GL('<path d="M10 24h10l14-11v38L20 40H10z"/><path d="M43 24l14 16M57 24L43 40"/>'),
  "g-bulb": GL('<path d="M32 8a16 16 0 0 0-9 29c2 2 3 4 3 7h12c0-3 1-5 3-7A16 16 0 0 0 32 8z"/><path d="M26 52h12M28 58h8"/>'),
  "g-speed": GL('<path d="M10 46a22 22 0 1 1 44 0"/><path d="M32 46l10-14"/>'),
  "g-scene": GL('<path d="M12 22h34M38 12l10 10-10 10M52 42H18M26 32l-10 10 10 10"/>'),
  "g-stop": GL('<rect x="16" y="16" width="32" height="32" rx="7"/>'),
};
let n = 0;
Object.keys(GLYPH).forEach((k) => {
  fs.writeFileSync(path.join(OUT, k + ".svg"), GLYPH[k]);
  n++;
});
Object.keys(TILE).forEach((k) => {
  fs.writeFileSync(path.join(OUT, k + ".svg"), tile(k));
  n++;
});
Object.keys(BARE).forEach((k) => {
  fs.writeFileSync(path.join(OUT, k + ".svg"), BARE[k]);
  n++;
});
console.log("✓ " + n + " icon SVG 3D mềm ->", path.relative(path.join(__dirname, "..", ".."), OUT));
