// Xoay máy trên iOS (iPhone/iPad) có thể để lại trang bị phóng to/lệch: mất thanh tab, hành tinh lệch phải, thẻ ra ngoài khung.
// Sau mỗi lần xoay: nếu visualViewport đang phóng >1 hoặc lệch thì đặt lại (tạm khoá scale trong meta viewport rồi trả về) và kéo về 0,0.
(() => {
  const vv = window.visualViewport, meta = document.querySelector('meta[name="viewport"]'); if (!meta) return;
  const base = meta.getAttribute('content'); let busy = false;
  const bad = () => vv && (vv.scale > 1.01 || Math.abs(vv.offsetLeft) > 1 || Math.abs(vv.offsetTop) > 1);
  const reset = () => {
    if (busy) return; window.scrollTo(0, 0);
    if (!bad() && document.documentElement.scrollLeft === 0) return;
    busy = true; meta.setAttribute('content', base + ', maximum-scale=1, minimum-scale=1');
    setTimeout(() => { meta.setAttribute('content', base); window.scrollTo(0, 0); busy = false; window.dispatchEvent(new Event('resize')); }, 120);
  };
  // Safari giữ nguyên mức phóng khi tải lại trang: đặt lại ngay lúc nạp để refresh cũng hết kẹt
  [0, 400, 1200].forEach((ms) => setTimeout(reset, ms));
  const later = () => [60, 300, 700, 1400].forEach((ms) => setTimeout(reset, ms));
  window.addEventListener('orientationchange', later);
  matchMedia('(orientation: portrait)').addEventListener('change', later);
  if (vv) vv.addEventListener('resize', () => { if (bad()) setTimeout(reset, 200); });
})();
