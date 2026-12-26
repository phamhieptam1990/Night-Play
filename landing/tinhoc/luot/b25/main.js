/* Bài 25: lệnh với xâu ở bãi ghép tên. Bảy cảnh; mã chạy bằng py.js. */
import { startTrain } from "../core/train-main.js";
import { trainShare } from "../core/train-share.js";
import { LEVELS, NAMES, STYLES, nick } from "./levels.js";
import { findScene, chopScene, sepScene } from "./sc-find.js";
import { joinScene, popScene, moneyScene } from "./sc-join.js";
import { nickScene } from "./sc-nick.js";
import { openText } from "./sotay.js";
import { lessonBook } from "./so/index.js";

/* link đố bạn chỉ mang số thứ tự tên và kiểu có sẵn */
const dare = (hash) => {
  const m = /^#t=n([0-3])([0-2])$/.exec(hash);
  return m ? { n: +m[1], k: +m[2] } : null;
};

startTrain({
  key: "th-luot-b25", levels: LEVELS, book: lessonBook, openText, fns: ["find", "split", "join", "pop", "strip"], dare,
  make: [findScene, chopScene, sepScene, joinScene, popScene, moneyScene, nickScene],
  page: ["find", "split", "split", "join", "hoten", "tungtu", "hoten"],
  share: trainShare({
    title: "Khoe bảng tên", footer: "Ga tàu dữ liệu · Tin học 10", file: "bang-ten-dao", sky: ["#ffe27a", "#ffd9c2", "#9fdcd2"],
    notReady: "Làm biệt danh trước đã", ready: () => true,
    dareTitle: "Đố bạn: bảng tên của ai?", dareText: "Bạn mở link sẽ thấy bảng tên đảo và đoán tên gốc.",
    lines: (p) => [{ text: "Bảng tên đảo", color: "#123c34", size: 80, y: 180 }, { text: nick(p), color: "#8a0f45", size: 92, y: 300 },
      { text: "w = ten.split()", color: "#2b1b5e", size: 44, y: 390, mono: true }, { text: "last = w.pop()", color: "#2b1b5e", size: 44, y: 450, mono: true },
      { text: `print(${STYLES[p.k]})`, color: "#2b1b5e", size: 44, y: 510, mono: true }],
    link: (p) => `#t=n${p.n}${p.k}`,
  }),
});
