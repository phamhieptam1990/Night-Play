/* Sổ tay bài 12. Bản chữ: ../sotay.js. */
import { drawBook } from "../../core/draw-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const newBook = (stage) => drawBook(stage, { id: "b12", title: "Sổ tay bài 12: Phần mềm thiết kế đồ hoạ", pages: PAGES, entries: ENTRIES, print: PRINT });
