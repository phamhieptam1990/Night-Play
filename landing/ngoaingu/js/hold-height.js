/* Giữ chiều cao một khối trong lúc nó được dựng lại, để trang không bị co ngắn rồi tự cuộn lên đầu. */
export function hold(el) {
  if (el && !el.style.minHeight) el.style.minHeight = el.offsetHeight + "px";
}
export function release(el) {
  if (el) el.style.minHeight = "";
}
/* chạy fn (dựng lại giao diện) mà vẫn giữ vị trí cuộn; giữ chiều cao qua lúc "đang tải" nếu keep = true */
export function rebuild(el, fn, keep) {
  const y = window.scrollY;
  hold(el);
  fn();
  if (!keep) release(el);
  if (window.scrollY !== y) window.scrollTo(0, y);
}
