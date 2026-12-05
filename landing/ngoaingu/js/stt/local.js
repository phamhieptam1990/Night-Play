/* Nhận dạng giọng CHẠY TRÊN MÁY (Whisper tiny) cho máy không có Web Speech API (iPhone, Firefox). Cùng hợp đồng với Speech.listen (xem learn/speech.js):
   cb: onStart, onInterim(text, finLen), onText(text, conf), onEnd(got), onError(code), silenceMs, hold. Trả hàm dừng.
   Cách giảm chờ: cắt cụm khi ngắt hơi ~0.5 s và chép NGAY trong lúc còn nói; thêm chép tạm đoạn đang nói để chữ hiện dần; nói xong chỉ còn chờ cụm cuối. */
import * as Cap from "./capture.js";
import * as Eng from "./engine.js";
import * as Bubble from "../learn/stt-bubble.js";
import { clean } from "./clean.js";
import { createTyper } from "./typer.js";
const SEG_END = 500, SEG_MAX = 12000, INTERIM_EVERY = 700, MIN_SPEECH = 250, PRE = 5, NO_SPEECH = 9000, NO_SPEECH_HOLD = 30000, DEF_END = 1200;
const LANG = { en: "english", ja: "japanese", ko: "korean", vi: null };   // chỉ dùng khi giao diện KHÔNG phải tiếng Việt
const vi = () => !/^en/i.test(document.documentElement.lang || "");
const MSG = () => (vi()
  ? { prep: "Đang tải bộ nghe giọng nói (chỉ lần đầu)", label: "Đang nghe", again: "Chưa nghe rõ, bạn nói lại nhé.", fail: "Bộ nghe gặp lỗi, thử lại hoặc gõ chữ nhé." }
  : { prep: "Downloading the voice listener (first time only)", label: "Listening", again: "Could not hear that, please try again.", fail: "The listener hit an error. Try again or type." });
