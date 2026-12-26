/* Sổ bài 10: mục lục là tám ngăn tủ thư viện. */
import { phoneBook } from "../../core/phone-book.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES, toc } from "./pages.js";

export const newBook = (stage) => phoneBook({
  id: "b10", title: "Sổ tay bài 10: Khai thác Internet", stage, pages: PAGES, entries: ENTRIES, toc, print: PRINT, noun: "ngăn tủ",
});
