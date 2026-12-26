/* Sổ tay bài 19: khai báo trang, cảnh, mục lục là bảng đèn tín hiệu. Bản chữ: ../sotay.js. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-toc.js";
import { code } from "../../core/so/kind-code.js";
import { qcode } from "./qcode.js";

const words = {
  left: (n) => `Còn ${n} đèn chưa xanh.`, all: "Cả bảng đèn xanh. Đỉnh!",
  hint: (got, n) => `Xanh ${got}/${n} đèn. Chạm một ô để mở.`,
};
export const lessonBook = (stage) => createSo({
  id: "b19", title: "Sổ tay bài 19: Câu lệnh rẽ nhánh if", stage, pages: PAGES, kinds: { code, qcode }, ambient: "day",
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
