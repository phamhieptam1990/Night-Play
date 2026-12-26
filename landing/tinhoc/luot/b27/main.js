/* Bài 27: máy nhiều phễu. Sáu cảnh trên khung core/fn-app. */
import { startFnLesson } from "../core/fn-app.js";
import { fnShare } from "../core/fn-share.js";
import { LEVELS, NAMES } from "./levels.js";
import { nameScene } from "./sc-name.js";
import { orderScene } from "./sc-order.js";
import { countScene } from "./sc-count.js";
import { exprScene } from "./sc-expr.js";
import { sumScene } from "./sc-sum.js";
import { mergeScene } from "./sc-merge.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

/* link "tên lai" chỉ mang số thứ tự hai tên trong danh sách */
const hit = /^#t=n([0-7])([0-7])$/.exec(location.hash);
const dare = hit ? { level: LEVELS.length - 1, params: { u: NAMES[+hit[1]], v: NAMES[+hit[2]] }, cap: "Bạn gửi tên lai. Chạy xem ra gì!" } : null;

const share = fnShare({
  footer: "Ba cái phễu · Tin học 10", title: "Khoe tên lai", own: () => { location.hash = ""; },
  make: (env) => {
    const p = env.p(), out = env.exec().output.trim();
    return {
      ready: !!out, file: "ten-lai", alt: "Ảnh dọc tên lai của hai bạn",
      lines: [{ text: `${p.u} + ${p.v}`, color: "#123c34", size: 70, y: 180 }, { text: out, color: "#7a2f00", size: 96, y: 310 },
        { text: "Tên lai của tụi mình", color: "#123c34", size: 52, y: 400 }],
      link: `${location.origin}${location.pathname}#t=n${NAMES.indexOf(p.u)}${NAMES.indexOf(p.v)}`,
      dareTitle: "Tên lai của tụi mình", dareText: "Bạn mở link sẽ thấy máy trộn hai tên. Link chỉ chứa hai tên trong danh sách có sẵn.",
    };
  },
});

startFnLesson({
  id: "b27", levels: LEVELS, makes: [nameScene, orderScene, countScene, exprScene, sumScene, mergeScene],
  pageOf: ["param", "order", "count", "expr", "fsum", "merge"], book: lessonBook, openText, share, dare,
  fns: ["tong", "chia", "gap", "f_sum", "tron", "min"],
});
