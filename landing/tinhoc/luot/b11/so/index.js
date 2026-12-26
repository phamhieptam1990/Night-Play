/* Sổ bài 11: mục lục là tường tám ô tủ lớp. */
import { phoneBook } from "../../core/phone-book.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES, toc } from "./pages.js";

export const newBook = (stage) => phoneBook({
  id: "b11", title: "Sổ tay bài 11: Ứng xử số và bản quyền", stage, pages: PAGES, entries: ENTRIES, toc, print: PRINT, noun: "tủ lớp",
});
