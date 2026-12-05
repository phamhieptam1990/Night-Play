/* Cổng "bấm để bắt đầu" của màn gọi: chưa bấm thì linh vật chưa nói (tránh chạy phụ đề khi trình duyệt chưa cho phát tiếng); bấm = cử chỉ mở khoá âm thanh rồi mới nối máy. */
import { el } from "../learn/ui-parts.js";
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>';
let passed = false;   // đã bấm bắt đầu trong lượt vào trang này: màn gọi dựng lại (AI lỗi → chế độ cơ bản) không hỏi lại
export const gatePassed = () => passed;
/* box: khung màn gọi; onStart chạy ĐÚNG trong cử chỉ bấm. Trả về hàm gỡ cổng. */
export function startGate(box, t, onStart) {
  const wrap = el("div", "rp-gate"),
    go = el("button", "rp-wl-go rp-gate-go");
  go.type = "button";
  go.innerHTML = PLAY;
  go.setAttribute("aria-label", t("rp.go"));
  go.dataset.nounlock = "1";   // tự xử lý mở khoá, không để lớp chạm-bất-kỳ-đâu xử lý trước
  const close = () => wrap.remove();
  go.onclick = () => ((passed = true), close(), onStart());
  wrap.appendChild(go);
  box.appendChild(wrap);
  go.focus({ preventScroll: true });
  return close;
}
