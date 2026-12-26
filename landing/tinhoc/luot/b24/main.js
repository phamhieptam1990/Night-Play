/* Bài 24: xâu kí tự là dây hạt chữ ở chợ ga. Bảy cảnh; mã chạy bằng py.js. */
import { startTrain } from "../core/train-main.js";
import { trainShare } from "../core/train-share.js";
import { LEVELS, NAMES, WORDS, bracelet } from "./levels.js";
import { readScene, pullScene } from "./sc-read.js";
import { cutScene, makeScene } from "./sc-cut.js";
import { sieveScene, scanScene } from "./sc-scan.js";
import { wristScene } from "./sc-wrist.js";
import { openText } from "./sotay.js";
import { lessonBook } from "./so/index.js";

/* link đố bạn chỉ mang số thứ tự tên, từ và chỗ giấu có sẵn */
const dare = (hash) => {
  const m = /^#t=v([0-5])([0-5])([1-3])$/.exec(hash);
  if (!m || +m[3] >= NAMES[+m[1]].length) return null;
  return { n: +m[1], w: +m[2], k: +m[3], a: 0, b: 2, dare: 1 };
};
/* trong link đố, cảnh cuối đổi sang hai chip a, b */
const levels = LEVELS.map((l) => (l.id === "wrist" && dare(location.hash) ? { ...l, noRun: true } : l));

startTrain({
  key: "th-luot-b24", levels, book: lessonBook, openText, fns: ["find"], dare,
  make: [readScene, pullScene, cutScene, makeScene, sieveScene, scanScene, wristScene],
  page: ["chiso", "sua", "cat", "sua", "duyet", "con", "xau"],
  share: trainShare({
    title: "Khoe vòng tay", footer: "Ga tàu dữ liệu · Tin học 10", file: "vong-tay-chu", sky: ["#ffd9e8", "#fff3d6", "#9fe3d0"],
    notReady: "Làm vòng tay trước đã", ready: () => true,
    dareTitle: "Đố bạn: vòng tay giấu từ gì?", dareText: "Bạn mở link sẽ thấy vòng tay chữ và dùng a, b cắt ra từ giấu trong đó.",
    lines: (p) => [{ text: "Vòng tay mật mã", color: "#123c34", size: 76, y: 190 },
      { text: bracelet(p).s, color: "#8a0f45", size: 110, y: 330 }, { text: "Cắt ra từ giấu trong này!", color: "#123c34", size: 52, y: 440 }],
    link: (p) => `#t=v${p.n}${p.w}${bracelet(p).k}`,
  }),
});
