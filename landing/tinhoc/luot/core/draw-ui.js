/* Mảnh giao diện chung của xưởng đồ hoạ: khách Mèo Mây có bong bóng lời, khung tranh tĩnh, bảng màu có tên. Kiểu: draw.css. */
import { el } from "./ui.js";
import { picture } from "./draw-render.js";
import { catDoc } from "./draw-cat.js";

export const guest = (mood, text, big) => el("div", { class: "guest" + (big ? " big-guest" : "") },
  [picture(catDoc(mood), "Cô chủ quán Mèo Mây"), el("p", { class: "bubble", text })]);
/* tờ vẽ chỉ để xem, giữ đúng tỉ lệ, to nhất vừa chỗ trống */
export function art(doc, label, cls = "") {
  const paper = el("div", { class: "paper still " + cls }, [picture(doc, label)]);
  paper.style.setProperty("--r", doc.w / doc.h);
  return el("div", { class: "frame" }, [paper]);
}
