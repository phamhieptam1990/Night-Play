/* Sổ tay bài 30. Bản chữ: ../sotay.js. */
import { fnBook } from "../../core/fn-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => fnBook(stage, { id: "b30", title: "Sổ tay bài 30: Kiểm thử và gỡ lỗi", pages: PAGES, entries: ENTRIES, print: PRINT });
