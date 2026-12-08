"use strict";
/* Liệt kê mọi cụm mustUse của khoá ja/ko (từ data/course/<lang>/*.json). Chạy: node scripts/ngoaingu/list-mustuse.js [ja|ko] */
const fs = require("fs"), path = require("path");
const lang = process.argv[2] || "ja", dir = path.join(__dirname, "../../landing/ngoaingu/data/course", lang);
const set = new Set();
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")))
  for (const u of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).units || [])
    for (const l of u.lessons) if (l.type === "ai") (l.mustUse || []).forEach((p) => set.add(p));
console.log([...set].join("\n"));
