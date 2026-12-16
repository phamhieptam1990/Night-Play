/* Sinh icon 3D mềm cho MENU LINH VẬT mobile -> landing/ngoaingu/assets/icons/menu-<tên>.svg (SINH TỰ ĐỘNG, không sửa tay).
   Cùng kiểu bộ icon chủ đề (gen-icons.js): ô bo tròn gradient 2 điểm dừng + gloss + bóng đổ lệch xuống; chỉ path/circle/ellipse/rect + linearGradient.
   Dùng: node scripts/ngoaingu/gen-icons-menu.js  (nạp bằng <img> trong js/m-nav.js) */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "..", "landing", "ngoaingu", "assets", "icons");
const TILE = {
  learn: ["#8AB2FF", "#3F5FE0"], practice: ["#C2A8FF", "#6A48F0"], situations: ["#FF9DBB", "#E94F85"], plan: ["#FFB65C", "#FF7A2F"],
  vocab: ["#86E8AC", "#22B866"], tools: ["#A9B8D6", "#5F7099"], listen: ["#84E6CC", "#25B896"], read: ["#FFE27A", "#F0A020"],
  placement: ["#79D6FF", "#2A8FC8"], me: ["#FF9A9A", "#E5484D"], ai: ["#E58CFF", "#A93DE0"], search: ["#A6AEFF", "#5463F0"],
};
/* {F} tô trắng (gradient kem), {S} nét trắng, {T} màu đậm của ô (khoét), {O} trắng mờ */
const G = {
  learn: `<path d="M32 15L9 27l23 12 23-12z" fill="{F}"/><path d="M18 34v9c0 4 6.500 7 14 7s14-3 14-7v-9l-14 7z" fill="{O}"/><path d="M53 28v15" stroke="{S}" stroke-width="3.500" stroke-linecap="round" fill="none"/><circle cx="53" cy="45" r="3" fill="{F}"/>`,
  practice: `<rect x="24" y="10" width="16" height="28" rx="8" fill="{F}"/><path d="M17 31c0 9 6.500 15 15 15s15-6 15-15M32 46v7M24 53h16" stroke="{S}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  situations: `<rect x="10" y="14" width="44" height="30" rx="11" fill="{F}"/><path d="M21 43l-5 11 15-11z" fill="{F}"/><circle cx="23" cy="29" r="3.200" fill="{T}"/><circle cx="32" cy="29" r="3.200" fill="{T}"/><circle cx="41" cy="29" r="3.200" fill="{T}"/>`,
  plan: `<path d="M19 12v42" stroke="{S}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M22 14h28l-6 10 6 10H22z" fill="{F}"/>`,
  vocab: `<rect x="10" y="17" width="30" height="34" rx="8" fill="{O}" transform="rotate(-9 25 34)"/><rect x="22" y="13" width="30" height="36" rx="8" fill="{F}" transform="rotate(7 37 31)"/><path d="M31 27h14M31 35h9" stroke="{T}" stroke-width="3.500" stroke-linecap="round" fill="none" transform="rotate(7 37 31)"/>`,
  tools: `<g transform="rotate(45 32 32)"><rect x="28" y="26" width="8" height="28" rx="4" fill="{F}"/><circle cx="32" cy="20" r="11" fill="{F}"/><rect x="28.500" y="6" width="7" height="14" rx="1.500" fill="{T}"/></g>`,
  listen: `<path d="M15 38v-6a17 17 0 0 1 34 0v6" stroke="{S}" stroke-width="4.500" stroke-linecap="round" fill="none"/><rect x="10" y="34" width="12" height="18" rx="5.500" fill="{F}"/><rect x="42" y="34" width="12" height="18" rx="5.500" fill="{F}"/>`,
  read: `<path d="M32 20c-5-3-12-3-19-1v28c7-2 14-2 19 1z" fill="{F}"/><path d="M32 20c5-3 12-3 19-1v28c-7-2-14-2-19 1z" fill="{F}"/><path d="M32 21v27" stroke="{T}" stroke-width="2" opacity=".55"/><path d="M19 27c3-.8 6-.8 9 0M19 34c3-.8 6-.8 9 0M36 27c3-.8 6-.8 9 0M36 34c3-.8 6-.8 9 0" stroke="{T}" stroke-width="2.500" stroke-linecap="round" fill="none" opacity=".5"/>`,
  placement: `<rect x="14" y="15" width="36" height="39" rx="8" fill="{F}"/><rect x="22" y="9" width="20" height="11" rx="4.500" fill="{T}"/><path d="M23 35l6.500 6.500L42 28" stroke="{T}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  me: `<circle cx="32" cy="22" r="9" fill="{F}"/><path d="M14 49c0-9 8-14 18-14s18 5 18 14c0 2-1.500 3.500-3.500 3.500h-29C15.500 52.500 14 51 14 49z" fill="{F}"/>`,
  ai: `<path d="M27 11c2 11 7 17 18 19-11 2-16 8-18 19-2-11-7-17-18-19 11-2 16-8 18-19z" fill="{F}"/><path d="M48 33c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8z" fill="{O}"/><circle cx="47" cy="16" r="3.500" fill="{O}"/>`,
  search: `<circle cx="27" cy="27" r="14" fill="{O}" stroke="{S}" stroke-width="5.500"/><path d="M38 38l14 14" stroke="{S}" stroke-width="7" stroke-linecap="round"/>`,
};
function tile(name) {
  const [c1, c2] = TILE[name], id = name;
  const sh = (g) => g.replace(/\{F\}/g, "rgba(0,0,0,.18)").replace(/\{S\}/g, "rgba(0,0,0,.18)").replace(/\{O\}/g, "rgba(0,0,0,.14)").replace(/\{T\}/g, "transparent");
  const main = G[name].replace(/\{F\}/g, "url(#w" + id + ")").replace(/\{S\}/g, "#fff").replace(/\{O\}/g, "rgba(255,255,255,.82)").replace(/\{T\}/g, c2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"><defs>
<linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<linearGradient id="w${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E9E4FF"/></linearGradient>
</defs>
<rect x="4" y="8" width="56" height="52" rx="18" fill="${c2}" opacity=".55"/>
<rect x="4" y="4" width="56" height="52" rx="18" fill="url(#b${id})"/>
<ellipse cx="26" cy="13" rx="17" ry="6.500" fill="#fff" opacity=".38"/>
<g transform="translate(0 2.500)">${sh(G[name])}</g>
<g>${main}</g>
</svg>
`;
}
Object.keys(TILE).forEach((k) => fs.writeFileSync(path.join(OUT, "menu-" + k + ".svg"), tile(k)));
console.log("✓ " + Object.keys(TILE).length + " icon menu 3D ->", path.relative(path.join(__dirname, "..", ".."), OUT));
