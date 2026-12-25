/* Sổ tay bài 23: khai báo trang, cảnh, mục lục là bảng giờ tàu. Bản chữ: ../sotay.js. */
import { createSo } from "../../core/so/so.js";
import { code } from "../../core/so/kind-code.js";
import { qcode } from "../../core/train-qcode.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES, TOC } from "./pages.js";

const words = {
  left: (n) => `Còn ${n} ô chưa sáng.`, all: "Cả bảng giờ tàu sáng đèn. Đỉnh!",
  hint: (got, n) => `Sáng ${got}/${n} ô. Chạm một ô để mở.`,
};
export const lessonBook = (stage) => createSo({
  id: "b22", title: "Sổ tay bài 23: Kiểu dữ liệu danh sách", stage, pages: PAGES, kinds: { code, qcode }, ambient: "day",
  toc: { scene: TOC, entries: ENTRIES, words }, print: PRINT,
});
