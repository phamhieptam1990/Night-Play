#!/usr/bin/env node
/* Sinh landing/ngoaingu/data/course/<lang>/<level>.json (nén) + index.json từ src/<lang>/<level>.js. */
const fs = require("fs");
const path = require("path");
const SRC = path.join(__dirname, "src");
const OUT = path.join(__dirname, "../../../landing/ngoaingu/data/course");
const LANGS = ["en", "ja", "ko"], LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const index = { langs: {} };
for (const lang of LANGS) {
  const levels = {};
  for (const lv of LEVELS) {
    const f = path.join(SRC, lang, lv.toLowerCase() + ".js");
    if (!fs.existsSync(f)) { levels[lv] = { soon: true }; continue; }
    const course = require(f);
    const rel = `${lang}/${lv.toLowerCase()}.json`;
    fs.mkdirSync(path.join(OUT, lang), { recursive: true });
    fs.writeFileSync(path.join(OUT, rel), JSON.stringify(course));
    levels[lv] = { units: course.units.length, review: course.review, file: "/ngoaingu/data/course/" + rel };
    console.log("✓", rel, course.units.length, "chương");
  }
  /* khoá luyện thi: src/<lang>/prep-<id>.js -> <lang>/prep-<id>.json; index.langs.<lang>.prep.<id> */
  const prep = {};
  const dir = path.join(SRC, lang);
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(x => /^prep-[a-z]+\.js$/.test(x)).sort() : []) {
    const id = f.slice(5, -3), course = require(path.join(dir, f));
    const rel = `${lang}/prep-${id}.json`;
    fs.writeFileSync(path.join(OUT, rel), JSON.stringify(course));
    prep[id] = { title: course.title, units: course.units.length, review: course.review, note: course.note, file: "/ngoaingu/data/course/" + rel };
    console.log("✓", rel, course.units.length, "chương (luyện thi)");
  }
  index.langs[lang] = Object.keys(prep).length ? { levels, prep } : { levels };
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index));
console.log("✓ index.json");
