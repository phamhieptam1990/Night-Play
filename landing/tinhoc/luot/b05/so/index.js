/* Sổ tay mới của bài 5: khai báo trang + cảnh. Kiến thức đối chiếu SGK: ../sotay.js. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-toc.js";

export const lessonBook = (stage) => createSo({
  id: "b05", title: "Sổ tay bài 5: Dữ liệu lôgic", stage, pages: PAGES, toc: { scene: tocScene, entries: ENTRIES }, print: PRINT,
});
