/* Sổ tay bài 29. Bản chữ: ../sotay.js. */
import { fnBook } from "../../core/fn-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => fnBook(stage, { id: "b29", title: "Sổ tay bài 29: Nhận biết lỗi chương trình", pages: PAGES, entries: ENTRIES, print: PRINT });
