/* P2a: lời kể bản đồ truyện (learn/story/data/<môn>-g<lớp>.js: intro/fork/learn/test/end/title… dạng {vi, en}) + câu linh vật khi bé chạm (stage.js)
   → shared/audio/voice/danh-sach-truyen.csv. Giọng đọc theo learn/story/js/voice-ui.js: Voice.speak(text, môn, ngôn ngữ giao diện).
   Chạy: node scripts/learn/voice-collect-story.js */
"use strict";
const fs = require("fs"), path = require("path");
const { collector } = require("./voice-csv.js");
const dir = path.join(__dirname, "../../learn/story/data"), c = collector("truyen");
global.window = global;   /* tệp dữ liệu ghi vào window.LearnStories */
const stories = {};
for (const f of fs.readdirSync(dir).filter(x => /^(toan|tviet|tanh)-g\d\.js$/.test(x)).sort()) {
  const subj = f.split("-")[0]; delete global.LearnStories; require(path.join(dir, f));
  for (const [id, s] of Object.entries(global.LearnStories || {})) stories[id] = { subj, s };
}
let n = 0;
for (const { subj, s } of Object.values(stories)) for (const [k, v] of Object.entries(s)) {
  if (k === "nodes" || !v || typeof v !== "object") continue;                    /* tên nút trên bản đồ chỉ để hiển thị */
  for (const ui of ["vi", "en"]) if (typeof v[ui] === "string") { c.addUi(v[ui], ui, subj); n++; }
}
/* câu linh vật khi bé chạm (learn/story/js/stage.js): đọc bằng Voice.say, ngôn ngữ = tanh ? en : giao diện */
const LINES = { tanh: ["Hello!", "Hi!", "Let's go!", "Tap the big button!", "You can do it!"],
  en: ["Hello!", "Let us go together!", "You are great!", "Tap the big button!", "What shall we learn today?"],
  vi: ["Chào em!", "Mình đi cùng nhau nhé!", "Em giỏi lắm!", "Chạm nút tròn to để đi nào!", "Hôm nay mình học gì nhỉ?"] };
for (const t of LINES.tanh) c.addFixed("en", t); for (const t of LINES.en) c.addFixed("en", t); for (const t of LINES.vi) c.addFixed("vi", t);
console.log(Object.keys(stories).length + " bản đồ truyện, " + n + " lời kể");
c.write("danh-sach-truyen.csv");
