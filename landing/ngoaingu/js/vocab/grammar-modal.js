/* Khung bài tập ngữ pháp dạng hộp thoại: nền mờ, giữa màn hình (máy tính) / toàn màn hình (điện thoại). Đóng: nút ✕, Esc, bấm nền. */
import { el } from "./vocab-dom.js";
import { quiz } from "./grammar-quiz.js";
export function openQuiz(title, items, t, ui, opener) {
  const back = el("div", "gm-back"),
    box = el("div", "gm-box"),
    head = el("div", "gm-head"),
    x = el("button", "gm-x");
  x.type = "button";
  x.textContent = "✕";
  x.setAttribute("aria-label", t("close") !== "close" ? t("close") : "×");
  head.append(el("h3", "", title), x);
  box.append(head, el("div", "gm-body"));
  box.lastChild.appendChild(quiz(items, t, ui));
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", title);
  back.appendChild(box);
  const close = () => {
    document.removeEventListener("keydown", key);
    document.documentElement.classList.remove("gm-lock");
    back.remove();
    if (opener) opener.focus();
  };
  const key = (ev) => ev.key === "Escape" && close();
  x.onclick = close;
  back.onclick = (ev) => ev.target === back && close();
  document.addEventListener("keydown", key);
  document.documentElement.classList.add("gm-lock");
  document.body.appendChild(back);
  x.focus({ focusVisible: false });
}
