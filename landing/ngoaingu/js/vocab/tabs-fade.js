/* Thanh tab chủ đề cuộn ngang: đặt class can-l / can-r khi còn nội dung ở mép trái / phải để CSS (m-vocab.css) làm mờ mép báo còn cuộn được. */
export function watchTabsFade(tabs) {
  if (!tabs) return;
  const upd = () => {
    const max = tabs.scrollWidth - tabs.clientWidth;
    tabs.classList.toggle("can-l", tabs.scrollLeft > 4);
    tabs.classList.toggle("can-r", max > 4 && tabs.scrollLeft < max - 4);
  };
  tabs.addEventListener("scroll", upd, { passive: true });
  addEventListener("resize", upd);
  new MutationObserver(upd).observe(tabs, { childList: true, subtree: true });
  requestAnimationFrame(upd);
}
