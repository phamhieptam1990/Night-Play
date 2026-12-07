import { icon } from "../icons.js";
/* Sau khi xong một tình huống: gợi ý "Lưu N cụm mới vào sổ" (lấy từ phần "Cụm hữu ích" của tình huống), bấm một chạm là lưu. */
import * as NB from "../vocab/notebook.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const entry = (lang, [w, vi, r]) => ({ lang, w, vi: vi || "", r: r || "", pos: "phrase", gloss: "", ex: "" });
/* trả về phần tử gợi ý, hoặc null nếu mọi cụm đã có trong sổ */
export function saveBox(s, lang, t) {
  const fresh = (s.tips || []).filter((x) => x && x[0] && !NB.has({ lang, w: x[0] }));
  if (!fresh.length) return null;
  const box = el("div", "st-save"),
    b = el("button", "ng-btn st-save-btn", t("home.saveWords", { n: fresh.length }));
  b.type = "button";
  b.onclick = () => {
    let n = 0;
    fresh.forEach((x) => NB.has({ lang, w: x[0] }) || (NB.toggle(entry(lang, x)) && n++));
    b.disabled = true;
    b.replaceChildren(icon("check", 18), document.createTextNode(" " + t("home.saved", { n })));
  };
  box.append(el("small", "", t("home.saveHint")), b);
  return box;
}
