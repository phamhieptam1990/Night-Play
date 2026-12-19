/* Sinh landing/tinhoc/js/th-icons.js (icon UI của Tin học 10) từ Tabler Icons (MIT, outline) và chép LICENSE.
   Chạy: TABLER_DIR=<thư mục node_modules/@tabler/icons> node scripts/ngoaingu/gen-tinhoc-icons.js   (npm i @tabler/icons vào thư mục tạm, không đưa vào repo).
   Thêm icon: thêm một dòng vào MAP (tên dùng trong code → tên tệp Tabler). KHÔNG sửa tay th-icons.js. */
const fs = require("fs"), path = require("path");
const dir = process.env.TABLER_DIR; if (!dir) { console.error("Thiếu TABLER_DIR"); process.exit(2); }
const out = path.join(__dirname, "..", "..", "landing", "tinhoc", "engine");
const MAP = { back: "chevron-left", next: "chevron-right", chev: "chevron-down", check: "check", cross: "x", reset: "rotate", play: "player-play", step: "player-track-next",
  bulb: "bulb", lock: "lock", book: "book", plus: "plus", cube: "cube", cubeoff: "cube-off", vol: "volume", voloff: "volume-off",
  palette: "palette", settings: "settings", school: "school", home: "home", focus: "focus-2", grid: "layout-grid", trophy: "trophy", rocket: "rocket",
  shield: "shield-lock", file: "file-text", mail: "mail", gamepad: "device-gamepad-2", lang: "language", menu: "menu-2", dots: "dots" };
const ver = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).version, res = {};
for (const [k, f] of Object.entries(MAP)) {
  const svg = fs.readFileSync(path.join(dir, "icons", "outline", f + ".svg"), "utf8");
  res[k] = svg.replace(/^[\s\S]*?>\s*(?=<path)/, "").replace(/<\/svg>\s*$/, "").replace(/<path stroke="none"[^>]*\/>\s*/, "").replace(/\s+/g, " ").trim();
}
fs.writeFileSync(path.join(out, "js", "th-icons.js"), `/* SINH TỰ ĐỘNG bởi scripts/ngoaingu/gen-tinhoc-icons.js — Tabler Icons ${ver} (MIT), xem img/tabler/LICENSE. Không sửa tay. */\nwindow.TH_ICONS = ${JSON.stringify(res, null, 1)};\n`);
fs.mkdirSync(path.join(out, "img", "tabler"), { recursive: true });
fs.copyFileSync(path.join(dir, "LICENSE"), path.join(out, "img", "tabler", "LICENSE"));
fs.writeFileSync(path.join(out, "img", "NOTICE.md"), `# Nguồn icon/hình của Tin học 10

- **Tabler Icons ${ver}** (https://tabler.io/icons, MIT, © Paweł Kuna): icon UI nét outline, gom vào \`js/th-icons.js\` (sinh bởi \`scripts/ngoaingu/gen-tinhoc-icons.js\`). Giấy phép: \`tabler/LICENSE\`.
- **Fluent Emoji 3D** (https://github.com/microsoft/fluentui-emoji, MIT, © Microsoft Corporation): icon chủ đề ở phòng Lab, thư mục \`fluent/\` (bản 3D PNG 256px: laptop, globe_with_meridians, shield, artist_palette, snake, briefcase). Giấy phép: \`fluent/LICENSE\`.
- Hình minh họa còn lại (widget, vật thể) tự vẽ SVG.
`);
console.log("ok", Object.keys(res).length, "icon, Tabler", ver);
