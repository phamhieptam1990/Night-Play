/* Đệm đáy cho thân màn Từ điển (≤600px): đo THẬT khoảng từ đỉnh thanh đáy cố định (.m-dk) tới đáy .m-fs-body rồi đặt --dk-pad (+6px).
   Không suy từ chiều cao dock: trên iOS (thanh địa chỉ thu/mở, 100dvh ≠ vùng fixed) hai hệ toạ độ lệch → thẻ bị hàng nút đè.
   css/m-dict-dock.css đọc --dk-pad. Nạp từ m-dict-dock.js. */
export function watchDockPad(dock, view, de) {
  let last = -1, raf = 0;
  const bodyEl = () => view.closest(".m-fs-body") || document.querySelector("body.vp .vp-main");   /* màn tra toàn màn hoặc trang Từ vựng (ôn thẻ ngay trong trang) */
  const measure = () => {
    raf = 0;
    const body = bodyEl();
    if (!body) return;   /* cả khi bàn phím mở: dock bám đáy visualViewport, pad = đáy thân − đỉnh dock → thẻ canh giữa vùng thấy thật (trên ô tìm) */
    const dt = dock.getBoundingClientRect().top, bb = body.getBoundingClientRect().bottom;
    if (!dock.offsetHeight || !bb) return;
    const pad = Math.max(0, Math.round(bb - dt)) + 6;
    if (Math.abs(pad - last) < 2) return;
    last = pad; de.style.setProperty("--dk-pad", pad + "px"); window.dispatchEvent(new Event("resize"));
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(measure); };
  window.addEventListener("resize", queue); window.addEventListener("orientationchange", queue);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", queue);
  if (window.ResizeObserver) { const ro = new ResizeObserver(queue); ro.observe(dock); const b = bodyEl(); if (b) ro.observe(b); }
  new MutationObserver(queue).observe(de, { attributes: true, attributeFilter: ["class", "style"] });   /* m-dk-kb bật/gỡ hay --dk-vvh đổi (dock dịch) → đo lại; --dk-pad tự đặt không lặp vì so last */
  queue();
  return queue;
}
