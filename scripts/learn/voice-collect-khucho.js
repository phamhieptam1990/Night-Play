/* P2b Khu Chợ (learn/khu-cho, môn Tiếng Anh): tên món, lời bán hàng cố định, đơn MỘT món (mọi lớp × số lượng × mẫu câu), lời hướng dẫn công thức bếp (8 món × 5 bậc).
   Đơn nhiều món / câu hỏi Qbank ngẫu nhiên: giữ giọng máy (hoặc clip P1/P3 nếu trùng). Chạy: node scripts/learn/voice-collect-khucho.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { collector } = require("./voice-csv.js");
const dir = path.join(__dirname, "../../learn/khu-cho/js"), c = collector("khucho");
const store = {}, sb = { console, Math, Object, Array, String, JSON, Date, Number, parseInt, parseFloat, setTimeout: () => 0, clearTimeout() {},
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, appendChild() {} }) },
  navigator: {}, location: { search: "", href: "" } };
sb.window = sb; sb.KC = {}; vm.createContext(sb);
const load = f => vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), sb, { filename: f });
load("70-store.js"); sb.KC.curGrade = () => 1; load("79-recipes.js"); load("72-order.js");
const KC = sb.KC, add = t => c.addFixed("en", t);
KC.MENU.forEach(m => add(m[2]));
["Here is your daily gift!", "Thank you very much!", "No, sorry.", "Sure! Here you are.", "Great!", "Yes!", "Together?", "Listen carefully!", "Yes! This is the"].forEach(add);
for (let l = 1; l <= 6; l++) add("Your shop is level " + l + "!");
let orders = 0;
for (let g = 1; g <= 5; g++) {
  KC.curGrade = () => g;
  for (let lv = 1; lv <= 5; lv++) for (let i = 0; i < 1500; i++) {               /* lấy mẫu đơn thật: giữ đơn MỘT món, và ghép "No, sorry. <đơn>" */
    const o = KC.makeOrder(lv); if (Object.keys(o.items).length === 1) { add(o.text); add("No, sorry. " + o.text); orders++; }
  }
  for (const id of Object.keys(KC.RECIPES)) for (let t = 1; t <= 5; t++) {
    const r = KC.recipe(id, t); add(r.say); r.steps.forEach(s => add(KC.stepText(s)));
    add("Yummy! Your " + r.name.toLowerCase() + " is ready!");
  }
}
console.log("đơn một món lấy mẫu: " + orders);
c.write("danh-sach-khucho.csv");
