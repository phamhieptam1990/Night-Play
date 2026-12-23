/* speakBest(text, lang, opts): đọc to bằng GIỌNG TỐT NHẤT có thể — dùng chung cho mọi nút loa (js/ui/speak-btn.js).
   Cùng giao diện với Speech.speak: {rate, onstart, onend, onNoVoice} → true nếu nhận lệnh.
   1) Giọng thật (máy chủ /api/roleplay/tts qua js/rp/rp-tts-play.js) khi: công tắc 'Giọng thật cho nút loa' BẬT
      (localStorage ng-real-voice, mặc định bật) + máy chủ đang sống (cache /api/roleplay/tts/status 60 s) + chữ ≤ 280 ký tự.
      Clip chưa sẵn thì chờ tối đa 1,2 s (từ/cụm ≤ 40 ký tự: 2 s). opts.onloading() gọi khi bắt đầu chờ clip.
   0) Clip sinh sẵn (js/learn/voice-pre.js, nếu có): Pre.has → phát ngay, không chờ máy chủ.
   2) Không đủ điều kiện / máy chủ tắt / lỗi → Speech.speak (giọng máy) NGAY, không chờ. Quá 1,2 s → giọng máy, clip vẫn tải tiếp
      (keep) để lần sau có cache (rp-tts-play giữ ≤ 48 clip).
   Không prefetch hàng loạt: chỉ clip của câu đang bấm (+ prefetchNext cho 1–2 mục kế tiếp nếu nơi gọi muốn).
   stopSpeak() dừng cả giọng thật lẫn giọng máy. */
import * as Speech from "./speech.js";
import { group } from "./speak-split.js";
import { unlock } from "./audio-el.js";
const KEY = "ng-real-voice", MAXLEN = 280, MACH = 150, WAIT = 1200, WAIT_PRE = 2500, WAIT_SHORT = 2000, SHORT = 40, TTL = 60000, POLL = 40;
export const realOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };
const dv = (lang) => { try { return localStorage.getItem("ng-rp-dv-" + lang) || ""; } catch (e) { return ""; } };   // giọng máy người học chọn riêng (rp-voice-pick.js)
let T = null, tp = null, gen = 0, P = null, pp = null;
const loadPre = () => pp || (pp = import("./voice-pre.js").then((m) => (P = m), () => (P = null)));   // chưa có tệp thì bỏ qua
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
export function warmup(lang) { if (realOn() && typeof window !== "undefined") { load(); status(); loadPre().then((m) => { try { m && m.load && m.load(lang || "en"); } catch (e) {} }); } }
if (typeof window !== "undefined") window.addEventListener("ng-real-voice", () => { if (realOn() && pp) loadPre().then((m) => { try { m && m.load && m.load(document.documentElement.dataset.lang || "en"); m && m.load && m.load("vi"); } catch (e) {} }); });   // đổi nam/nữ → nạp sẵn index giọng mới
export function stopSpeak() {
  gen++;
  if (P) { try { P.stop(); } catch (e) {} }
  if (T) { try { T.stop(); } catch (e) {} }
  try { speechSynthesis.cancel(); } catch (e) {}
}
/* tải trước clip giọng thật của mục kế tiếp (slide/danh sách đang xem); chỉ khi máy chủ đã biết là sống; nơi gọi giới hạn 1–2 mục */
export function prefetchNext(text, lang) {
  if (T && realOn() && st.ok && text && text.length <= MAXLEN && T.serverOn(lang)) T.prefetch(text, lang, true);
}
/* nguồn của lệnh đọc gần nhất: "real" (clip sinh sẵn / giọng thật máy chủ) hoặc "machine" (giọng máy của thiết bị); nút loa dùng để đổi hiệu ứng (css/speak-real.css) */
let kind = "machine";
export const voiceKind = () => kind;
export const genNow = () => gen;   // số lần đã ra lệnh đọc: nơi gọi dùng để biết chuỗi onend của mình đã bị lệnh khác cắt (bấm nút loa khác)
/* opts.machine = true: ép giọng máy. opts.voice: giọng clip sinh sẵn riêng (nếu có clip) */
/* Một lệnh bấm = tối đa MỘT nguồn phát: onstart/onend chỉ bắn một lần cho mỗi lệnh; đoạn dài (> MAXLEN) tách theo câu, đọc nối tiếp từng nhóm câu (mỗi nhóm một clip giọng thật hoặc giọng máy);
   onend của nhóm này mới đọc nhóm kế, và dừng ngay nếu đã có lệnh khác / stopSpeak (gen đổi). */
