/* Hàng chọn NGÔN NGỮ ĐANG LUYỆN (English / 日本語 / 한국어) trong menu ⋯ của màn gọi AI. Bấm một ngôn ngữ khác → onPick(l): trang chạy lại CÙNG tình huống
   bằng tiếng đó (try-main.js). row(t, cur, onPick) trả phần tử cho menu (mục { node }). */
import { el } from "../learn/ui-parts.js";
export const LANGS = [["en", "English"], ["ja", "日本語"], ["ko", "한국어"]];
export function row(t, cur, onPick) {
  const r = el("div", "rp-lg-row"),
    seg = el("div", "rp-lg-seg");
  r.append(el("span", "rp-lg-t", t("rp.pracLang")), seg);
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", t("rp.pracLang"));
  LANGS.forEach(([l, n]) => {
    const b = el("button", "rp-lg-b" + (l === cur ? " on" : ""), n);
    b.type = "button";
    b.lang = l;
    b.dataset.nounlock = "1";
    b.setAttribute("aria-pressed", String(l === cur));
    b.onclick = (e) => (e.stopPropagation(), l !== cur && onPick(l));
    seg.appendChild(b);
  });
  return r;
}
