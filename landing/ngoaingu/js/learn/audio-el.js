/* Thẻ <audio> DÙNG CHUNG của clip sinh sẵn (voice-pre.js) + mở khoá iOS.
   iPhone chỉ cho audio.play() nếu LỆNH ĐẦU TIÊN trên thẻ nằm trong cử chỉ người dùng; nếu clip phát sau await (chờ nạp index) thì bị chặn.
   → speak-best.js gọi unlock() ĐỒNG BỘ ngay trong cú bấm (trước mọi await): phát một wav im lặng trên chính thẻ này, sau đó thẻ phát mp3 thoải mái. */
let el = null, fresh = true;
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
export const getEl = () => {
  if (!el && typeof Audio !== "undefined") el = new Audio();
  return el;
};
export const markUsed = () => { fresh = false; };   // voice-pre.play() đã gán src thật: không cần mở khoá nữa
export function unlock() {
  if (!fresh) return;
  const a = getEl();
  if (!a || (a.getAttribute("src") || "")) return;
  fresh = false;
  try {
    a.src = SILENT;
    const p = a.play();
    const back = () => { if (a.src === SILENT) { try { a.pause(); a.removeAttribute("src"); } catch (e) {} } };   // đã có mp3 thật thì không đụng
    p && p.then ? p.then(back, () => { fresh = true; }) : back();
  } catch (e) { fresh = true; }
}
