/* Phản hồi TỨC THÌ (cảm giác AI trả lời liền): ngay khi người học gửi câu, linh vật gật đầu + nói một tiếng đệm ngắn có sẵn ("Mm-hm", "Oh wow") TRƯỚC khi AI trả lời
   (~1-2 s). Không tốn mạng. Chọn theo nội dung (khen/hỏi/buồn/thường) để không lạc cảm xúc; server được báo `reacted` để AI khỏi mở đầu bằng tiếng đệm nữa.
   pick() là hàm thuần (test). ack() đọc bằng giọng chung, chỉ khi không tắt tiếng và máy đã cho phép phát tiếng. */
import { canSpeak } from "../learn/speech.js";
import * as TTS from "./rp-tts-play.js";   // giọng máy chủ (cùng giọng với AI); câu đệm phải được tải sẵn thì mới phát (tức thì)

const SAD = /\b(sick|sad|tired|worried|worry|bad|hate|lost|died|dead|hurt|pain|problem|angry|stress(?:ed)?|lonely|afraid|scared|cry|crying|sorry|failed|fired|broke|broken)\b/i;
const HAPPY = /\b(great|love|loved|awesome|amazing|won|win|promotion|passed|birthday|excited|best|wonderful|happy|finally|got the job)\b/i;
const ASK = /\?\s*$|^(what|why|how|when|where|who|which|can|could|do|does|did|is|are|should|would)\b/i;
const LINES = {
  /* phản hồi theo nội dung (ack): mỗi loại nhiều câu, đi qua "túi xáo trộn" nên không lặp liền nhau. sad KHÔNG có dấu "!" (đồng cảm, không hớn hở) */
  sad: ["Mm, I'm listening.", "Oh... go on.", "I hear you.", "Oh, that sounds hard.", "Mm, tell me more.", "I'm here, go on.", "Oh no... okay.", "Take your time."],
  happy: ["Oh wow!", "Ooh, nice!", "That's great!", "Yay, love that!", "Awesome!", "Oh, how fun!", "Well done!", "Brilliant!", "That's so cool!", "Ahh, lovely!"],
  ask: ["Hmm, good question.", "Ooh, let me think.", "Great question!", "Mm, let me see.", "Ah, interesting one.", "Hmm, hold on.", "Oh, I like that.", "Good one, hmm.", "Ooh, tricky one!", "Mm, good thought."],
  long: ["Mm-hm, I see.", "Right, got it.", "Ahh, okay.", "I follow you.", "Oh, I get it.", "Mm, makes sense.", "Okay, noted.", "Yes, yes, I see.", "Right, right.", "Ah, that's clear."],
  short: ["Okay!", "Mm-hm!", "Sure!", "Right!", "Got it!", "Ooh!", "Alright!", "Yep!", "Nice!", "Oh, okay!"],
  /* lúc chờ chép chữ + AI nghĩ (chưa biết người học nói gì → câu trung tính); stall = chờ lâu hơn ~5 s */
  wait: ["Hmm, let me think.", "Ooh, interesting!", "Let me see...", "Mm-hm, one sec.", "Ahh, I see.", "Okay, okay...", "Oh, good one!", "Give me a sec.", "Mm, I'm thinking.", "Oh, nice one!",
    "Hold on a moment.", "Ahh, right.", "Let me think...", "Ooh, okay!", "Hmm, hmm...", "Wait, wait...", "Oh, I see!", "Mm, good point.", "Ah, one second.", "Let's see...",
    "Okay, got you.", "Ooh, I like it.", "Give me a moment.", "Oh, really?"],
  stall: ["Still thinking...", "Almost there!", "Just a moment.", "Hang on, nearly there.", "Bear with me!", "One more second.", "Hmm, still here.", "Nearly done!", "Thanks for waiting.", "Give me a tick."],
  /* bản tiếng Việt cho người mới (A1-A2, giao diện Việt): đọc bằng giọng Việt (rp-chat.js chọn ngẫu nhiên giữa hai bản) */
  waitVi: ["Để mình nghĩ nhé.", "Ừm, hay đấy!", "Chờ mình chút nhé.", "À, mình hiểu rồi.", "Câu này hay nha!", "Để xem nào...", "Mình nghe rồi nè.", "Khoan, mình nghĩ đã.", "Ồ, thú vị đấy!", "Được rồi, đợi chút.", "Ừm, mình đang nghĩ.", "Ồ, vậy hả?"],
  stallVi: ["Sắp xong rồi nè!", "Chờ mình xíu nhé.", "Mình đang nghĩ nè.", "Gần xong rồi nha!", "Cảm ơn bạn nhé.", "Thêm một chút nữa."],
};
/* biểu cảm ngẫu nhiên của linh vật lúc chờ (đều có trong danh sách MOODS của server) */
const WAIT_MOODS = ["curious", "playful", "surprised", "excited"];
/* trả { kind, line } hoặc null nếu không có gì đáng nói */
export function pick(text, rnd = Math.random) {
  const s = String(text || "").trim();
  if (!s) return null;
  const kind = SAD.test(s) ? "sad" : HAPPY.test(s) ? "happy" : ASK.test(s) ? "ask" : s.split(/\s+/).length > 8 ? "long" : "short";
  const a = LINES[kind];
  return { kind, line: a[Math.floor(rnd() * a.length)] };
}
/* giọng biểu cảm theo mood AI chọn (mood tới trước câu chữ): nhân vào tốc độ + cao độ khi đọc. Nhẹ tay: máy đọc quá cao/nhanh nghe giả. */
export const TONES = {
  happy: { rate: 1.04, pitch: 1.1 }, excited: { rate: 1.1, pitch: 1.18 }, curious: { rate: 1, pitch: 1.08 }, sympathetic: { rate: 0.92, pitch: 0.92 },
  proud: { rate: 1, pitch: 1.05 }, surprised: { rate: 1.05, pitch: 1.16 }, playful: { rate: 1.06, pitch: 1.12 }, neutral: {},
};
/* "túi xáo trộn": đi hết mọi phần tử rồi mới xáo lại, và phần tử đầu của lượt mới KHÁC phần tử cuối lượt cũ → không bao giờ lặp liền nhau */
const bags = {}, lastOf = {};
export function bag(name, arr, rnd = Math.random) {
  let b = bags[name];
  if (!b || !b.length) {
    b = bags[name] = arr.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    if (b.length > 1 && b[0] === lastOf[name]) b.push(b.shift());
  }
  return (lastOf[name] = b.shift());
}
export const waitMood = () => bag("mood", WAIT_MOODS);
const canTalk = (muted) => !(muted || !canSpeak() || (typeof navigator !== "undefined" && navigator.userActivation && !navigator.userActivation.hasBeenActive));
/* ƯU TIÊN câu ĐÃ tải sẵn giọng máy chủ (phát tức thì, cùng giọng AI), không lặp câu vừa nói; chưa có câu nào sẵn → túi xáo trộn như cũ */
const lastReady = {};
function choose(name, arr, lang) {
  const r = arr.filter((l) => TTS.isReady(l, lang) && l !== lastReady[name]);
  if (!r.length) return bag(name, arr);
  return (lastReady[name] = r[Math.floor(Math.random() * r.length)]);
}
/* đọc câu đệm: đã sẵn → giọng máy chủ; giọng máy chủ đang bật nhưng chưa sẵn → bỏ qua (tránh đổi giọng giữa chừng); không có giọng máy chủ → giọng máy như cũ.
   filler:true = kênh riêng của rp-tts-play: speaker.stop() lúc gửi KHÔNG cắt câu đệm; câu AI đầu tới thì chờ câu đệm xong (≤ 1,2 s) */
