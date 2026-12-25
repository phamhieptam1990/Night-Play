/* Sổ tay bài 31. Bản chữ: ../sotay.js. */
import { fnBook } from "../../core/fn-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => fnBook(stage, { id: "b31", title: "Sổ tay bài 31: Thực hành viết chương trình", pages: PAGES, entries: ENTRIES, print: PRINT });
