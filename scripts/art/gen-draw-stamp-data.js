/* Sinh shared/art/garden/house/draw-stamps-data.js: nhúng mọi tem của game vẽ thành data URI (DrawStampData[src]) để vẽ lên canvas KHÔNG bị "tainted"
   (nếu không, toDataURL báo SecurityError và không lưu được tranh). Chạy lại sau khi đổi tem: node scripts/art/gen-draw-stamp-data.js */
"use strict";
const fs = require("fs"), path = require("path");
const G = path.join(__dirname, "../../shared/art/garden"), H = path.join(G, "house");
global.window = {}; require(path.join(H, "draw-stamps.js"));
const out = {};
window.DrawStamps.GROUPS.forEach(g => g.list.forEach(s => {
  const svg = fs.readFileSync(path.join(G, s.src), "utf8").replace(/\s+/g, " ").trim();
  out[s.src] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg).replace(/'/g, "%27");
}));
fs.writeFileSync(path.join(H, "draw-stamps-data.js"), "/* TỆP SINH TỰ ĐỘNG bởi scripts/art/gen-draw-stamp-data.js — đừng sửa tay. */\nwindow.DrawStampData = " + JSON.stringify(out) + ";\n");
console.log("✓ " + Object.keys(out).length + " tem nhúng");
