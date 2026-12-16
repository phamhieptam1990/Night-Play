/* speakBest(text, lang, opts): đọc to bằng GIỌNG TỐT NHẤT có thể — dùng chung cho mọi nút loa (js/ui/speak-btn.js).
   Cùng giao diện với Speech.speak: {rate, onstart, onend, onNoVoice} → true nếu nhận lệnh.
   1) Giọng thật (máy chủ /api/roleplay/tts qua js/rp/rp-tts-play.js) khi: công tắc 'Giọng thật cho nút loa' BẬT
      (localStorage ng-real-voice, mặc định bật) + máy chủ đang sống (cache /api/roleplay/tts/status 60 s) + chữ ≤ 280 ký tự.
      Clip chưa sẵn thì chờ tối đa 1,2 s.
   2) Không đủ điều kiện / máy chủ tắt / lỗi → Speech.speak (giọng máy) NGAY, không chờ. Quá 1,2 s → giọng máy, clip vẫn tải tiếp
      (keep) để lần sau có cache (rp-tts-play giữ ≤ 48 clip).
   Không prefetch hàng loạt: chỉ clip của câu đang bấm (+ prefetchNext cho 1–2 mục kế tiếp nếu nơi gọi muốn).
   stopSpeak() dừng cả giọng thật lẫn giọng máy. */
import * as Speech from "./speech.js";
const KEY = "ng-real-voice", MAXLEN = 280, WAIT = 1200, TTL = 60000, POLL = 40;
export const realOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };
const dv = (lang) => { try { return localStorage.getItem("ng-rp-dv-" + lang) || ""; } catch (e) { return ""; } };   // giọng máy người học chọn riêng (rp-voice-pick.js)
let T = null, tp = null, gen = 0;
const st = { ok: null, at: 0, p: null };
const load = () => tp || (tp = import("../rp/rp-tts-play.js").then((m) => (T = m), () => (tp = null)));
function status() {
  const now = Date.now();
  if (st.p && now - st.at < TTL) return st.p;
  st.at = now;
  st.p = fetch("/api/roleplay/tts/status").then((r) => (r.ok ? r.json() : null)).then((j) => (st.ok = !!(j && j.tts)), () => (st.ok = false));
  return st.p;
}
/* gọi sớm (khi trang có nút loa): nạp module giọng thật + hỏi máy chủ, để lần bấm đầu không phải chờ */
export function warmup() { if (realOn() && typeof window !== "undefined") { load(); status(); } }
export function stopSpeak() {
  gen++;
  if (T) { try { T.stop(); } catch (e) {} }
  try { speechSynthesis.cancel(); } catch (e) {}
}
/* tải trước clip giọng thật của mục kế tiếp (slide/danh sách đang xem); chỉ khi máy chủ đã biết là sống; nơi gọi giới hạn 1–2 mục */
export function prefetchNext(text, lang) {
  if (T && realOn() && st.ok && text && text.length <= MAXLEN && T.serverOn(lang)) T.prefetch(text, lang, true);
}
export const genNow = () => gen;   // số lần đã ra lệnh đọc: nơi gọi dùng để biết chuỗi onend của mình đã bị lệnh khác cắt (bấm nút loa khác)
/* opts.machine = true: ép giọng máy (đổi tốc độ ≠ chuẩn hoặc đổi cao độ theo người nói: giọng thật chỉ đổi tốc độ bằng playbackRate nên méo tiếng) */
export function speakBest(text, lang, opts) {
  const o = opts || {}, my = ++gen;
  if (T) { try { T.stop(); } catch (e) {} }
  try { speechSynthesis.cancel(); } catch (e) {}
  const dev = () => Speech.speak(text, lang, { ...o, voiceName: o.voiceName || dv(lang) || undefined });
  const fresh = Date.now() - st.at < TTL;
  if (!text || o.machine || !realOn() || text.length > MAXLEN || (fresh && st.ok === false)) { if (!fresh && st.ok === false) status(); return dev(); }
  if (T) { try { T.unlock(); } catch (e) {} }   // iPhone: AudioContext chỉ mở khoá được trong cử chỉ người dùng
  if (T && fresh && st.ok && !T.serverOn(lang)) return dev();
  let settled = false;
  const fall = () => {
    if (settled) return;
    settled = true;
    if (my !== gen) return;
    if (!dev()) { o.onNoVoice && o.onNoVoice(); o.onend && o.onend(); }
  };
  const timer = setTimeout(fall, WAIT), deadline = Date.now() + WAIT;
  Promise.all([load(), status()]).then(([m, ok]) => {
    if (settled || my !== gen) return clearTimeout(timer);
    if (!m || !ok || !m.serverOn(lang)) { clearTimeout(timer); return fall(); }
    m.prefetch(text, lang, true);   // keep: clip sống tiếp dù ta đã rơi về giọng máy → lần sau có cache
    const poll = () => {
      if (settled || my !== gen || Date.now() > deadline) return;
      if (m.failed(text, lang)) { clearTimeout(timer); return fall(); }
      if (m.isReady(text, lang)) { settled = true; clearTimeout(timer); m.unlock(); m.speak(text, lang, { ...o, rate: o.rate || 0.9 }); return; }
      setTimeout(poll, POLL);
    };
    poll();
  });
  return true;
}
