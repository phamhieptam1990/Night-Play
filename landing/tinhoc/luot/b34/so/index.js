/* Sổ tay bài 34. Bản chữ: ../sotay.js. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scenes.js";

const words = { left: (n) => `Còn ${n} tấm chưa lật.`, all: "Lật hết rồi. Đỉnh!", hint: (got, n) => `Đã lật ${got}/${n} tấm. Chạm một tấm để mở.` };
export const lessonBook = (stage) => createSo({
  id: "b34", title: "Sổ tay bài 34: Nghề phát triển phần mềm", stage, pages: PAGES, ambient: "day",
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
