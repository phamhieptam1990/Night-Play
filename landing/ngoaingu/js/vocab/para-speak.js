/* 🔊 Đọc to cho Dịch đoạn (para-trans.js): giọng thật của máy chủ (/api/roleplay/tts — Kokoro/VieNeu/Melo, qua js/rp/rp-tts-play.js, tự lùi về giọng máy
   speechSynthesis khi máy chủ lỗi/bận/chậm). Đoạn dài: tách từng câu, đọc nối tiếp. Bấm lại = dừng. Nút đang đọc: lớp .on + aria-pressed. */
let TTS = null, gen = 0, cur = null;
const load = () => TTS || (TTS = import("../rp/rp-tts-play.js"));
/* tách câu (≤280 ký tự/câu; câu quá dài cắt ở dấu phẩy/khoảng trắng) */
export function split(text) {
  const out = [];
  String(text || "").split(/\n+|(?<=[.!?。！？])\s*/).map((s) => s.trim()).filter(Boolean).forEach((s) => {
    while (s.length > 280) {
      const k = Math.max(s.lastIndexOf(",", 280), s.lastIndexOf("、", 280), s.lastIndexOf(" ", 280));
      const n = k > 40 ? k + 1 : 280;
      out.push(s.slice(0, n).trim()); s = s.slice(n).trim();
    }
    if (s) out.push(s);
  });
  return out;
}
function mark(btn, on, lb) {
  if (!btn) return;
  btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on ? "true" : "false");
  if (lb) btn.setAttribute("aria-label", on ? lb.stop : lb.play);
}
export function stop() {
  gen++;
  if (cur) { mark(cur.btn, false, cur.lb); cur = null; }
  load().then((T) => T.stop(true)).catch(() => {});
  try { speechSynthesis.cancel(); } catch (e) {}
}
/* btn: nút 🔊, lb: {play, stop} nhãn trợ năng; onNoVoice khi không đọc được */
export async function toggle(btn, text, lang, lb, onNoVoice) {
  const same = cur && cur.btn === btn;
  if (cur) stop();
  if (same) return;
  const parts = split(text);
  if (!parts.length) return;
  const me = ++gen;
  cur = { btn, lb }; mark(btn, true, lb);
  let T;
  try { T = await load(); T.unlock(); } catch (e) { T = null; }
  const done = () => { if (me === gen) { mark(btn, false, lb); cur = null; } };
  const next = (i) => {
    if (me !== gen) return;
    if (i >= parts.length) return done();
    const ok = T && T.speak(parts[i], lang, { rate: 0.9, onend: () => next(i + 1), onNoVoice });
    if (!ok) { onNoVoice && onNoVoice(); done(); }
  };
  next(0);
}
