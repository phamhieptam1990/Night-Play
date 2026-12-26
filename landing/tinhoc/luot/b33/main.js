/* Bài 33: xưởng thiết kế của quán trà Mèo Mây. Sáu cảnh trên bàn vẽ chung (core/draw-*). */
import { bootDraw } from "../core/draw-boot.js";
import { briefAct, boxAct } from "./acts1.js";
import { layoutAct, toolAct } from "./acts2.js";
import { changeAct, mapAct } from "./acts3.js";
import { newBook } from "./so/index.js";
import { openText } from "./sotay.js";

bootDraw({
  id: "b33", title: "Bài 33: nghề thiết kế đồ hoạ",
  fresh: { asked: [], sent: false, got: [], note: null, layers: null, job: 0, tool: null, way: "", asked2: false, pick: -1, seen: [], place: "", card: false },
  acts: (hooks) => [briefAct, boxAct, layoutAct, toolAct, changeAct, mapAct(hooks)],
  book: newBook, openText, pageOf: ["design", "goods", "layout", "soft", "traits", "jobs"],
});
