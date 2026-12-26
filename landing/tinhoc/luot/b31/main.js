/* Bài 31: sáu đơn đặt hàng của xưởng. Khung core/fn-app. */
import { startFnLesson } from "../core/fn-app.js";
import { fnShare } from "../core/fn-share.js";
import { roomy } from "../core/order-kit.js";
import { LEVELS, PACK_N } from "./levels.js";
import { brickScene } from "./sc-bricks.js";
import { blockScene } from "./sc-blocks.js";
import { fireScene } from "./sc-fire.js";
import { gateScene } from "./sc-gate.js";
import { floorScene } from "./sc-floor.js";
import { packScene } from "./sc-pack.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

/* link đố chỉ mang máy (0 tách, 1 ƯCLN) và số thứ tự n: #t=m<máy><số> */
const hit = /^#t=m([01])([0-3])$/.exec(location.hash);
let dare = null;
if (hit) {
  dare = { level: LEVELS.length - 1, params: { m: hit[1] === "0" ? "tach" : "ucln", n: PACK_N[+hit[2]] }, cap: "Bạn gửi đơn hàng! Máy sẽ trả về gì?" };
}

const share = fnShare({
  footer: "Xưởng nhận đơn · Tin học 10", title: "Gửi đơn", own: () => { location.hash = ""; },
  make: (env) => {
    const p = env.p(), out = env.exec().output.trim(), tach = p.m === "tach";
    return {
      ready: !!out, file: "don-hang", alt: "Ảnh dọc đơn hàng của em",
      lines: [{ text: tach ? "Máy tách thừa số" : "Máy tìm ƯCLN", color: "#123c34", size: 66, y: 180 },
        { text: tach ? `tach(${p.n}) = ?` : `ucln(${p.n}, 18) = ?`, color: "#7a2f00", size: 62, y: 290, mono: true },
        { text: "Đố bạn đoán!", color: "#123c34", size: 56, y: 390 }],
      link: `${location.origin}${location.pathname}#t=m${tach ? 0 : 1}${PACK_N.indexOf(p.n)}`,
      dareTitle: "Đố bạn: máy trả về gì?", dareText: "Bạn mở link, xem số vào máy rồi đoán kết quả. Link chỉ chứa máy đã chọn và con số.",
    };
  },
});

startFnLesson({
  id: "b31", levels: LEVELS, makes: [brickScene, blockScene, fireScene, gateScene, floorScene, packScene].map((m) => roomy(m)),
  pageOf: ["factor", "factor", "cases", "retry", "euclid", "euclid"], book: lessonBook, openText, share, dare,
  fns: ["tach", "ucln", "input", "float", "round"],
});
