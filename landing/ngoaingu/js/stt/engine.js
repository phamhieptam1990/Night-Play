/* Cầu nối tới worker Whisper: nạp mô hình (một lần), hàng đợi chép chữ tuần tự, báo tiến độ tải. Bộ nghe (models.js) do người học chọn; đổi bộ nghe = dựng lại worker. */
import { whisperCurrent, markBoot } from "./models.js";
let w = null, ready = false, nextId = 1, queue = Promise.resolve(), pct = 0, fail = null;
const waiters = new Map(), progress = new Set();
export const state = () => ({ ready, pct, fail });
export const onProgress = (f) => (progress.add(f), () => progress.delete(f));
function spawn() {
  if (w) return w;
  w = new Worker("/ngoaingu/js/stt/whisper-worker.js", { type: "module" });
  markBoot(true);   // cờ "đang tải": còn nguyên ở lần vào sau = tab đã bị tắt giữa chừng (hết bộ nhớ) → models.js tự hạ xuống bản nhẹ
  w.postMessage({ type: "cfg", cfg: whisperCurrent() });
  w.onmessage = (e) => {
    const m = e.data || {};
    if (m.type === "progress") { pct = m.pct; progress.forEach((f) => f(pct)); }
    else if (m.type === "ready") { ready = true; pct = 100; markBoot(false); progress.forEach((f) => f(100)); }
    else if (m.type === "error") { fail = m.message; markBoot(false); }
    else if (m.type === "result" && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); }
  };
  w.onerror = (e) => { fail = (e && e.message) || "worker"; waiters.forEach((r) => r({ text: "", error: fail })); waiters.clear(); };
  return w;
}
export const supported = () => typeof Worker !== "undefined" && typeof WebAssembly !== "undefined";
export function preload() { armIdle(); try { spawn().postMessage({ type: "load" }); } catch (e) { fail = String(e); } }
/* chép một đoạn PCM 16 kHz; language: "english" | "korean" | "japanese" | null (tự nhận, cho câu trộn nhiều tiếng). Các lượt xếp hàng, không chạy song song. */
/* nhả bộ nhớ khi để yên: 4 phút không chép chữ thì tắt worker (mô hình chiếm vài trăm MB); lần chép kế tiếp tự dựng lại từ bộ nhớ đệm, mất vài giây */
const IDLE_MS = 240000;
let idleT = 0;
const armIdle = () => {
  clearTimeout(idleT);
  idleT = setTimeout(() => (w && waiters.size === 0 ? release() : w && armIdle()), IDLE_MS);
};
function release() {
  if (!w) return;
  w.terminate();
  w = null; ready = false; pct = 0;
  progress.forEach((f) => f(0));
}
export function transcribe(pcm, language) {
  armIdle();
  const run = () => new Promise((ok) => {
    const id = nextId++;
    waiters.set(id, ok);
    try { spawn().postMessage({ type: "run", id, pcm, language: language || null }, [pcm.buffer]); } catch (e) { waiters.delete(id); ok({ text: "", error: String(e) }); }
  });
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p;
}
export const busy = () => waiters.size > 0;
/* chờ mô hình nạp xong (hoặc lỗi / hết ms) để màn chào quyết định vào chat; không bao giờ từ chối, lỗi thì chat vẫn dùng được bằng cách gõ chữ */
export const whenReady = (ms) => new Promise((ok) => {
  const t0 = Date.now(), iv = setInterval(() => { if (ready || fail || Date.now() - t0 > ms) { clearInterval(iv); ok(ready); } }, 250);
});
/* người học đổi bộ nghe: bỏ worker cũ (mô hình cũ), báo các lượt đang chờ là rỗng, dựng lại và tải mô hình mới */
export function reset() {
  if (w) w.terminate();
  w = null; ready = false; pct = 0; fail = null;
  waiters.forEach((r) => r({ text: "", error: "switch" }));
  waiters.clear();
  progress.forEach((f) => f(0));
  preload();
}
/* chuyển sang Web Speech: bỏ worker + mô hình để nhả bộ nhớ */
export function stop() {
  if (w) w.terminate();
  w = null; ready = false; pct = 0; fail = null;
  waiters.forEach((r) => r({ text: "", error: "switch" }));
  waiters.clear();
}
