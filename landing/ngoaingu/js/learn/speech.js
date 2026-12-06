/* Web Speech API: nhận giọng + đọc theo mã en-US / ja-JP / ko-KR. Không hỗ trợ -> báo để giao diện chuyển sang gõ chữ. */
import * as Bubble from "./stt-bubble.js";
import { current, weak } from "../stt/models.js";
export const CODE = { en: "en-US", ja: "ja-JP", ko: "ko-KR", vi: "vi-VN" };
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
/* Không có Web Speech API (iPhone, Firefox): nhận dạng CHẠY TRÊN MÁY bằng Whisper (stt/local.js, tải mô hình lần đầu). hasNative = có API của trình duyệt. */
const LOCAL = typeof window !== "undefined" && typeof Worker !== "undefined" && typeof WebAssembly !== "undefined" && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !!(window.AudioContext || window.webkitAudioContext);
/* Người học chọn bộ nghe ở menu ⋯ (stt/models.js, rp-listener.js): Whisper (Tai Thính / Thiên Nhĩ) hoặc Web Speech (Tai Nhanh). Mặc định = Whisper nếu máy chạy được; Web Speech là dự phòng.
   useLocal() đọc lựa chọn MỖI LẦN gọi nên đổi bộ nghe có hiệu lực ngay, không cần tải lại trang. Lựa chọn nào máy không hỗ trợ thì giao diện ẩn đi (nativeOk / localOk). */
export const nativeOk = () => !!SR;
export const localOk = () => LOCAL;
const useLocal = () => LOCAL && !(SR && current().id === "web-speech");
export const hasNative = () => !!SR && !useLocal();   // true = đang dùng API gốc của trình duyệt
export const explicitNative = () => !!SR && current().id === "web-speech";   // người học tự chọn Web Speech
/* Tải sẵn mô hình lúc rảnh CHỈ ở trang chat (Học thử) và chỉ máy khoẻ + mạng tốt. Các trang khác (từ vựng…) và máy yếu: để tới lúc bấm micro mới tải, khỏi tốn RAM/mạng nền. */
const slowNet = () => { const c = typeof navigator !== "undefined" && navigator.connection; return !!c && (c.saveData === true || c.type === "cellular" || /^(slow-2g|2g|3g)$/.test(c.effectiveType || "")); };
let warmed = false;
export const canListen = () => {
  const ok = !!SR || LOCAL;
  if (ok && !warmed) { warmed = true; if (/\/(hoc-thu|try)\/?$/.test(location.pathname)) setTimeout(() => !slowNet() && !weak() && warm(), 1500); }
  return ok;
};
export const needsLocal = () => useLocal();
export const ready = (ms) => (useLocal() ? import("../stt/local.js").then((m) => m.whenReady(ms || 120000)).catch(() => false) : Promise.resolve(true));   // chờ mô hình nghe trên máy tải xong (có hạn giờ)
export const warm = () => { if (useLocal()) import("../stt/local.js").then((m) => m.preload()).catch(() => {}); };   // tải sẵn mô hình lúc rảnh (gọi từ stt-warm.js)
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
  const o = opt || {};
  if (shared()) return shared().speak(text, { lang, rate: o.rate || 0.9, pitch: o.pitch, force: true, onend: o.onend, onstart: o.onstart, onboundary: o.onboundary });
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = CODE[lang];
    u.voice = v;
    u.rate = (opt && opt.rate) || 0.9;
    if (o.pitch) u.pitch = Math.max(0.5, Math.min(2, o.pitch));
    if (o.onend) u.onend = o.onend;
    if (o.onstart) u.onstart = o.onstart;
    if (o.onboundary) u.onboundary = o.onboundary;   // phụ đề karaoke: charIndex của từ đang đọc (giọng nào không phát thì phụ đề tự ước lượng)
    speechSynthesis.speak(u);
    return true;
  } catch (e) {
    return false;
  }
}
/* tốc độ thật của câu đọc: NPTTS nhân thêm tốc độ người dùng chọn ở /voice.html (để phụ đề ước lượng đúng nhịp) */
export const rateOf = (r) => Math.max(0.5, Math.min(2, (r || 0.9) * (shared() && shared().rate ? shared().rate() : 1)));
let rec = null;
/* listen(lang, {onText(text, conf), onInterim(text, finLen), onEnd, onError, onStart, silenceMs}); trả về hàm dừng. onError(code): "denied" | "nospeech" | "unsupported" | "other".
   silenceMs > 0: chế độ liên tục, tự dừng và gửi onText khi im lặng chừng đó (kết quả cuối cũng kích hoạt). conf = độ tin cậy 0..1 (0 = không rõ). */
