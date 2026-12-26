/* Sổ bài 8: mục lục là tám hộp thư phố mạng. */
import { phoneBook } from "../../core/phone-book.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES, toc } from "./pages.js";

export const newBook = (stage) => phoneBook({
  id: "b08", title: "Sổ tay bài 8: Mạng máy tính", stage, pages: PAGES, entries: ENTRIES, toc, print: PRINT, noun: "hộp thư",
});