export function speakBest(text, lang, opts) {
  const o = opts || {}, my = ++gen;
  if (text && !o.machine && realOn()) unlock();   // ĐỒNG BỘ trong cú bấm (trước mọi await): mở khoá thẻ audio dùng chung cho clip phát sau khi chờ index (iOS)
  let st0 = false, en0 = false;
  const once = { ...o, onstart: () => { if (!st0) { st0 = true; o.onstart && o.onstart(); } }, onend: () => { if (!en0) { en0 = true; o.onend && o.onend(); } } };
  const parts = text && text.length > MAXLEN ? group(text, MAXLEN) : [text];
  if (parts.length < 2) return run(text, lang, once, my);
  const next = (i) => {
    const last = i === parts.length - 1;
    return run(parts[i], lang, { ...once, onend: () => (last || my !== gen ? once.onend() : next(i + 1) || once.onend()), onstart: i ? undefined : once.onstart }, my);
  };
  return next(0);
}
function run(text, lang, o, my) {
  if (P) { try { P.stop(); } catch (e) {} }
  if (T) { try { T.stop(); } catch (e) {} }
  try { speechSynthesis.cancel(); } catch (e) {}
  /* giọng máy: Chrome tự dừng sau ~15 s với câu dài → tách nhóm câu ≤ MACH ký tự, đọc nối tiếp */
  const dev = () => {
    kind = "machine";
    const vo = { ...o, voiceName: o.voiceName || dv(lang) || undefined }, ps = text.length > MACH ? group(text, MACH) : [text];
    if (ps.length < 2) return Speech.speak(text, lang, vo);
    const go = (i) => {
      const last = i === ps.length - 1;
      return Speech.speak(ps[i], lang, { ...vo, onstart: i ? undefined : vo.onstart, onend: () => (last || my !== gen ? vo.onend && vo.onend() : go(i + 1) || (vo.onend && vo.onend())) });
    };
    return go(0);
  };
  if (text && !o.machine && realOn() && !o.__pre && text.length <= MAXLEN) {   // lần bấm đầu: P/index chưa nạp → chờ ngắn (≤ 2,5 s, WAIT_PRE) thay vì rơi ngay giọng máy
    const ready = P && P.ready && P.ready(lang) && (!o.voice || P.ready(lang, o.voice));
    if (!ready) {
      let go = false;
      const again = () => { if (go) return; go = true; if (my === gen) run(text, lang, { ...o, __pre: true }, my); };
      loadPre().then((m) => (m && m.load ? Promise.all([m.load(lang), o.voice ? m.load(lang, o.voice) : 0]) : 0)).then(again, again);
      setTimeout(again, WAIT_PRE);
      return true;
    }
  }
  if (text && !o.machine && realOn() && P) {
    try {
      const v = o.voice && P.has(text, lang, o.voice) ? o.voice : undefined;   // o.voice (người nói B): giọng kia của cặp; thiếu clip thì dùng giọng chính
      if ((v || P.has(text, lang)) && P.play(text, lang, { rate: o.rate, voice: v, onstart: o.onstart, onend: o.onend })) return (kind = "real"), true;
    } catch (e) {}
  } else if (realOn()) loadPre().then((m) => { try { m && m.load && m.load(lang); } catch (e) {} });   // index chưa nạp: nạp để lần sau có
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
  const wt = text.length <= SHORT ? WAIT_SHORT : WAIT;
  o.onloading && o.onloading();
  const timer = setTimeout(fall, wt), deadline = Date.now() + wt;
  Promise.all([load(), status()]).then(([m, ok]) => {
    if (settled || my !== gen) return clearTimeout(timer);
    if (!m || !ok || !m.serverOn(lang)) { clearTimeout(timer); return fall(); }
    m.prefetch(text, lang, true);   // keep: clip sống tiếp dù ta đã rơi về giọng máy → lần sau có cache
    const poll = () => {
      if (settled || my !== gen || Date.now() > deadline) return;
      if (m.failed(text, lang)) { clearTimeout(timer); return fall(); }
      if (m.isReady(text, lang)) { settled = true; clearTimeout(timer); m.unlock(); kind = "real"; m.speak(text, lang, { ...o, rate: o.rate || 0.9 }); return; }
      setTimeout(poll, POLL);
    };
    poll();
  });
  return true;
}
