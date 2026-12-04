/* Khoá màn gọi: không cuộn trang, không phóng to (pinch / ctrl+cuộn / chạm đúp). Gọi lockView() khi vào màn gọi, hàm trả về mở khoá lại cho màn kết quả. */
const opts = { passive: false };
export function lockView() {
  const root = document.documentElement,
    meta = document.querySelector('meta[name="viewport"]'),
    old = meta && meta.getAttribute("content");
  if (meta) meta.setAttribute("content", "width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover");
  root.classList.add("rp-locked");
  const stop = (e) => e.preventDefault(),
    touch = (e) => e.touches && e.touches.length > 1 && e.preventDefault(),
    wheel = (e) => e.ctrlKey && e.preventDefault();
  ["gesturestart", "gesturechange", "gestureend"].forEach((t) => document.addEventListener(t, stop, opts));   // Safari iOS bỏ qua user-scalable
  document.addEventListener("touchmove", touch, opts);
  document.addEventListener("wheel", wheel, opts);
  return () => {
    ["gesturestart", "gesturechange", "gestureend"].forEach((t) => document.removeEventListener(t, stop, opts));
    document.removeEventListener("touchmove", touch, opts);
    document.removeEventListener("wheel", wheel, opts);
    root.classList.remove("rp-locked");
    if (meta && old) meta.setAttribute("content", old);
  };
}
