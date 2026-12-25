/* "Gặp trong đề" có đoạn mã: câu hỏi của core/so, thêm mã đúng dạng đề ngay dưới. */
import { quiz } from "../../core/so/kinds.js";
import { color } from "../../core/so/kind-code.js";
import { el } from "../../core/ui.js";

export function qcode(h, p) {
  const api = quiz(h, p);
  const box = el("div", { class: "so-code so-qsrc", role: "group", "aria-label": "Đoạn mã trong đề" },
    p.code.map((l) => {
      /* chữ tô màu gói trong một span: .so-ln là flex, để rời từng mảnh sẽ mất dấu cách */
      const text = el("span");
      text.innerHTML = color(l);
      return el("div", { class: "so-ln" }, [text]);
    }));
  box.style.setProperty("--ch", Math.max(24, ...p.code.map((l) => l.length)));
  h.head.append(box);
  return api;
}
