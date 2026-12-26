/* Sổ tay bài 2 (kiểu phòng tranh của core/draw-so.js). Bản chữ: ../sotay.js. */
import { drawBook } from "../../core/draw-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const newBook = (stage) => drawBook(stage, { id: "b02", title: "Sổ tay bài 2: Thiết bị thông minh và xã hội", pages: PAGES, entries: ENTRIES, print: PRINT });
