/* ĐƯỜNG NHANH (không gọi AI): tình huống trong Kho có kịch bản sẵn (sit.d = [["A"|"B", en, vi], ...]). Khi người học nói ĐÚNG câu mong đợi của kịch bản thì trả lời NGAY bằng câu kế
   của đối tác (A) từ kịch bản: 0 ms thay vì ~1 s chờ AI, và không tốn lượt AI. Chỉ chạy khi CHẮC CHẮN khớp (điểm ≥ 93, độ dài sát câu mẫu); lệch một lần là tắt hẳn đường nhanh trong
   phiên và giao cho AI (lịch sử gồm cả các lượt kịch bản nên AI nối tiếp liền mạch). Bọc ngoài api của rp-api.js (cùng giao diện post/postStream), không đụng rp-chat.js. */
import { score } from "../learn/scoring.js";
import { put } from "./rp-vi-sub.js";
export const THRESH = 93;
/* viết tắt → dạng đầy đủ ("I'd like" = "I would like"): lệch kiểu này không được làm hỏng việc khớp câu */
const CONTR = [["i'd", "i would"], ["i'm", "i am"], ["i'll", "i will"], ["i've", "i have"], ["it's", "it is"], ["that's", "that is"], ["what's", "what is"], ["here's", "here is"], ["there's", "there is"], ["how's", "how is"], ["who's", "who is"], ["where's", "where is"],
  ["let's", "let us"], ["we're", "we are"], ["you're", "you are"], ["they're", "they are"], ["he's", "he is"], ["she's", "she is"], ["can't", "cannot"], ["won't", "will not"], ["don't", "do not"],
  ["doesn't", "does not"], ["didn't", "did not"], ["isn't", "is not"], ["aren't", "are not"], ["wouldn't", "would not"], ["couldn't", "could not"], ["shouldn't", "should not"]];
export function expand(t) {
  let s = " " + String(t || "").toLowerCase().replace(/[’‘]/g, "'") + " ";
  CONTR.forEach(([a, b]) => (s = s.split(" " + a).join(" " + b)));   // chỉ thay khi đứng đầu từ
  return s.replace(/[^\p{L}\p{N}'\s]/gu, " ").replace(/\s+/g, " ").trim();
}
const words = (s) => s.split(" ").filter(Boolean).length;
/* said có đúng là câu mong đợi exp không (người học đọc theo câu mẫu, kể cả nhận dạng giọng nói sai nhẹ KHÔNG đủ để khớp: thà để AI trả lời còn hơn nhận nhầm) */
export function matches(said, exp) {
  const a = expand(said), b = expand(exp), na = words(a), nb = words(b);
  if (!na || !nb || na > nb + 2 || na < nb - 1) return false;   // dài hơn (thêm ý) hoặc ngắn hơn nhiều: không phải câu mẫu
  const r = score(a, { a: b, r: "", alt: [] }, "en", "type");
  return !!r && (r.best || 0) >= THRESH && !(r.tips || []).some((t) => t.code === "short");
}
/* base: { post, postStream } của rp-api.js. ui/level quyết định có kèm lời dịch tiếng Việt (người mới + giao diện Việt, như câu chào song ngữ của server). Trả api cùng giao diện. */
export function withFast(sit, ui, level, base, onExpect) {
  const d = (sit && sit.d) || [],
    As = d.filter((x) => x[0] === "A"),
    Bs = d.filter((x) => x[0] === "B"),
    beginner = ui === "vi" && (level === "A1" || level === "A2");
  const replyOf = (a) => (put(a[1], a[2]), a[1]) + (beginner && a[2] ? " {vi}" + a[2] + "{/vi}" : "");   // lời đối tác đúng như sẽ nói
  let alive = d.length >= 2 && d[0][0] === "A" && Bs.length > 0,   // kịch bản bắt đầu bằng lời đối tác (A) mới có "câu mong đợi" rõ ràng
    hits = 0;
  const expect = () => alive && onExpect && As[hits + 1] && Bs[hits] && onExpect(replyOf(As[hits + 1]));   // biết trước câu sẽ đáp nếu người học nói đúng → tải sẵn giọng
  expect();
  return {
    ...base,
    async postStream(path, body, onDelta, onMood) {
      if (alive && path === "turn" && body && body.userText) {
        const exp = Bs[hits],
          nextA = As[hits + 1];
        if (body.turn === hits + 1 && exp && nextA && matches(body.userText, exp[1])) {
          hits++;
          setTimeout(expect, 0);   // tải sẵn câu đáp kế tiếp ngay
          const reply = replyOf(nextA);
          onMood && onMood("happy");
          onDelta(reply);
          // heard: câu mẫu chuẩn thay cho chữ nhận dạng (nếu nói bằng giọng và chữ khác câu mẫu) — rp-chat ghi vào hộp thoại như heard_fix của AI
          return { reply, mood: "happy", done: !Bs[hits], fast: true, ...(body.voice && body.userText.trim() !== exp[1] ? { heard: exp[1] } : {}) };
        }
        alive = false;   // lệch kịch bản (hoặc hết kịch bản): từ đây AI lo
      } else if (alive && body && body.userText) alive = false;
      return base.postStream(path, body, onDelta, onMood);
    },
  };
}

/* THỐNG KÊ trên máy (không gửi đi đâu): mỗi lượt người học ghi nhận trúng đường nhanh nào (script / intent:<id>) hay phải gọi AI → biết tỉ lệ trúng thật để quyết định soạn thêm gì.
   Xem trong console: npFastStats() hoặc localStorage ng-rp-stats. */
const SKEY = "ng-rp-stats";
export const stats = () => { try { return JSON.parse(localStorage.getItem(SKEY) || "{}"); } catch (e) { return {}; } };
export function withStats(base) {
  if (typeof window !== "undefined") window.npFastStats = stats;
  return {
    ...base,
    async postStream(path, body, onDelta, onMood) {
      const r = await base.postStream(path, body, onDelta, onMood);
      if (path === "turn" && body && body.userText) {
        const k = r && r.fast ? (r.intent ? "intent:" + r.intent : "script") : "ai", st = stats();
        st.turns = (st.turns || 0) + 1;
        if (k.startsWith("intent:")) { st.intent = st.intent || {}; st.intent[k.slice(7)] = (st.intent[k.slice(7)] || 0) + 1; st.intentTotal = (st.intentTotal || 0) + 1; }
        else st[k] = (st[k] || 0) + 1;
        try { localStorage.setItem(SKEY, JSON.stringify(st)); } catch (e) {}
        console.log("[fast] " + k + " · nhanh " + Math.round((((st.script || 0) + (st.intentTotal || 0)) / st.turns) * 100) + "% trên " + st.turns + " lượt");
      }
      return r;
    },
  };
}
