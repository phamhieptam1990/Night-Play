/* Sổ tay bài 32. Bản chữ: ../sotay.js. */
import { fnBook } from "../../core/fn-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => fnBook(stage, { id: "b32", title: "Sổ tay bài 32: Ôn tập lập trình Python", pages: PAGES, entries: ENTRIES, print: PRINT });
