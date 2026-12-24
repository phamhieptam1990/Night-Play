/* Sổ tay mới của bài 20: khai báo trang, cảnh, mục lục là khu vườn. Kiến thức đối chiếu SGK: ../sotay.js. */
import { createSo } from "../../core/so/so.js";
import { code } from "../../core/so/kind-code.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-toc.js";
import { qcode } from "./qcode.js";

const words = {
  left: (n) => `Còn ${n} luống chưa nở hoa.`, all: "Cả vườn nở hoa. Đỉnh!",
  hint: (got, n) => `Đã nở ${got}/${n} luống. Chạm một luống để mở.`,
};
export const lessonBook = (stage) => createSo({
  id: "b20", title: "Sổ tay bài 20: Câu lệnh lặp for", stage, pages: PAGES, kinds: { code, qcode }, ambient: "day",
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
