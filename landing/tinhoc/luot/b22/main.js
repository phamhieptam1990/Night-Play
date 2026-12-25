/* Bài 22: ga tàu dữ liệu. Bảy cảnh; mỗi toa là một phần tử của danh sách, mã chạy bằng py.js. */
import { startTrain } from "../core/train-main.js";
import { trainShare } from "../core/train-share.js";
import { LEVELS, CREW, crewIds } from "./levels.js";
import { callScene, backScene, ghostScene } from "./sc-index.js";
import { editScene, crewScene } from "./sc-build.js";
import { sumScene, maxScene } from "./sc-loop.js";
import { openText } from "./sotay.js";
import { lessonBook } from "./so/index.js";

startTrain({
  key: "th-luot-b22", levels: LEVELS, book: lessonBook, openText,
  make: [callScene, backScene, ghostScene, editScene, sumScene, maxScene, crewScene],
  page: ["chiso", "am", "loi", "sua", "duyet", "max", "ds"],
  /* link đố bạn chỉ mang số thứ tự tên trên tàu */
  dare: (hash) => { const m = /^#t=n([0-5]{3,5})$/.exec(hash); return m && new Set(m[1]).size === m[1].length ? { crew: m[1] } : null; },
  share: trainShare({
    title: "Khoe đoàn tàu", footer: "Ga tàu dữ liệu · Tin học 10", file: "doan-tau", notReady: "Mời ít nhất 3 bạn đã",
    dareTitle: "Đố bạn: A[-2] là ai?", dareText: "Bạn mở link sẽ thấy đoàn tàu của bạn và đoán A[-2]. Link chỉ chứa thứ tự các tên có sẵn.",
    ready: (p) => crewIds(p.crew).length >= 3,
    lines: (p) => [{ text: "Đoàn tàu lớp tớ", color: "#123c34", size: 74, y: 190 },
      { text: crewIds(p.crew).map((i) => CREW[i]).join(" · "), color: "#7a2f00", size: 62, y: 300 },
      { text: "A[-2] là ai?", color: "#123c34", size: 62, y: 410 }],
    link: (p) => `#t=n${crewIds(p.crew).join("")}`,
  }),
});