const cat = (parts) => { const n = parts.reduce((a, p) => a + p.length, 0), o = new Float32Array(n); let k = 0; parts.forEach((p) => (o.set(p, k), (k += p.length))); return o; };
export const preload = () => { if (!Eng.state().ready && !(navigator.connection && navigator.connection.saveData)) Eng.preload(); };
export const supported = () => Cap.supported() && Eng.supported();
export function listenLocal(lang, cb) {
  // mixed (khung chat song ngữ, tìm từ "tất cả"): để Whisper tự nhận tiếng vì câu hay trộn Việt + Anh/Nhật/Hàn; còn lại (đọc theo câu mẫu, luyện từ) ÉP đúng tiếng đang luyện cho chính xác
  const language = cb.mixed ? null : lang in LANG ? LANG[lang] : null;
  let off = () => {}, unsub = null, done = false, stopping = false, thr = 0.02, floor = 1;
  let buf = [], pre = [], inSpeech = false, silent = 0, segMs = 0, sinceInterim = 0, segId = 0, spoke = false, idle = 0;
  const finals = [];
  /* màn gọi ẨN bong bóng nghe (rp-call.css) → trạng thái (đang tải mô hình / đang chép) báo qua cb.onStatus để hiện ở dòng thông báo của màn; chỉ xoá khi chính mình đã đặt */
  let said = false;
  let lastS = "";
  const status = (x) => { if (x === lastS) return; lastS = x; if (x) { said = true; cb.onStatus && cb.onStatus(x); } else if (said) { said = false; cb.onStatus && cb.onStatus(""); } };
  let pending = 0, interimBusy = false, voiced = false, ii = null, tStop = 0, bufN = 0, loudN = 0;   // bufN: số mẫu trong buf; loudN: bufN tại khung CÓ TIẾNG gần nhất (đoạn im lặng cuối không tính là "chưa chép")   // ii: kết quả chép tạm mới nhất { id, n, text }; tStop: lúc bấm gửi (đo độ trễ)
  const text = () => finals.join(" ").replace(/\s+/g, " ").trim();
  /* chữ hiện TỪNG CHỮ (typer.js): kết quả Whisper đến theo cụm, gõ ra dần cho người học thấy chữ "chảy" khi đang nói */
  const typer = createTyper((x, fl) => { cb.quiet || Bubble.update(x); cb.onInterim && cb.onInterim(x, fl); });
  const show = (extra) => typer.set((text() + " " + (extra || "")).trim(), text().length);
  Bubble.open(lang, () => finish());
  const stopBub = () => Bubble.close();
  function endAll(err) {
    if (done) return;
    done = true;
    typer.stop();
    status("");
    off();
    unsub && unsub();
    stopBub();
    const t = text();
    if (err && err !== "cancel") cb.onError && cb.onError(err);
    else if (t) {
      if (tStop) console.log("[stt] bấm gửi → có chữ: " + Math.round(performance.now() - tStop) + " ms");
      cb.onText && cb.onText(t, 0);
    }
    cb.onEnd && cb.onEnd(!!t && !err);
  }
  const settle = () => { if (stopping && pending === 0) endAll(spoke || text() ? null : Eng.state().ready ? "nospeech" : "cancel"); };   // "cancel": người học tắt mic khi đang tải mô hình (không phải lỗi)
  function flush() {
    if (!buf.length) return;
    const pcm = cat(buf), my = ++segId, ms = segMs, lastLoud = loudN,
      fresh = ii && ii.id === my - 1 && lastLoud - ii.n <= 4800 ? ii.text : "";   // bản chép tạm còn "tươi" (chỉ thiếu < 0.5 s cuối): dùng luôn, khỏi chép lại → gửi xong có chữ gần như tức thì
    buf = []; bufN = 0; loudN = 0; inSpeech = false; silent = 0; segMs = 0; sinceInterim = 0;
    if (ms < MIN_SPEECH) return;
    if (fresh) {
      if (ms >= 1000 || fresh.length >= 2) { finals.push(fresh); spoke = true; show(); }
      settle();
      return;
    }
    pending++;
    Eng.transcribe(pcm, language).then((r) => {
      pending--;
      if (!pending) status("");
      if (done) return;
      let t = clean(r.text);   // bỏ thẻ [Music]/(laughs) và chữ bị lặp vô hạn ("no, no, no…") của Whisper (stt/clean.js)
      if (r.error) console.warn("[stt] lỗi chép chữ:", r.error);
      if (ms < 1000 && t.length < 2) t = "";   // đoạn rất ngắn hay bị Whisper bịa chữ
      if (t) { finals.push(t); spoke = true; show(); }
      else if (!pending && !text()) status(r.error ? MSG().fail : MSG().again);   // không ra chữ: nói rõ thay vì im lặng
      settle();
    });
  }
  function interim() {
    if (interimBusy || !buf.length || Eng.busy()) return;
    interimBusy = true;
    const mine = segId, pcm = cat(buf), n = loudN;
    Eng.transcribe(pcm, language).then((r) => {
      interimBusy = false;
      if (!done && mine === segId && r.text) { const c = clean(r.text); ii = { id: mine, n, text: c }; show(c); }
    });
  }
  function finish() {
    if (stopping) return;
    stopping = true;
    tStop = performance.now();
    stopBub();   // bấm dừng: ĐÓNG bong bóng ngay (phần cuối chép nền rồi trả chữ qua onText), không để popup treo trong lúc chép
    flush();
    settle();
  }
  const endMs = cb.silenceMs || DEF_END;
  function frame(pcm, rms) {
    if (done || stopping) return;
    const dur = (pcm.length / 16000) * 1000;
    Bubble.setLevel(Math.min(1, rms * 8));
    /* ngưỡng nhận tiếng nói: nền ồn = mức nhỏ nhất gần đây (tăng rất chậm để theo kịp khi phòng ồn hơn); không hiệu chuẩn ở khung đầu vì người học có thể nói ngay khi mic mở */
    floor = Math.min(rms, floor * 1.004 + 0.0002);
    thr = Math.max(0.016, floor * 2.6 + 0.006);
    if (rms > thr) {
      if (!inSpeech) { inSpeech = true; if (!voiced) { voiced = true; cb.onVoice && cb.onVoice(); } buf = pre.slice(); bufN = buf.reduce((a, p) => a + p.length, 0); pre = []; }
      buf.push(pcm); bufN += pcm.length; loudN = bufN; silent = 0; segMs += dur; idle = 0; sinceInterim += dur;
      if (segMs >= SEG_MAX) flush();
      else if (!cb.quiet && sinceInterim >= INTERIM_EVERY && segMs >= 600) { sinceInterim = 0; interim(); }
    } else {
      idle += Eng.state().ready ? dur : 0;   // chưa nạp xong mô hình thì chưa tính "không nghe thấy gì"
      if (inSpeech) { buf.push(pcm); bufN += pcm.length; silent += dur; if (silent >= SEG_END) flush(); }
      else { pre.push(pcm); if (pre.length > PRE) pre.shift(); }
      const waiting = !spoke && !text() && !inSpeech && pending === 0;
      if (waiting && idle >= (endMs >= 30000 ? NO_SPEECH_HOLD : NO_SPEECH)) { stopping = true; endAll("nospeech"); }
      else if ((spoke || text()) && !inSpeech && idle >= endMs) finish();
    }
  }
  /* mô hình CHƯA tải: hiện màn loading (bong bóng nghe + dòng trạng thái) kèm phần trăm, tải xong mới mở micro. Người học tắt mic giữa chừng thì chỉ dừng, không báo lỗi. */
  const st = Eng.state(), loading = () => MSG().prep + " " + Eng.state().pct + "%";
  if (!st.ready) { Bubble.setLabel(MSG().prep); Bubble.update(loading()); status(loading()); Eng.preload(); }
  off = Eng.onProgress((p) => {
    if (done) return;
    if (!Eng.state().ready) (Bubble.update(MSG().prep + " " + p + "%"), status(MSG().prep + " " + p + "%"));
    else { Bubble.setLabel(MSG().label); if (!text()) Bubble.update(""); if (!pending) status(""); }
  });
  const begin = () => Cap.open(frame).then((un) => {
    if (done) return un();
    unsub = un;
    cb.onStart && cb.onStart();
  }, (e) => endAll(e && /NotAllowed|Permission/i.test(e.name) ? "denied" : e && /NotFound|Devices/i.test(e.name) ? "nomic" : "other"));
  if (st.ready) begin();
  else Eng.whenReady(600000).then((ok) => (done ? 0 : ok ? begin() : endAll("other")));   // chờ tải xong (tối đa 10 phút); tải lỗi → báo lỗi
  return () => { off(); finish(); };
}
/* màn chào chat: tải (nếu chưa) rồi đợi sẵn sàng; bỏ qua khi bật tiết kiệm dữ liệu */
export const whenReady = (ms) => (navigator.connection && navigator.connection.saveData ? Promise.resolve(false) : (Eng.preload(), Eng.whenReady(ms)));
export const isReady = () => Eng.state().ready;
export const usable = () => !Eng.state().fail;   // false: mô hình tải lỗi → speech.js lùi về Web Speech
