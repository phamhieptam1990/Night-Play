/* Thành phần dùng chung "+ Ôn tập": thêm một từ/câu vào sổ ôn (lặp lại ngắt quãng) từ bất kỳ màn nào.
   API:  addToReview({lang, front, back, ex, source, deck}) → {ok}|{dup}|{full}|{bad}   (deck = id bộ thẻ, tuỳ chọn; thêm r = cách đọc, exl = ngôn ngữ câu ví dụ)
         reviewButton(opts) → <button> tự đổi nhãn "+ Ôn tập" → "✓ Đã thêm" / "Đã có" (không thêm trùng). */
import { addCard } from "./deck-store.js";
import * as NB from "./notebook.js";
import { tx, el, ensureCss, uiLang } from "./deck-base.js";
import { icon } from "../icons.js";
import { idOf } from "./deck-store.js";
export function addToReview(o) {
  const r = addCard(o || {});
  try {
    window.dispatchEvent(new CustomEvent("ng:review-added", { detail: { ...(o || {}), result: r } }));
  } catch (e) {}
  return r;
}
export function reviewButton(o, cls) {
  ensureCss();
  const b = el("button", "ar-btn" + (cls ? " " + cls : "")),
    ui = o.ui || uiLang(),
    have = () => NB.has({ id: idOf(o.lang || "en", o.front), lang: o.lang || "en", w: String(o.front || "").trim() });
  b.type = "button";
  b.setAttribute("aria-label", tx("addAria", null, ui) + String(o.front || ""));
  const paint = (msg, on) => {
    b.replaceChildren();
    if (on) b.append(icon("check", 16));
    b.append(document.createTextNode(msg));
    b.classList.toggle("on", !!on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  };
  const init = () => (have() ? paint(tx("have", null, ui), true) : paint(tx("add", null, ui), false));
  init();
  b.onclick = (ev) => {
    ev.stopPropagation();
    const r = addToReview(o);
    if (r.ok) paint(tx("added", null, ui), true);
    else if (r.dup) paint(tx("have", null, ui), true);
    else paint(tx(r.full ? "full" : "bad", null, ui), false);
    if (r.full || r.bad) b.classList.add("err");
  };
  return b;
}
