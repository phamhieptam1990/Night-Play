/* Tắt tiếng (chỉ hiện chữ + phụ đề ảo) lưu trên máy; mở khoá âm thanh khi trình duyệt chặn tự phát tiếng. */
const KEY = "ng-rp-mute";
export const isMuted = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch (e) {
    return false;
  }
};
export function setMuted(v) {
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch (e) {}
}
/* gọi TRONG cử chỉ người dùng: phát một câu rỗng để mở khoá speechSynthesis (và AudioContext nếu có) */
export function unlockAudio() {
  try {
    if (typeof speechSynthesis !== "undefined") {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  } catch (e) {}
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    if (A) {
      const c = new A();
      c.resume && c.resume();
      setTimeout(() => c.close && c.close(), 300);
    }
  } catch (e) {}
}
