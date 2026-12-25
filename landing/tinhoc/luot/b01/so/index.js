/* Sổ bài 1: trạm tin, mục lục là tủ chín ô radio. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-toc.js";

const words = {
  left: (n) => `Còn ${n} ô chưa bắt sóng.`, all: "Bắt đủ sóng cả trạm. Đỉnh!",
  hint: (got, n) => `Đã bắt sóng ${got}/${n} ô. Chạm một ô để nghe.`,
};
export const newBook = (stage) => createSo({
  id: "b01", title: "Sổ tay bài 1: Thông tin và xử lí thông tin", stage, pages: PAGES, ambient: "shop",
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
