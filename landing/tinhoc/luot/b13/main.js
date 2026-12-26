/* Bài 13: khuôn bánh quán Mèo Mây. Bảy cảnh trên bàn vẽ chung (core/draw-*). Link thách: ?bong=tên bóng mở thẳng cảnh ghép. */
import { bootDraw } from "../core/draw-boot.js";
import { cornerAct, roundAct } from "./acts1.js";
import { cutterAct, swapAct } from "./acts2.js";
import { knifeAct, shadowAct, bakeryAct } from "./acts3.js";
import { SHADOWS } from "./docs.js";
import { newBook } from "./so/index.js";
import { openText } from "./sotay.js";

const app = bootDraw({
  id: "b13", title: "Bài 13: bổ sung các đối tượng đồ hoạ",
  fresh: { n: 5, turned: false, ratio: 0.45, round: 0, shaped: false, c3: null, c3op: "", c3seen: [], c4: null, c4op: "", swap: false, flips: [],
    knife: "", moves: {}, cuts: [], pulled: false, tgt: "moon", bop: "", bpos: null, tray: [], dough: 0, top: 2 },
  acts: (hooks) => [cornerAct, roundAct, cutterAct, swapAct, knifeAct, shadowAct, bakeryAct(hooks)],
  book: newBook, openText, pageOf: ["star", "star", "union", "diff", "cut", "inter", "split"],
});
const dare = new URLSearchParams(location.search).get("bong");
if (SHADOWS[dare]) {
  Object.assign(app.state.s, { tgt: dare, bop: "", bpos: null });
  app.pager.go(5, true);
}