export function listen(lang, cb) {
  if (useLocal()) {
    let stop = null, early = false;
    const nat = () => (SR ? listenNative(lang, cb) : (cb.onError && cb.onError("unsupported"), () => {}));   // Whisper không dùng được → dự phòng Web Speech (nếu có)
    /* mô hình chưa tải: listenLocal hiện màn loading kèm phần trăm rồi mới mở micro (không lùi sang Web Speech). Chỉ khi mô hình TẢI LỖI mới dùng Web Speech (nếu máy có) */
    import("../stt/local.js").then((m) => (early ? cb.onEnd && cb.onEnd(false) : m.usable() ? (stop = m.listenLocal(lang, cb)) : (stop = nat())), () => !early && (stop = nat()));
    return () => ((early = true), stop && stop());
  }
  return listenNative(lang, cb);
}
function listenNative(lang, cb) {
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
  r.continuous = !!cb.silenceMs;
  let got = false,
    last = "",
    conf = 0,
    tm = 0;
  const fire = () => {
    clearTimeout(tm);
    if (got || !last.trim()) return;
    got = true;
    cb.onText && cb.onText(last, conf);
  };
  const stop = () => {
    try {
      r.stop();
    } catch (e) {}
  };
  Bubble.open(lang, stop);
  r.onstart = () => cb.onStart && cb.onStart();
  r.onresult = (e) => {
    let x = "",
      fin = false,
      finLen = 0;
    for (let i = r.continuous ? 0 : e.results.length - 1; i < e.results.length; i++) {
      x += e.results[i][0].transcript;
      fin = e.results[i].isFinal;
      if (fin) finLen = x.length;
      conf = e.results[i][0].confidence || 0;
    }
    last = x;
    cb.quiet || Bubble.update(x);   // quiet: không hiện chữ trực tiếp (khung chat AI sẽ tự sửa lỗi nghe nhầm rồi ghi vào hộp thoại)
    if (cb.onInterim) cb.onInterim(x, finLen);
    clearTimeout(tm);
    if (cb.silenceMs) tm = setTimeout(() => (fire(), stop()), cb.silenceMs);
    if (fin && !cb.hold) {   // hold: giữ chữ tới khi người học tự bấm gửi (stop -> onend -> fire), không tự gửi khi dứt câu
      fire();
      if (r.continuous) stop();
    }
  };
  r.onerror = (e) => {
    clearTimeout(tm);
    Bubble.close();
    /* mã lỗi của trình duyệt → mã gọn: denied = chưa cấp quyền micro; service = trình duyệt chặn dịch vụ nhận dạng (hay gặp ở trình duyệt nhúng trong IDE/Electron, hoặc tắt trong cài đặt);
       network = không kết nối được dịch vụ nhận dạng (Chrome gửi âm thanh lên máy chủ Google); nomic = không có micro */
    const c = e.error === "not-allowed" ? "denied" : e.error === "service-not-allowed" ? "service" : e.error === "network" ? "network" : e.error === "audio-capture" ? "nomic" : e.error === "no-speech" ? "nospeech" : "other";
    cb.onError && cb.onError(c, e.error);
  };
  r.onend = () => {
    Bubble.close();
    if (rec === r) rec = null;
    fire();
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
