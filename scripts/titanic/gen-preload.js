#!/usr/bin/env node
/* Chèn <link rel=modulepreload> cho đồ thị import tĩnh của tt-main.js + tt-scene.js + tt-nav.js (+ three) vào landing/titanic/index.html (giữa 2 dấu mốc),
   để trình duyệt tải song song thay vì từng tầng import (mỗi tầng ≈ 1 RTT: trên 4G chậm 150 ms × ~8 tầng). Chạy: node scripts/titanic/gen-preload.js */
"use strict";
const fs = require("fs"), path = require("path");
const T = path.join(__dirname, "..", "..", "landing", "titanic"), IDX = path.join(T, "index.html"), seen = new Set();
const walk = (rel) => {
  if (seen.has(rel)) return; seen.add(rel); const f = path.join(T, rel); if (!fs.existsSync(f)) return;
  for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|[;\n}])\s*(?:import|export)\s[^'"\n]*?from\s*['"](\.[^'"]+)['"]|^\s*import\s*['"](\.[^'"]+)['"]/gm)) walk(path.normalize(path.join(path.dirname(rel), m[1] || m[2])));
};
["js/tt-main.js", "js/tt-scene.js", "js/tt-nav.js"].forEach(walk);
const list = [...seen].filter((r) => r.startsWith("js/") && !/tt-int-/.test(r)).sort(), BEGIN = "<!--preload:begin-->", END = "<!--preload:end-->";
const block = BEGIN + '<link rel="modulepreload" href="../vu-tru/lib/three.module.min.js">' + list.map((r) => '<link rel="modulepreload" href="' + r + '">').join("") + END;
let html = fs.readFileSync(IDX, "utf8");
html = html.includes(BEGIN) ? html.replace(new RegExp(BEGIN + "[\\s\\S]*?" + END), block) : html.replace('<script type="importmap">', block + '\n<script type="importmap">');
fs.writeFileSync(IDX, html); console.log("modulepreload:", list.length + 1, "tệp");
