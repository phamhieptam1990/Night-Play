/* Sổ tay bài 27. Bản chữ: ../sotay.js. */
import { fnBook } from "../../core/fn-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => fnBook(stage, { id: "b27", title: "Sổ tay bài 27: Tham số của hàm", pages: PAGES, entries: ENTRIES, print: PRINT });
