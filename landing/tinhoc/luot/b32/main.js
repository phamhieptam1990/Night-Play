/* Bài 32: ca trực cuối của xưởng. Khung core/fn-app. */
import { startFnLesson } from "../core/fn-app.js";
import { fnShare } from "../core/fn-share.js";
import { roomy } from "../core/order-kit.js";
import { LEVELS, BADGE_NAMES, BADGE_P0 } from "./levels.js";
import { sortScene } from "./sc-sort.js";
import { splitScene } from "./sc-split.js";
import { weighScene } from "./sc-weigh.js";
import { leapScene } from "./sc-leap.js";
import { primeScene } from "./sc-prime.js";
import { badgeScene } from "./sc-badge.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

/* link đố chỉ mang số thứ tự tên mẫu và P0: #t=m<tên><P0> */
const hit = /^#t=m([0-2])([0-2])$/.exec(location.hash);
let dare = null;
if (hit) {
  dare = { level: LEVELS.length - 1, params: { t: BADGE_NAMES[+hit[1]], P0: BADGE_P0[+hit[2]] }, cap: "Bạn gửi huy hiệu! Cân trên Hỏa tinh là bao nhiêu?" };
}

const share = fnShare({
  footer: "Ca trực cuối · Tin học 10", title: "Gửi huy hiệu", own: () => { location.hash = ""; },
  make: (env) => {
    const p = env.p(), out = env.exec().output.trim();
    return {
      ready: !!out, file: "huy-hieu", alt: "Ảnh dọc huy hiệu của em",
      lines: [{ text: "Tốt nghiệp xưởng Python", color: "#21164f", size: 62, y: 180 },
        { text: `${p.t}: ${p.P0} N ở Trái Đất`, color: "#5a2a8f", size: 54, y: 290 },
        { text: "Trên Hỏa tinh? Đố bạn!", color: "#21164f", size: 56, y: 390 }],
      link: `${location.origin}${location.pathname}#t=m${BADGE_NAMES.indexOf(p.t)}${BADGE_P0.indexOf(p.P0)}`,
      dareTitle: "Đố bạn: nặng bao nhiêu trên Hỏa tinh?", dareText: "Bạn mở link rồi đoán. Link chỉ chứa số thứ tự tên mẫu và cân nặng đã chọn.",
    };
  },
});

startFnLesson({
  id: "b32", levels: LEVELS, makes: [sortScene, splitScene, weighScene, leapScene, primeScene, badgeScene].map((m) => roomy(m)),
  pageOf: ["string", "string", "pair", "leap", "break", "pair"], book: lessonBook, openText, share, dare,
  fns: ["split", "join", "round"],
});
