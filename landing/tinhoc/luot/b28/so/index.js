/* Sổ tay bài 28. Bản chữ: ../sotay.js. */
import { fnBook } from "../../core/fn-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => fnBook(stage, { id: "b28", title: "Sổ tay bài 28: Phạm vi của biến", pages: PAGES, entries: ENTRIES, print: PRINT });
