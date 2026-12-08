/* Đồng hồ phút AI của màn gọi: đếm giây THỰC đã trôi, chỉ khi người học đang ở màn gọi (không mở menu ⋯, ngăn Hội thoại hay popup nào, tab đang hiện).
   Popup nhận biết qua DOM (không phải sửa từng popup): thêm popup mới chỉ cần thêm selector vào POPUPS. */
const POPUPS = [
  ".rp-menu", ".rp-sheet", ".rp-toast",   // menu ⋯ (kèm cỡ chữ/giọng nói), ngăn Hội thoại, popup "chạm để bật tiếng"
  ".rp-mem", ".rp-pick", ".rp-vm-ov",   // tờ gói + bộ nhớ + đăng nhập (rp-mem), chọn tình huống, Kiểu giọng
  "[role=dialog]", "dialog[open]",
];
const shown = (n) => !n.hidden && !n.closest("[hidden]");
export function paused(doc = document) {
  if (doc.hidden) return true;
  for (const s of POPUPS) for (const n of doc.querySelectorAll(s)) if (shown(n)) return true;
  return false;
}
/* o: { lim (add(giây) -> giây còn), stopped(), onTick(), onUp(), doc, now, every (ms) } */
export function createTick(o) {
  const doc = o.doc || document, now = o.now || Date.now;
  let last = now(), acc = 0, up = false;
  const id = setInterval(() => {
    const t = now(), dt = Math.min(t - last, 2000);   // trần 2 s: bộ hẹn giờ bị đóng băng không đếm bù
    last = t;
    if (o.stopped() || up || paused(doc)) return;
    acc += dt;
    const s = Math.floor(acc / 1000);
    if (!s) return;
    acc -= s * 1000;
    const left = o.lim.add(s);
    o.onTick();
    if (left > 0) return;
    up = true;
    o.onUp();
  }, o.every || 1000);
  return { stop: () => clearInterval(id) };
}
