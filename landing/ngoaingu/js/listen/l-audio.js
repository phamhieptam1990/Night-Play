/* Phát giọng đọc cho bài nghe qua lõi chung js/learn/speak-best.js (giọng thật nếu có, không thì giọng máy). Không bao giờ tự phát: chỉ chạy khi người dùng bấm.
   say(text, {speed, who, btn, onend, onNoVoice}); playLines(lines, {speed, btn, onLine(i|-1), onDone, onNoVoice}); stop(). speed 0.7 | 1 | 1.2 (nhân 0.9 = nhịp chuẩn của site).
   Luôn ưu tiên clip sinh sẵn (tốc độ bằng playbackRate giữ cao độ); người nói B dùng giọng kia của cặp nam/nữ nếu có clip. Chỉ khi không có clip mới giọng máy.
   o.btn: nút bấm để phát → có .speaking + aria-pressed (cùng trạng thái với nút loa chung) trong lúc đọc. */
import * as Speech from "../learn/speech.js";
import * as Pre from "../learn/voice-pre.js";
import { speakBest, stopSpeak, genNow, warmup } from "../learn/speak-best.js";
let run = 0, marked = null;
export const canSpeak = () => Speech.canSpeak();
const unmark = () => { if (marked) { marked.classList.remove("speaking"); marked.setAttribute("aria-pressed", "false"); marked.removeAttribute("aria-busy"); marked = null; } };
const mark = (b) => {
  if (marked === b) return;
  unmark();
  if (b) { b.classList.add("speaking", "spk-on"); b.setAttribute("aria-pressed", "true"); b.setAttribute("aria-busy", "true"); marked = b; }
};
/* gọi khi mở bài nghe: nạp sẵn index giọng A và B để lần bấm đầu có clip ngay */
export function prepare() { try { warmup("en"); Pre.load("en"); const v = Pre.otherVoice("en"); if (v) Pre.load("en", v); } catch (e) {} }
export function stop() { run++; unmark(); stopSpeak(); }
function speakTok(text, o, tok, keep) {
  if (!Speech.canSpeak()) { o.onNoVoice && o.onNoVoice(); o.onend && o.onend(); return false; }
  warmup();
  let g = -1, voice;
  if (o.who === "B") { try { voice = Pre.otherVoice("en"); if (voice) Pre.load("en", voice); } catch (e) { voice = undefined; } }
  const done = () => { if (tok !== run) return; if (g !== -1 && genNow() !== g) { run++; unmark(); return; } if (!keep) unmark(); o.onend && o.onend(); };
  const ok = speakBest(text, "en", {
    rate: (o.speed || 1) * 0.9, pitch: o.who === "B" ? 0.85 : 1.05, voice,
    onNoVoice: () => { unmark(); o.onNoVoice && o.onNoVoice(); }, onend: done,
  });
  g = genNow();
  if (!ok) { unmark(); o.onend && o.onend(); }
  return ok;
}
export const say = (text, o) => { o = o || {}; const tok = ++run; unmark(); mark(o.btn); return speakTok(text, o, tok); };
export function playLines(lines, o) {
  const tok = ++run, two = lines.some((l) => l.who === "B");
  unmark(); mark(o.btn);
  const go = (i) => {
    if (tok !== run) return;
    if (i >= lines.length) { unmark(); o.onLine && o.onLine(-1); o.onDone && o.onDone(); return; }
    o.onLine && o.onLine(i);
    speakTok(lines[i].t, { speed: typeof o.speed === "function" ? o.speed() : o.speed, who: lines[i].who, two, onNoVoice: o.onNoVoice, onend: () => setTimeout(() => go(i + 1), 280) }, tok, true);
  };
  go(0);
}
