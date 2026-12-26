/* Bài 12: xưởng đồ hoạ Mèo Mây. Sáu cảnh trên bàn vẽ chung (core/draw-*). */
import { bootDraw } from "../core/draw-boot.js";
import { lensAct, memoryAct } from "./acts1.js";
import { deskAct, layerAct } from "./acts2.js";
import { fillAct, badgeAct } from "./acts3.js";
import { newBook } from "./so/index.js";
import { openText } from "./sotay.js";

bootDraw({
  id: "b12", title: "Bài 12: phần mềm thiết kế đồ hoạ",
  fresh: { zoom: 2, saw: [], at: null, pts: null, mem: "", big: false, seen: [], zoomed: false, order: 0, desk: "", stack: null, off: [], pick: "", moved: false,
    hid: false, fill: "#ffffff", line: "none", shift: false, badge: null, tool: "pick", ctrl: false, sel: "", done: false, noded: false },
  acts: (hooks) => [lensAct, memoryAct, deskAct, layerAct, fillAct, badgeAct(hooks)],
  book: newBook, openText, pageOf: ["bitmap", "vector", "apps", "layers", "paint", "tools"],
});
