/* Sổ bài 7: mục lục là tường tám ngăn máy. */
import { phoneBook } from "../../core/phone-book.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES, toc } from "./pages.js";

export const newBook = (stage) => phoneBook({
  id: "b07", title: "Sổ tay bài 7: Dùng thiết bị số", stage, pages: PAGES, entries: ENTRIES, toc, print: PRINT, noun: "ngăn máy",
});
