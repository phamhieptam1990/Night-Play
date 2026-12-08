import * as TTS from "./rp-tts-play.js";
import { cloudUnlock } from "../learn/speech.js";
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
/* gọi TRONG cử chỉ người dùng: phát một câu rỗng để mở khoá speechSynthesis + mở khoá AudioContext chung */
export function unlockAudio() {
  try {
    if (typeof speechSynthesis !== "undefined") {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  } catch (e) {}
  cloudUnlock();   // AudioContext đo âm của bộ nghe Groq (stt/cloud.js): cũng phải chạy từ trong cú chạm
  TTS.unlock();   // AudioContext CHUNG của giọng máy chủ: phải tạo/resume ngay trong cử chỉ (trước đây ctx dùng một lần rồi đóng, ctx thật tạo sau ngoài cử chỉ → iPhone không tiếng)
}
