// Gom bảng màu (PAL) + phụ kiện các bạn Tin học 10 cho gen-rp-mascot.js. glasses = màu gọng (bạn có kính). Bit (cyber-fox) ở rp-mascot-penguin.js.
const PENGUIN = require("./rp-mascot-penguin.js");
const A = require("./rp-mascot-th10a.js");
let B = {};
try { B = require("./rp-mascot-th10b.js"); } catch (e) { if (e.code !== "MODULE_NOT_FOUND") throw e; }
module.exports = {
  // [thân, tai nghe, nhấn, nhãn]
  PAL: {
    "cyber-fox": ["#1B4A6B", "#2F86C8", "#4CB2FA", "Bit, chim cánh cụt của Tin học 10"],
    "ho-phap": ["#5DAA3F", "#F98E86", "#FFD0CA", "Hộ Pháp, rùa ôm khiên của Tin học 10"],
    "huong-nghiep": ["#F2701E", "#2F8F3A", "#7BE05A", "La Bàn, cáo cầm la bàn của Tin học 10"],
    "mang": ["#2AB5A5", "#8E52E8", "#DF8BF9", "Lưới, nhện đeo kính của Tin học 10"],
    "hoa-si": ["#E4559F", "#FFC83D", "#FFE27A", "Hoạ Sĩ, mèo đội mũ nồi của Tin học 10"],
    "lap-trinh": ["#F4B820", "#3B76D6", "#8DBBFF", "Pi, rắn Python đeo kính của Tin học 10"],
  },
  ACC: { "cyber-fox": { noAnt: true, ...PENGUIN }, ...A, ...B },
};
