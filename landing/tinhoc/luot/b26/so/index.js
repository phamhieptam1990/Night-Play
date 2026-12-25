/* Sổ tay bài 26. Bản chữ: ../sotay.js. */
import { fnBook } from "../../core/fn-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => fnBook(stage, { id: "b26", title: "Sổ tay bài 26: Hàm trong Python", pages: PAGES, entries: ENTRIES, print: PRINT });
