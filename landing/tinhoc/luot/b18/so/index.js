/* Sổ tay bài 18: khai báo trang, mục lục là kệ mười ngăn. Bản chữ: ../sotay.js. */
import { book } from "../../core/garden-io-so.js";
import { PRINT } from "../sotay.js";
import { PAGES, ENTRIES } from "./pages.js";

export const lessonBook = (stage) => book(stage, "b18", "Sổ tay bài 18: Các lệnh vào ra đơn giản", PAGES, ENTRIES, PRINT);
