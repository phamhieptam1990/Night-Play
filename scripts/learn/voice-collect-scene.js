/* P2c: lời nhân vật trong CẢNH TRUYỆN (learn/story/scene/js/strings.js: ASK/GOOD/OOPS/SHOW cặp [vi, en]) + lời đề tô chữ lớp 1 ("Tô theo chữ cái o")
   → shared/audio/voice/danh-sach-canh.csv. Chạy: node scripts/learn/voice-collect-scene.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { collector } = require("./voice-csv.js");
const c = collector("canh"), sb = { StoryCore: { vi: true } }; sb.window = sb; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../../learn/story/scene/js/strings.js"), "utf8"), sb);
const T = sb.SceneT; let n = 0;
for (const grp of [T.GOOD, T.OOPS, T.SHOW, ...Object.values(T.ASK)]) for (const [vi, en] of grp) { c.addFixed("vi", vi); c.addFixed("en", en); n += 2; }
const TRACE = fs.readFileSync(path.join(__dirname, "../../learn/content/qtypes/gen-lang.js"), "utf8").match(/var TRACE = \[([^\]]*)\]/)[1].match(/"(.)"/g).map(s => s[1]);
for (const ch of TRACE) { c.addFixed("vi", "Tô theo chữ cái " + ch); c.addFixed("en", "Trace the letter " + ch); n += 2; }
console.log(n + " câu cảnh truyện"); c.write("danh-sach-canh.csv");
