/* Sổ tay mới của bài 9: phòng ngủ đêm là sân khấu, mục lục là màn hình chính chiếc điện thoại. Kiến thức: ../sotay.js. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { pages, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-phone.js";

const words = {
  left: (n) => `Còn ${n} ô chưa sáng.`, all: "Máy em sáng hết rồi. Đỉnh!",
  hint: (got, n) => `Đã sáng ${got}/${n} ô. Chạm một ô để mở.`,
};
export const newBook = (stage) => createSo({
  id: "b09", title: "Sổ tay bài 9: An toàn trên không gian mạng", stage, pages: pages(stage.camera),
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
