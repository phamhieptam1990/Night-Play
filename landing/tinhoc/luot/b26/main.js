/* Bài 26: xưởng máy hàm. Sáu cảnh trên khung core/fn-app. */
import { startFnLesson } from "../core/fn-app.js";
import { fnShare } from "../core/fn-share.js";
import { LEVELS, NAMES, BODIES } from "./levels.js";
import { builtinScene } from "./sc-builtin.js";
import { defScene } from "./sc-def.js";
import { callScene } from "./sc-call.js";
import { returnScene } from "./sc-return.js";
import { primeScene } from "./sc-prime.js";
import { ownScene } from "./sc-own.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

/* link đố chỉ mang số thứ tự tên và ruột máy: #t=m<tên><ruột> */
const hit = /^#t=m([0-2])([0-3])$/.exec(location.hash);
const own = LEVELS[LEVELS.length - 1];
let dare = null;
if (hit) {
  dare = { level: LEVELS.length - 1, params: { t: NAMES[+hit[1]], b: BODIES[+hit[2]] }, cap: "Máy bí ẩn! Thả số, đoán ruột máy." };
  own.code = () => ["def {t}(x):", "    return ???", "print({t}({n}))"];
  own.src = (p) => `def ${p.t}(x):\n    return ${p.b}\nprint(${p.t}(${p.n}))`;
}

const share = fnShare({
  footer: "Xưởng máy hàm · Tin học 10", title: "Khoe máy", own: () => { location.hash = ""; },
  make: (env) => {
    const p = env.p(), ready = !!env.exec().output;
    return {
      ready, file: "may-ham", alt: "Ảnh dọc máy hàm của em",
      lines: [{ text: `Máy ${p.t} của tớ`, color: "#123c34", size: 70, y: 180 },
        { text: `${p.t}(${p.n}) = ${env.exec().output.trim()}`, color: "#7a2f00", size: 62, y: 290, mono: true },
        { text: "Ruột máy là gì?", color: "#123c34", size: 56, y: 390 }],
      link: `${location.origin}${location.pathname}#t=m${NAMES.indexOf(p.t)}${BODIES.indexOf(p.b)}`,
      dareTitle: "Đố bạn: máy này làm gì?", dareText: "Bạn mở link, thả số vào máy rồi đoán công thức. Link chỉ chứa tên và công thức máy.",
    };
  },
});

startFnLesson({
  id: "b26", levels: LEVELS, makes: [builtinScene, defScene, callScene, returnScene, primeScene, ownScene],
  pageOf: ["builtin", "def", "call", "return", "prime", "def"], book: lessonBook, openText, share, dare,
  fns: ["abs", "round", "ord", "chr", "f", "in_ra", "tra_ve", "prime", ...NAMES],
});
