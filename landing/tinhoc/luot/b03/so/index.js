/* Sổ tay mới của bài 3: nhà máy đèn ấm là sân khấu, mục lục là kho mười hai ngăn. Kiến thức: ../sotay.js. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-toc.js";

const words = {
  left: (n) => `Còn ${n} ngăn chưa sáng đèn.`, all: "Cả kho sáng đèn. Đỉnh!",
  hint: (got, n) => `Đã sáng ${got}/${n} ngăn. Chạm một ngăn để mở.`,
};
export const newBook = (stage) => createSo({
  id: "b03", title: "Sổ tay bài 3: Kiểu dữ liệu và dữ liệu văn bản", stage, pages: PAGES, ambient: "shop",
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
