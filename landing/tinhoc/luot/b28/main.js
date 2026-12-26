/* Bài 28: phạm vi của biến. Sân (biến toàn cục) + phòng kính (biến cục bộ) trên khung core/fn-app. */
import { startFnLesson, sourceOf } from "../core/fn-app.js";
import { fnShare } from "../core/fn-share.js";
import { LEVELS, GUESS } from "./levels.js";
import { localScene } from "./sc-local.js";
import { shadowScene } from "./sc-shadow.js";
import { readScene } from "./sc-read.js";
import { nameScene } from "./sc-name.js";
import { globalScene } from "./sc-global.js";
import { guessScene } from "./sc-guess.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

/* link câu đố chỉ mang số thứ tự đề: #t=d<đề> */
const hit = /^#t=d([0-2])$/.exec(location.hash);
const dare = hit ? { level: LEVELS.length - 1, params: { r: +hit[1], c: "" }, cap: "Bạn đố: hộp t nào sẽ đổi?" } : null;

const share = fnShare({
  footer: "Xưởng phần mềm · Tin học 10", title: "Đố bạn", own: () => { location.hash = ""; },
  make: (env) => {
    const p = env.p(), lines = GUESS[p.r].lines;
    return {
      ready: true, file: "hai-hop-t", alt: "Ảnh dọc câu đố hai biến trùng tên",
      lines: [{ text: "Hai biến tên t. Ai đổi?", color: "#1d1660", size: 64, y: 170 },
        ...lines.map((l, i) => ({ text: l, color: "#10243a", size: 42, y: 250 + i * 54, mono: true }))],
      link: `${location.origin}${location.pathname}#t=d${p.r}`,
      dareTitle: "Đố bạn: hộp t nào đổi?", dareText: "Bạn mở link, cắm cờ lên một hộp t rồi chạy xem. Link chỉ chứa số câu đố.",
    };
  },
});

/* cảnh cần đúng đoạn mã đang hiện: env.src() */
const withSrc = (make, i) => (env) => make(Object.assign(Object.create(env), { src: () => sourceOf(LEVELS[i], env.p()) }));

startFnLesson({
  id: "b28", levels: LEVELS, makes: [localScene, shadowScene, readScene, nameScene, globalScene, guessScene].map(withSrc),
  pageOf: ["local", "shadow", "read", "name", "global", "shadow"], book: lessonBook, openText, share, dare, fns: ["f", "g", "h"],
});
