/* Bài 23: ga tàu dữ liệu. Bảy cảnh về insert, remove, in; mã chạy bằng py.js. */
import { startTrain } from "../core/train-main.js";
import { trainShare } from "../core/train-share.js";
import { LEVELS, TARGET, pyList } from "./levels.js";
import { insertScene, farScene } from "./sc-add.js";
import { goodsScene, hornScene, planScene } from "./sc-cut.js";
import { seekScene, cleanScene } from "./sc-scan.js";
import { openText } from "./sotay.js";
import { lessonBook } from "./so/index.js";

startTrain({
  key: "th-luot-b23", levels: LEVELS, book: lessonBook, openText,
  make: [insertScene, farScene, goodsScene, hornScene, seekScene, cleanScene, planScene],
  page: ["insert", "insert", "remove", "remove", "in", "xoa", "append"],
  /* link thách chỉ mang số lệnh bạn đã dùng */
  dare: (hash) => (/^#t=m[345]$/.test(hash) ? { ops: [] } : null),
  share: trainShare({
    title: "Khoe cách điều độ", footer: "Ga tàu dữ liệu · Tin học 10", file: "dieu-do", notReady: "Xếp đúng đoàn đã",
    dareTitle: "Đố bạn: xếp ít lệnh hơn?", dareText: "Bạn mở link sẽ gặp đúng đoàn tàu này và tự xếp. Link chỉ chứa số lệnh bạn dùng.",
    ready: (p) => p.ops.length >= 3,
    lines: (p) => [{ text: `Tớ xếp đúng đoàn bằng ${p.ops.length} lệnh`, color: "#123c34", size: 64, y: 190 },
      { text: `Cần: ${pyList(TARGET)}`, color: "#7a2f00", size: 62, y: 300 }, { text: "Cậu làm được không?", color: "#123c34", size: 62, y: 410 }],
    link: (p) => `#t=m${p.ops.length}`,
  }),
});
