/* Sổ tay bài 15. Bản chữ: ../sotay.js. */
import { drawBook } from "../../core/draw-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const newBook = (stage) => drawBook(stage, { id: "b15", title: "Sổ tay bài 15: Hoàn thiện hình ảnh đồ hoạ", pages: PAGES, entries: ENTRIES, print: PRINT });
