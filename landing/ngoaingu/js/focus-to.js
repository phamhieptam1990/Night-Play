/* Đưa phần tử vừa thay đổi vào khung nhìn sau khi bấm nút. Chừa lề dưới thanh đầu trang bằng scroll-margin trong CSS. */
export function focusTo(el, block) {
  if (!el) return;
  requestAnimationFrame(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: block || "nearest", behavior: reduce ? "auto" : "smooth" });
  });
}
