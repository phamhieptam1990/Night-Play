/* Sổ tay bài 13. Bản chữ: ../sotay.js. */
import { drawBook } from "../../core/draw-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const newBook = (stage) => drawBook(stage, { id: "b13", title: "Sổ tay bài 13: Bổ sung các đối tượng đồ hoạ", pages: PAGES, entries: ENTRIES, print: PRINT });
