/* Hộp thoại bài tập ngữ pháp: đầu (tiêu đề + ✕ + thanh tiến độ) · thân một câu/lần (gq-slide.js) · chân (‹ 2/8 › hoặc Làm lại/Đóng).
   Máy tính: hộp giữa màn hình. Điện thoại: toàn màn hình. Đóng: ✕, Esc, bấm nền (máy tính), nút Back điện thoại. */
import { el } from "./vocab-dom.js";
import { slideQuiz } from "./gq-slide.js";
export function openQuiz(title, items, t, ui, opener) {
  const back = el("div", "gm-back"),
    box = el("div", "gm-box"),
    head = el("div", "gm-head"),
    x = el("button", "gm-x"),
    body = el("div", "gm-body"),
    phone = matchMedia("(max-width: 600px)").matches;
  let closed = false;
  x.type = "button";
  x.textContent = "✕";
  x.setAttribute("aria-label", t("close") !== "close" ? t("close") : "×");
  head.append(el("h3", "", title), x);
  const q = slideQuiz(items, t, ui, { onClose: () => close() });
  body.appendChild(q.main);
  box.append(head, q.bar, body, q.foot);
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", title);
  back.appendChild(box);
  const key = (ev) => ev.key === "Escape" && close(),
    pop = () => !(history.state && history.state.gq) && close(true);
  function close(fromPop) {
    if (closed) return;
    closed = true;
    q.dispose();
    document.removeEventListener("keydown", key);
    window.removeEventListener("popstate", pop);
    document.documentElement.classList.remove("gm-lock");
    back.remove();
    if (phone && !fromPop && history.state && history.state.gq) history.back();
    if (opener) opener.focus();
  }
  x.onclick = () => close();
  back.onclick = (ev) => !phone && ev.target === back && close();
  document.addEventListener("keydown", key);
  if (phone) {
    try {
      history.pushState({ gq: 1 }, "");
      window.addEventListener("popstate", pop);
    } catch (e) {}
  }
  document.documentElement.classList.add("gm-lock");
  document.body.appendChild(back);
  x.focus({ focusVisible: false });
}
