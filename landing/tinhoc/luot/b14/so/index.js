/* Sổ tay bài 14. Bản chữ: ../sotay.js. */
import { drawBook } from "../../core/draw-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const newBook = (stage) => drawBook(stage, { id: "b14", title: "Sổ tay bài 14: Đối tượng đường và văn bản", pages: PAGES, entries: ENTRIES, print: PRINT });
