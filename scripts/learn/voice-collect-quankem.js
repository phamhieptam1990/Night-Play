/* P2b Quán Kem (learn/quan-kem): lời tĩnh (D.say.*, bước làm bếp, tên vị/món) + đơn MỘT món ("three mint ice creams, please.").
   Đơn nhiều món ghép tên → giữ giọng máy. Chạy: node scripts/learn/voice-collect-quankem.js → shared/audio/voice/danh-sach-quankem.csv */
"use strict";
const fs = require("fs"), path = require("path");
const { collector } = require("./voice-csv.js");
const dir = path.join(__dirname, "../../learn/quan-kem/data"), c = collector("quankem");
global.window = global;
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const strs = (v, out = []) => { if (typeof v === "string") out.push(v); else if (v && typeof v === "object") Object.values(v).forEach(x => strs(x, out)); return out; };
/* chữ cố định nằm trong js/ (kitchen, change, spell): đã gom tay từ QK.say/QK.speak */
["Smooth!", "Perfect!", "Yummy!", "Listen", "Too much! Try again.", "Thank you!", "Perfect change! Thank you!"].forEach(t => c.addFixed("en", t));
let n = 0;
for (const f of fs.readdirSync(dir).filter(x => /^shop-g\d\.js$/.test(x)).sort()) {
  delete global.QK_SHOP; delete global.QK_DATA; require(path.join(dir, f));
  const S = global.QK_SHOP; if (!S) continue;
  strs(S.say).forEach(t => { if (!/\{o\}/.test(t)) c.addFixed("en", t); });
  strs(S.ask).concat(strs(S.note), strs(S.spell)).forEach(t => c.addFixed("en", t));
  (S.flavors || []).forEach(fl => {
    [fl.en, fl.sg, fl.pl].forEach(t => t && c.addFixed("en", t));
    const nMax = (S.lvl && S.lvl.nMax) || 5;
    for (let k = 1; k <= nMax; k++) {
      const o = NUM[k] + " " + (k === 1 ? fl.sg : fl.pl);
      (S.say && S.say.order || []).forEach(tp => { c.addFixed("en", tp.replace("{o}", o).replace(/^./, m => m.toUpperCase())); n++; });
    }
  });
}
const base = ["Thank you!", "Yummy!", "Great job!", "Delicious!", "Hmm... listen again, please.", "Oh! Not quite. Listen again.", "So good!", "I love it!", "See you!"];
base.forEach(t => c.addFixed("en", t));
console.log("câu đơn một món: " + n);
c.write("danh-sach-quankem.csv");
