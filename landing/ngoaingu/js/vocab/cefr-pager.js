/* Thanh trang cho CEFR: ‹ Trang x/y › — nút to ≥48px, dính đáy vùng ngón cái (trên thanh dưới), tắt nút ở hai đầu. CSS: css/m-cefr.css */
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
export function pagerBar(host, cur, pages, T, go) {
  host.className = "cf-pager";
  host.setAttribute("aria-label", T.page);
  host.replaceChildren();
  host.hidden = pages <= 1;
  if (pages <= 1) return;
  const btn = (txt, n, aria) => {
    const b = el("button", "cf-pg", txt);
    b.type = "button";
    b.setAttribute("aria-label", aria);
    b.disabled = n < 0 || n >= pages;
    b.onclick = () => go(n);
    return b;
  };
  const mid = el("span", "cf-pn");
  mid.setAttribute("aria-live", "polite");
  mid.append(T.page + " ", el("b", "", String(cur + 1)), " / " + pages);
  host.append(btn("‹", cur - 1, T.prev), mid, btn("›", cur + 1, T.next));
}
