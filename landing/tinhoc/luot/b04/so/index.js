/* Sổ bài 4: kho bi mận chín, mục lục là tủ mười ngăn kéo. */
import { createSo } from "../../core/so/so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";
import { tocScene } from "./scene-toc.js";

const words = {
  left: (n) => `Còn ${n} ngăn chưa mở.`, all: "Cả tủ sáng bi. Đỉnh!",
  hint: (got, n) => `Đã mở ${got}/${n} ngăn. Chạm một ngăn để xem.`,
};
export const newBook = (stage) => createSo({
  id: "b04", title: "Sổ tay bài 4: Hệ nhị phân và dữ liệu số nguyên", stage, pages: PAGES, ambient: "shop",
  toc: { scene: tocScene, entries: ENTRIES, words }, print: PRINT,
});
