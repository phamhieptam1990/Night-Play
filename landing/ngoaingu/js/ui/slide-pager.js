/* Thanh chuyển slide DÙNG CHUNG "‹ 1/7 ›" (viên thuốc nhạt, ‹ trong suốt, số đậm giữa, › tròn đặc màu nhấn). Kiểu: css/slide-pager.css (tự nạp).
   slidePager({ prev, next, onPrev, onNext, readonly }) → { el, prev, next, n, set(i, total) } — i đếm từ 0. Tắt nút ở hai đầu; total < 2 thì ẩn. */
if (!document.querySelector("link[data-slide-pager]")) {
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = new URL("../../css/slide-pager.css", import.meta.url).href; l.dataset.slidePager = "";
  document.head.append(l);
}
const mk = (tag, cls, txt) => { const e = document.createElement(tag); e.className = cls; if (txt != null) e.textContent = txt; return e; };
export function slidePager(o) {
  const vi = !/^en/i.test(document.documentElement.lang || "vi");
  const el = mk("div", "sp" + (o.readonly ? " sp-ro" : "")), n = mk("span", "sp-n");
  n.setAttribute("aria-live", "polite");
  const btn = (cls, txt, lab, fn) => {
    const b = mk("button", "sp-b " + cls, txt);
    b.type = "button"; b.setAttribute("aria-label", lab); b.addEventListener("click", () => fn && fn());
    return b;
  };
  const prev = btn("sp-prev", "‹", o.prev || (vi ? "Trước" : "Previous"), o.onPrev), next = btn("sp-next", "›", o.next || (vi ? "Sau" : "Next"), o.onNext);
  if (o.readonly) el.append(n); else el.append(prev, n, next);
  function set(i, total) {
    n.textContent = i + 1 + "/" + total;
    prev.disabled = i <= 0; next.disabled = i >= total - 1;
    el.hidden = total < 2;
  }
  return { el, prev, next, n, set };
}
