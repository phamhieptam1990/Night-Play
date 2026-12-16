#!/usr/bin/env node
/* Sinh landing/ngoaingu/data/practice/en/{listen,read}-<level>.json + placement.json từ src/en/*.js. */
const fs = require("fs");
const path = require("path");
const SRC = path.join(__dirname, "src/en");
const OUT = path.join(__dirname, "../../../landing/ngoaingu/data/practice/en");
fs.mkdirSync(OUT, { recursive: true });
for (const lv of ["a1", "a2", "b1", "b2"]) {
  for (const kind of ["listen", "read"]) {
    const f = path.join(SRC, `${lv}-${kind}.js`);
    if (!fs.existsSync(f)) continue;
    const arr = require(f);
    fs.writeFileSync(path.join(OUT, `${kind}-${lv}.json`), JSON.stringify(arr));
    console.log("✓", `${kind}-${lv}.json`, arr.length, "bài");
  }
}
const pf = path.join(SRC, "placement.js");
if (fs.existsSync(pf)) {
  const arr = require(pf);
  fs.writeFileSync(path.join(OUT, "placement.json"), JSON.stringify(arr));
  console.log("✓ placement.json", arr.length, "câu");
}
