/* Bài 15: tờ rơi "Hội đổi sách" của quán Mèo Mây. Bảy cảnh trên bàn vẽ chung (core/draw-*). */
import { bootDraw } from "../core/draw-boot.js";
import { layoutAct, boolAct } from "./acts1.js";
import { groupAct, layerAct } from "./acts2.js";
import { exportAct, printAct } from "./acts3.js";
import { posterAct } from "./acts4.js";
import { newBook } from "./so/index.js";
import { openText } from "./sotay.js";

bootDraw({
  id: "b15", title: "Bài 15: hoàn thiện hình ảnh đồ hoạ",
  fresh: { put: [], job: 0, op: "", made: [], grouped: false, pos: null, moved: false, split: false, top: false, back: false, order: null,
    pick: "bubble", scope: "", px: 300, zoom: false, dpi: 72, seen: [72], theme: 0, say: 0 },
  acts: (hooks) => [layoutAct, boolAct, groupAct, layerAct, exportAct, printAct, posterAct(hooks)],
  book: newBook, openText, pageOf: ["layout", "bool", "group", "group", "png", "dpi", "vecpng"],
});
