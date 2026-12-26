/* Bài 14: khói trà và thiệp khai trương quán Mèo Mây. Bảy cảnh trên bàn vẽ chung (core/draw-*). */
import { bootDraw } from "../core/draw-boot.js";
import { smokeAct, handleAct, addAct } from "./acts1.js";
import { boxAct, drawAct } from "./acts2.js";
import { slideAct, cardAct } from "./acts3.js";
import { newBook } from "./so/index.js";
import { openText } from "./sotay.js";

bootDraw({
  id: "b14", title: "Bài 14: đối tượng đường và văn bản",
  fresh: { smoke: null, smoked: false, curve: null, sel: 1, four: false, bent: false, kinked: false, add: null, added: false, box: null, asPath: false, pulled: false,
    path: null, put: false, off: 0.5, txt: 0, col: 0, on: true, edits: [], card: null },
  acts: (hooks) => [smokeAct, handleAct, addAct, boxAct, drawAct, slideAct, cardAct(hooks)],
  book: newBook, openText, pageOf: ["node", "kind", "node", "topath", "onpath", "onpath", "onpath"],
});