const say = (text, lang, o) => (TTS.isReady(text, lang) || !TTS.serverOn(lang) ? TTS.speak(text, lang, { ...o, filler: true }) : false);
/* nói ngay; trả về true nếu đã nói (để báo server). Câu chọn theo loại nội dung, không lặp lại câu vừa nói */
export function ack(text, { muted } = {}) {
  if (!canTalk(muted)) return false;
  const p = pick(text);
  return !!(p && say(choose(p.kind, LINES[p.kind], "en"), "en", { rate: 1.05 }));
}
/* nói câu đệm khi vừa bấm gửi (kind "wait") hoặc khi chờ quá lâu (kind "stall"); trả về true nếu đã nói */
export function filler(kind, { muted, vi } = {}) {
  const k = vi && LINES[kind + "Vi"] ? kind + "Vi" : kind;   // vi: câu tiếng Việt (giọng Việt) cho người mới
  const lang = vi && k !== kind ? "vi" : "en";
  return canTalk(muted) && !!LINES[k] && !!say(choose(k, LINES[k], lang), lang, { rate: 1.05 });
}
/* danh sách câu đệm tải sẵn (nhóm nhỏ mỗi loại, nhiều loại nhất trước): [[text, lang], ...] */
const head = (k, n, lang) => (LINES[k] || []).slice(0, n).map((x) => [x, lang]);
export const warmItems = () => [...head("wait", 6, "en"), ...head("short", 4, "en"), ...head("ask", 3, "en"), ...head("long", 3, "en"), ...head("happy", 3, "en"), ...head("sad", 3, "en"), ...head("stall", 2, "en"), ...head("waitVi", 3, "vi"), ...head("stallVi", 1, "vi")];
TTS.setWarmList(warmItems);
export { LINES };
