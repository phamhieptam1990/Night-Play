/* Web Speech API: nhận giọng + đọc theo mã en-US / ja-JP / ko-KR. Không hỗ trợ -> báo để giao diện chuyển sang gõ chữ. */
import * as Bubble from "./stt-bubble.js";
export const CODE = { en: "en-US", ja: "ja-JP", ko: "ko-KR", vi: "vi-VN" };
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
/* QUY TẮC: chỉ hiện micro khi trình duyệt có Web Speech API; không có thì ẨN micro (người học gõ chữ). Không dùng nhận dạng chạy trên máy (đã gỡ Whisper). */
export const nativeOk = () => !!SR;
export const hasNative = () => !!SR;
export const canListen = () => !!SR || !!(cloud && cloud.can && cloud.can());   // trình duyệt không có Web Speech (Firefox, webview…): có gói AI thì vẫn nghe bằng bộ nghe đám mây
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
  const o = opt || {},
    v = (o.voiceName && (speechSynthesis.getVoices() || []).find((x) => x.name === o.voiceName)) || voiceFor(lang);   // voiceName: giọng máy người học chọn riêng (rp-voice-pick.js)
  /* Không tìm thấy giọng khớp KHÔNG có nghĩa là máy không đọc được: Chrome/Samsung Internet trên Android hay trả getVoices() rỗng hoặc ghi mã ngôn ngữ lạ ("eng-USA", "en_US"...).
     Cứ thử đọc theo u.lang (máy tự chọn giọng); chỉ khi trình duyệt báo lỗi mà CHƯA phát được tiếng nào thì gọi o.onNoVoice (giao diện hiện "chưa có giọng đọc"). */
  let started = false;
  let wd = 0;
  const onStart = () => { started = true; clearTimeout(wd); o.onstart && o.onstart(); };
  /* Chrome báo onerror (interrupted / not-allowed / synthesis-failed) THAY cho onend → không bắt thì câu treo tới watchdog: onerror gọi onend đúng một lần.
     Vừa cancel() mà speak() ngay thì Chrome/Safari hay rơi tiếng (shared/tts.js:67) → khi máy đang nói/đang chờ thì trễ ~60 ms. */
  let ended = false;
  const end = () => { if (ended) return; ended = true; o.onend && o.onend(); };
  const fail = (e) => {
    clearTimeout(wd);
    const c = e && e.error;   // interrupted/canceled: do câu khác ngắt (bấm loa liên tiếp), không phải thiếu giọng
    if (!v && !started && o.onNoVoice && c !== "interrupted" && c !== "canceled") o.onNoVoice();
    end();
  };
  if (!v && o.onNoVoice) wd = setTimeout(() => { if (!started) { o.onNoVoice(); } }, 3000);   // máy im lặng, không báo lỗi cũng không phát: coi như chưa có giọng
  const delay = speechSynthesis.speaking || speechSynthesis.pending ? 60 : 0;
  if (shared() && !o.voiceName) return shared().speak(text, { lang, rate: o.rate || 0.9, pitch: o.pitch, force: true, delay, onend: end, onerror: fail, onstart: onStart, onboundary: o.onboundary });
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = CODE[lang];
    if (v) u.voice = v;
    u.rate = (opt && opt.rate) || 0.9;
    if (o.pitch) u.pitch = Math.max(0.5, Math.min(2, o.pitch));
    u.onend = end;
    u.onerror = fail;
    u.onstart = onStart;
    if (o.onboundary) u.onboundary = o.onboundary;   // phụ đề karaoke: charIndex của từ đang đọc (giọng nào không phát thì phụ đề tự ước lượng)
    if (delay) setTimeout(() => { try { speechSynthesis.speak(u); } catch (e) { end(); } }, delay);
    else speechSynthesis.speak(u);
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
/* bộ nghe đám mây (Groq Whisper, rp/rp-stt-mode.js đăng ký): đang bật thì dùng thay cho Web Speech; lỗi thì tự lùi về Web Speech ở lần nghe sau */
let cloud = null;
export const setCloud = (c) => { cloud = c; };
export const cloudOn = () => !!(cloud && cloud.on());   // đang nghe bằng Groq (không phải Web Speech)
export const cloudUnlock = () => { try { cloud && cloud.unlock && cloud.unlock(); } catch (e) {} };   // gọi trong cú chạm mic
export function listen(lang, cb) {
  return cloud && (cloud.on() || (!SR && cloud.can && cloud.can() && cloud.ask && cloud.ask())) ? cloud.listen(lang, cb) : listenNative(lang, cb);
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
