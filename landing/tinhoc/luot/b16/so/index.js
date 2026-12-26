/* Sổ tay bài 16: khai báo trang, mục lục là kệ mười ngăn. Bản chữ: ../sotay.js. */
import { book } from "../../core/garden-io-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => book(stage, "b16", "Sổ tay bài 16: Ngôn ngữ bậc cao và Python", PAGES, ENTRIES, PRINT);
