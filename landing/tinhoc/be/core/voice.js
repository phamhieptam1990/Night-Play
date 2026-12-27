/* Lời dẫn: loi = { khoá: ["Câu đọc đầy đủ.", "Chữ ngắn ≤ 6 từ"] }. Giọng Học Vui (window.Voice, learn/voice.js); tiếng chỉ phát sau cú chạm đầu. */
import { $, announce } from "../../luot/core/ui.js";
import { isMuted, unlock as unlockSfx } from "../../luot/core/sound.js";

let lines = {}, last = "", unlocked = false, capTimer;
export const said = [];
export function initVoice(loi) { lines = loi; }
export function unlock() { unlocked = true; unlockSfx(); }
export const speaking = () => { try { return !!window.Voice?.speaking(); } catch (e) { return false; } };
export function hush() { try { window.Voice?.stop(); } catch (e) {} }

function cap(text) {
  const c = $("#cap");
  if (!c || c.dataset.t === text) return;
  c.dataset.t = text;
  c.classList.remove("in");
  clearTimeout(capTimer);
  capTimer = setTimeout(() => { c.textContent = text; c.classList.add("in"); }, 90);
}
function speak(text) {
  hush();
  if (!unlocked || isMuted()) return;
  try { window.Voice?.say(text, "def", "vi"); } catch (e) {}
}
export function say(key) {
  const l = lines[key];
  if (!l) return;
  last = key;
  said.push(key);
  cap(l[1]);
  announce(l[0]);
  speak(l[0]);
}
export function replay() { unlock(); if (lines[last]) speak(lines[last][0]); }
/* đợi đọc xong câu đang đọc (tối đa ms) */
export function voiceDone(ms = 6000) {
  return new Promise((done) => {
    const t0 = performance.now();
    (function poll() {
      const t = performance.now() - t0;
      if (t > ms || (t > 700 && !speaking())) done();
      else setTimeout(poll, 150);
    })();
  });
}
