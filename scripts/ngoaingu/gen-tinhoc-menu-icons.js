/* Sinh icon "ô màu" cho menu ☰ của Tin học (landing/tinhoc/engine/img/menu/*.svg, 64x64, cùng phong cách ô bo tròn + bóng + vạch sáng của /ngoaingu/assets/icons) từ glyph Tabler (MIT).
   Chạy: TABLER_DIR=<node_modules/@tabler/icons> node scripts/ngoaingu/gen-tinhoc-menu-icons.js. Thêm icon: thêm một dòng vào ICONS (tên tệp, glyph Tabler, màu sáng, màu tối). KHÔNG sửa tay tệp svg sinh ra. */
const fs = require("fs"), path = require("path");
const dir = process.env.TABLER_DIR; if (!dir) { console.error("Thiếu TABLER_DIR"); process.exit(2); }
const out = path.join(__dirname, "..", "..", "landing", "tinhoc", "engine", "img", "menu");
const ICONS = {
  theme: ["sun", "#FFD166", "#F59E0B"], focus: ["focus-2", "#5EE6D8", "#14A394"], buddy: ["mood-smile", "#B79BFF", "#6D4DFF"],
  fontsize: ["text-size", "#7DD3FC", "#2563EB"], age: ["school", "#FDBA74", "#EA580C"], settings: ["settings", "#A5B4FC", "#4F46E5"],
  classes: ["layout-grid", "#67E8F9", "#0891B2"], hocvui: ["puzzle", "#86EFAC", "#16A34A"], lang: ["world", "#F9A8D4", "#DB2777"],
  lab: ["cube", "#7DD3FC", "#0284C7"], play: ["player-play", "#FDE68A", "#D97706"], book: ["book", "#C4B5FD", "#7C3AED"], palette: ["palette", "#F9A8D4", "#E11D48"],
  chat: ["message-circle", "#99F6E4", "#0D9488"], easy: ["eye", "#BEF264", "#65A30D"],
};
fs.mkdirSync(out, { recursive: true });
for (const [name, [glyph, c1, c2]] of Object.entries(ICONS)) {
  const g = fs.readFileSync(path.join(dir, "icons", "outline", glyph + ".svg"), "utf8").replace(/^[\s\S]*?>\s*(?=<path)/, "").replace(/<\/svg>\s*$/, "").replace(/<path stroke="none"[^>]*\/>\s*/, "").replace(/\s+/g, " ").trim();
  /* 3D mềm: ô gradient + bóng đáy + vạch sáng; hình trắng NÉT DÀY bo tròn, có bóng đổ xuống và viền sáng phía trên (cùng ngôn ngữ /ngoaingu/assets/icons) */
  const tf = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"><defs>
<linearGradient id="b${name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<linearGradient id="w${name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EDE9FE"/></linearGradient>
<radialGradient id="g${name}" cx=".3" cy=".15" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect x="4" y="9" width="56" height="52" rx="18" fill="${c2}" opacity=".6"/>
<rect x="4" y="4" width="56" height="52" rx="18" fill="url(#b${name})"/>
<rect x="4" y="4" width="56" height="52" rx="18" fill="url(#g${name})"/>
<ellipse cx="26" cy="13" rx="17" ry="6.5" fill="#fff" opacity=".35"/>
<g ${tf} stroke="rgba(0,0,0,.22)" stroke-width="3.2" transform="translate(15.5 16.3) scale(1.38)">${g}</g>
<g ${tf} stroke="url(#w${name})" stroke-width="3" transform="translate(15.5 13.5) scale(1.38)">${g}</g>
</svg>\n`;
  fs.writeFileSync(path.join(out, name + ".svg"), svg);
}
console.log("ok", Object.keys(ICONS).length, "icon menu");
