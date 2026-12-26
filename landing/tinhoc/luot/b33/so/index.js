/* Sổ tay bài 33. Bản chữ: ../sotay.js. */
import { drawBook } from "../../core/draw-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const newBook = (stage) => drawBook(stage, { id: "b33", title: "Sổ tay bài 33: Nghề thiết kế đồ hoạ", pages: PAGES, entries: ENTRIES, print: PRINT });
