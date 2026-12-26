/* Bài 29: bàn thử lỗi. Sáu cảnh trên khung core/fn-app, đèn và bọ của core/bench-*. */
import { startFnLesson } from "../core/fn-app.js";
import { fnShare } from "../core/fn-share.js";
import { LEVELS } from "./levels.js";
import { trucksScene } from "./sc-trucks.js";
import { parenScene } from "./sc-paren.js";
import { inputScene } from "./sc-input.js";
import { jarsScene } from "./sc-jars.js";
import { candyScene } from "./sc-candy.js";
import { plantScene } from "./sc-plant.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

/* link đố chỉ mang số thứ tự con bọ: #t=g<1..6> */
const hit = /^#t=g([1-6])$/.exec(location.hash);
const dare = hit ? { level: LEVELS.length - 1, params: { g: +hit[1] }, cap: "Bạn gài một con bọ. Chạy rồi tìm!" } : null;

const share = fnShare({
  footer: "Bàn thử lỗi · Tin học 10", title: "Gửi máy gài bọ", own: () => { location.hash = ""; },
  make: (env) => {
    const p = env.p();
    return {
      ready: p.g > 0, file: "may-gai-bo", alt: "Ảnh dọc máy đã gài bọ",
      lines: [{ text: "Tớ gài một con bọ", color: "#123c34", size: 70, y: 180 },
        { text: "Nó nấp ở dòng nào?", color: "#7a2f00", size: 62, y: 290 },
        { text: "Mở link mà bắt!", color: "#123c34", size: 56, y: 390 }],
      link: `${location.origin}${location.pathname}#t=g${p.g}`,
      dareTitle: "Đố bạn: tìm con bọ", dareText: "Bạn mở link, chạy máy rồi chỉ ra dòng có bọ. Link chỉ chứa số thứ tự con bọ.",
    };
  },
});

startFnLesson({
  id: "b29", levels: LEVELS, makes: [trucksScene, parenScene, inputScene, jarsScene, candyScene, plantScene],
  pageOf: ["kinds", "syntax", "codes", "codes", "logic", "read"], book: lessonBook, openText, share, dare,
});
