/* Hàm nhỏ: số thẻ đến hạn trong một danh sách thẻ. */
import { isDue } from "./srs.js";
export const dueOf = (cs) => cs.filter((e) => isDue(e)).length;
