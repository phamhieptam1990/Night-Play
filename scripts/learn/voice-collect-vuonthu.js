/* P2b Vườn Thú (learn/vuon-thu, tiếng Việt): lời cố định + mẫu câu × tên thú con (30 tên) + tên loài lai. Câu "A và B ghép thành …", tên + từ chủ đề, câu hỏi Qbank: giữ giọng máy.
   Chạy: node scripts/learn/voice-collect-vuonthu.js → shared/audio/voice/danh-sach-vuonthu.csv */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { collector } = require("./voice-csv.js");
const c = collector("vuonthu"), sb = { Math, Object, Array, String, JSON, Number, parseInt };
sb.window = sb; sb.V = {}; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../../learn/vuon-thu/js/egg-data.js"), "utf8").replace(/\}\)\(window\.[A-Za-z]+[^;]*;?\s*$/, "})(V);"), sb, { filename: "egg-data.js" });
const V = sb.V, add = t => c.addFixed("vi", t);
const names = [].concat(...Object.values(V.NAMES)), kinds = Object.values(V.KIND);
["Quà hôm nay!", "Ấp một quả trứng trước để có bạn thú chơi nhé!", "Tuyệt!"].concat(V.PERS.map(p => p.say)).forEach(add);
names.forEach(n => { add(n); add(n + " sạch bong rồi!"); add(n + " ăn ngon quá!"); add("Tìm thấy " + n + " rồi!"); add("Hết chuyện rồi, chúc " + n + " ngủ ngon"); });
kinds.forEach(a => kinds.forEach(b => add(a + "-" + b)));
console.log(names.length + " tên, " + kinds.length + " loài");
c.write("danh-sach-vuonthu.csv");
/* "A và B ghép thành <loài>-<loài>": mọi cặp tên thú khác loài (khoá lai = hai loài xếp ABC, như V.hyKey) → tệp riêng để sinh riêng */
const g = collector("vuonthu-ghep"), arts = Object.keys(V.NAMES);
arts.forEach(a => arts.forEach(b => { if (a === b) return; const k = [a, b].sort(); const hy = V.KIND[k[0]] + "-" + V.KIND[k[1]];
  V.NAMES[a].forEach(x => V.NAMES[b].forEach(y => g.addFixed("vi", x + " và " + y + " ghép thành " + hy))); }));
g.write("danh-sach-vuonthu-ghep.csv");
