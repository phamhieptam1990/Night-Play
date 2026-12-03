/* Web Speech API: nhận giọng + đọc theo mã en-US / ja-JP / ko-KR. Không hỗ trợ -> báo để giao diện chuyển sang gõ chữ. */
import * as Bubble from "./stt-bubble.js";
export const CODE = { en: "en-US", ja: "ja-JP", ko: "ko-KR" };
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const canListen = () => !!SR;
export const canSpeak = () => typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
/* Giọng đọc DÙNG CHUNG với cả site: shared/tts.js (NPTTS) đọc cài đặt của người dùng ở /voice.html (giọng + tốc độ cho en/ja/ko, lưu "np_voice"). Không có NPTTS thì dùng cách cũ. */
const shared = () => (typeof window !== "undefined" && window.NPTTS) || null;
export function voiceFor(lang) {
  if (!canSpeak()) return null;
  if (shared()) return shared().pickVoice(lang);
  const vs = speechSynthesis.getVoices() || [],
    p = lang;
  return vs.find((v) => v.lang === CODE[lang]) || vs.find((v) => v.lang && v.lang.toLowerCase().indexOf(p) === 0) || null;
}
export function speak(text, lang, opt) {
  if (!canSpeak() || !text) return false;
  const v = voiceFor(lang);
  if (!v) return false;
  if (shared()) return shared().speak(text, { lang, rate: (opt && opt.rate) || 0.9, force: true, onend: opt && opt.onend });
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = CODE[lang];
    u.voice = v;
    u.rate = (opt && opt.rate) || 0.9;
    if (opt && opt.onend) u.onend = opt.onend;
    speechSynthesis.speak(u);
    return true;
  } catch (e) {
    return false;
  }
}
let rec = null;
/* listen(lang, {onText, onEnd, onError}); trả về hàm dừng. onError(code): "denied" | "nospeech" | "unsupported" | "other" */
export function listen(lang, cb) {
  if (!SR) {
    cb.onError && cb.onError("unsupported");
    return () => {};
  }
  try {
    if (rec) rec.abort();
  } catch (e) {}
  const r = (rec = new SR());
  r.lang = CODE[lang];
  r.interimResults = true;
  r.maxAlternatives = 1;
  r.continuous = false;
  let got = false,
    last = "";
  const stop = () => {
    try {
      r.stop();
    } catch (e) {}
  };
  Bubble.open(lang, stop);
  r.onresult = (e) => {
    const res = e.results[e.results.length - 1],
      x = res[0].transcript;
    last = x;
    Bubble.update(x);
    if (res.isFinal && !got) {
      got = true;
      cb.onText && cb.onText(x);
    }
  };
  r.onerror = (e) => {
    Bubble.close();
    const c = e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied" : e.error === "no-speech" ? "nospeech" : "other";
    cb.onError && cb.onError(c);
  };
  r.onend = () => {
    Bubble.close();
    if (rec === r) rec = null;
    if (!got && last.trim()) {
      got = true;
      cb.onText && cb.onText(last);
    }
    cb.onEnd && cb.onEnd(got);
  };
  try {
    r.start();
  } catch (e) {
    cb.onError && cb.onError("other");
  }
  return stop;
}
if (canSpeak()) {
  try {
    speechSynthesis.getVoices();
  } catch (e) {}
}
