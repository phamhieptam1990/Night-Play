/* Sổ bài 6: xưởng ảnh, mục lục là dây phơi mười tấm ảnh. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-toc.js";

const words = {
  left: (n) => `Còn ${n} tấm chưa rửa.`, all: "Rửa xong cả cuộn phim. Đỉnh!",
  hint: (got, n) => `Đã rửa ${got}/${n} tấm. Chạm một tấm để xem.`,
};
export const newBook = (stage) => createSo({
  id: "b06", title: "Sổ tay bài 6: Dữ liệu âm thanh và hình ảnh", stage, pages: PAGES, ambient: "shop",
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
