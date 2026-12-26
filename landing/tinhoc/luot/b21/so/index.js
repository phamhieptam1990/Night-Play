/* Sổ tay bài 21: khai báo trang, cảnh, mục lục là bảng vòi tưới. Bản chữ: ../sotay.js. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-toc.js";
import { code } from "../../core/so/kind-code.js";
import { qcode } from "./qcode.js";

const words = {
  left: (n) => `Còn ${n} ô chưa sáng.`, all: "Cả bảng sáng đèn. Đỉnh!",
  hint: (got, n) => `Sáng ${got}/${n} ô. Chạm một ô để mở.`,
};
export const lessonBook = (stage) => createSo({
  id: "b21", title: "Sổ tay bài 21: Biến và lệnh gán", stage, pages: PAGES, kinds: { code, qcode }, ambient: "day",
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
