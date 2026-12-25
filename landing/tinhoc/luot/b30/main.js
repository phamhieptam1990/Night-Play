/* Bài 30: bàn thử đèn. Bảy cảnh trên khung core/fn-app, dãy đèn và cờ dừng của core/bench-*. */
import { startFnLesson } from "../core/fn-app.js";
import { fnShare } from "../core/fn-share.js";
import { LEVELS, listOf } from "./levels.js";
import { testsScene } from "./sc-tests.js";
import { edgeScene, fixScene } from "./sc-row.js";
import { flagScene } from "./sc-flag.js";
import { gcdScene } from "./sc-gcd.js";
import { insertScene } from "./sc-insert.js";
import { ownScene } from "./sc-own.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

/* link đố chỉ mang bộ test dạng 8 bit: #t=q<1..255>; tối đa 4 bit được tính */
const hit = /^#t=q(\d{1,3})$/.exec(location.hash);
const bits = hit ? +hit[1] : 0, tests = listOf(bits);
const dare = bits > 0 && bits < 256 && tests.length <= 4
  ? { level: LEVELS.length - 1, params: { t: bits, r: 0 }, cap: "Bộ test của bạn đây. Gài bọ cho lọt!" } : null;

const share = fnShare({
  footer: "Bàn thử đèn · Tin học 10", title: "Gửi bộ test", own: () => { location.hash = ""; },
  make: (env) => {
    const p = env.p(), list = listOf(p.t);
    return {
      ready: list.length > 0, file: "bo-test", alt: "Ảnh dọc bộ test của em",
      lines: [{ text: "Bộ test của tớ", color: "#123c34", size: 70, y: 180 },
        { text: list.join("  ·  "), color: "#7a2f00", size: 62, y: 290, mono: true },
        { text: "Bọ nào lọt nổi?", color: "#123c34", size: 56, y: 390 }],
      link: `${location.origin}${location.pathname}#t=q${p.t}`,
      dareTitle: "Đố bạn: lọt qua bộ test", dareText: "Bạn mở link rồi gài một con bọ sao cho mọi đèn vẫn xanh. Link chỉ chứa các điểm em chọn.",
    };
  },
});

startFnLesson({
  id: "b30", levels: LEVELS, makes: [testsScene, edgeScene, flagScene, fixScene, gcdScene, insertScene, ownScene],
  pageOf: ["test", "edge", "debug", "retest", "debug", "insert", "test"], book: lessonBook, openText, share, dare,
});
