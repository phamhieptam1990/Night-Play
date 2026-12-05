/* Phản hồi TỨC THÌ (cảm giác AI trả lời liền): ngay khi người học gửi câu, linh vật gật đầu + nói một tiếng đệm ngắn có sẵn ("Mm-hm", "Oh wow") TRƯỚC khi AI trả lời
   (~1-2 s). Không tốn mạng. Chọn theo nội dung (khen/hỏi/buồn/thường) để không lạc cảm xúc; server được báo `reacted` để AI khỏi mở đầu bằng tiếng đệm nữa.
   pick() là hàm thuần (test). ack() đọc bằng giọng chung, chỉ khi không tắt tiếng và máy đã cho phép phát tiếng. */
import { speak, canSpeak } from "../learn/speech.js";

const SAD = /\b(sick|sad|tired|worried|worry|bad|hate|lost|died|dead|hurt|pain|problem|angry|stress(?:ed)?|lonely|afraid|scared|cry|crying|sorry|failed|fired|broke|broken)\b/i;
const HAPPY = /\b(great|love|loved|awesome|amazing|won|win|promotion|passed|birthday|excited|best|wonderful|happy|finally|got the job)\b/i;
const ASK = /\?\s*$|^(what|why|how|when|where|who|which|can|could|do|does|did|is|are|should|would)\b/i;
const LINES = {
  sad: ["Mm, I'm listening.", "Oh... go on."],
  happy: ["Oh wow!", "Ooh, nice!"],
  ask: ["Hmm, good question.", "Ooh, let me think."],
  long: ["Mm-hm, I see.", "Right, got it."],
  short: ["Okay!", "Mm-hm!", "Sure!"],
};
/* trả { kind, line } hoặc null nếu không có gì đáng nói */
export function pick(text, rnd = Math.random) {
  const s = String(text || "").trim();
  if (!s) return null;
  const kind = SAD.test(s) ? "sad" : HAPPY.test(s) ? "happy" : ASK.test(s) ? "ask" : s.split(/\s+/).length > 8 ? "long" : "short";
  const a = LINES[kind];
  return { kind, line: a[Math.floor(rnd() * a.length)] };
}
/* nói ngay; trả về true nếu đã nói (để báo server) */
export function ack(text, { muted } = {}) {
  if (muted || !canSpeak()) return false;
  if (typeof navigator !== "undefined" && navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;
  const p = pick(text);
  return !!(p && speak(p.line, "en", { rate: 1.05 }));
}
export { LINES };
