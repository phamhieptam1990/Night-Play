/* Thẻ ngôn ngữ AI đánh dấu trong lời trả lời (chế độ song ngữ): {vi}…{/vi} bọc phần TIẾNG VIỆT; {en}…{/en} bọc từ/cụm TIẾNG ANH nằm TRONG câu Việt;
   phần không bọc = tiếng đang luyện. Máy chủ giữ thẻ nguyên vẹn (server/roleplay-tags.js, cùng cú pháp). Thẻ CHỈ để chọn giọng đọc: chữ hiển thị (bong bóng, phụ đề, lịch sử)
   luôn bỏ thẻ. Hàm thuần, test: scripts/ngoaingu/test-rp-voice.js. */
import { VI_RE, viSyllable } from "./rp-lang-seg.js";
const TAG = /\{\/?(?:vi|en)\}/gi;
const PART = /\{\/?(?:v|vi|e|en)?$/i;   // thẻ đang đến dở ở cuối mảnh: "{", "{/", "{v", "{vi", "{e", "{/en"…
export const hasTags = (t) => /\{\/?(?:vi|en)\}/i.test(String(t || ""));
/* bỏ thẻ (kể cả mẩu thẻ dở ở cuối) → chữ hiển thị */
export const strip = (t) => String(t == null ? "" : t).replace(TAG, "").replace(PART, "");
/* bộ bỏ thẻ cho luồng: push(mảnh) → chữ sạch; giữ lại mẩu thẻ dở ở cuối mảnh để ghép với mảnh sau */
export function createStripper() {
  let held = "";
  return {
    push(d) {
      const s = held + String(d == null ? "" : d),
        m = PART.exec(s);
      held = m ? m[0] : "";
      return (m ? s.slice(0, m.index) : s).replace(TAG, "");
    },
    reset() { held = ""; },
  };
}
/* Tách MỘT câu thành các đoạn { text, lang: "vi" | "en" | null, at }: lang = thẻ trong cùng đang mở (null = tiếng đang luyện); at = vị trí ký tự đoạn trong chữ đã bỏ thẻ
   (để cộng vào charIndex của phụ đề). st = { stack, seen } mang trạng thái SANG câu sau (thẻ có thể mở ở câu này, đóng ở câu sau). Đoạn chỉ có dấu câu gộp vào đoạn trước
   (khỏi đọc "chấm" bằng giọng khác). */
export function runs(text, st) {
  if (!st.stack) st.stack = [];
  const out = [];
  let plain = "";
  for (const part of String(text == null ? "" : text).split(/(\{\/?(?:vi|en)\})/i)) {
    const m = /^\{(\/?)(vi|en)\}$/i.exec(part);
    if (m) {
      const k = m[2].toLowerCase();
      st.seen = true;
      if (!m[1]) st.stack.push(k);
      else { const i = st.stack.lastIndexOf(k); if (i >= 0) st.stack.length = i; }
    } else if (part) {
      const lang = st.stack[st.stack.length - 1] || null,
        last = out[out.length - 1];
      if (last && (last.lang === lang || !/[\p{L}\p{N}]/u.test(part))) last.text += part;
      else out.push({ text: part, lang, at: plain.length });
      plain += part;
    }
  }
  return { plain, runs: out };
}
/* Kế hoạch đọc cho MỘT câu: các đoạn { text, lang, at } để đọc lần lượt. Đoạn có thẻ → theo thẻ. Đoạn KHÔNG thẻ → vẫn đoán theo chữ cái (guess = segments của rp-lang-seg.js):
   AI hay quên {vi} quanh phần tiếng Việt khi đã dùng {en}; nếu tin thẻ tuyệt đối thì "Bạn có thể chọn" bị đọc giọng Anh. Chưa có thẻ nào trong cả lượt → đoán cả câu như trước. */
export function voiceSegs(text, st, target, guess) {
  const tg = runs(text, st);
  const segs = !st.seen ? guess(tg.plain, target) : tg.runs.flatMap((r) => (r.lang ? [{ text: r.text, lang: r.lang, at: r.at }] : guess(r.text, target).map((s) => ({ ...s, at: r.at + s.at }))));
  return target === "ja" || target === "ko" ? splitCjk(segs, target) : segs;
}
/* CHỮ NHẬT/HÀN luôn đọc bằng giọng tiếng đang luyện: AI hay để từ Nhật/Hàn NẰM TRONG câu Việt ("{vi}こんにちは là xin chào.{/vi}", "Từ「ありがとう」nghĩa là…")
   hoặc dính liền chữ Việt không dấu cách → trước đây cả đoạn đọc giọng Việt, giọng Việt bỏ qua chữ Nhật/Hàn = "AI chỉ đọc tiếng Việt". Tách các cụm chữ Nhật/Hàn
   (kèm dấu câu Nhật và khoảng trắng giữa hai cụm) ra đoạn riêng; cụm chỉ có dấu câu thì giữ nguyên. */
const CJK = /[\u3000-\u303f\u3040-\u30ff\u31f0-\u31ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff9f\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]+(?:\s+[\u3000-\u303f\u3040-\u30ff\u31f0-\u31ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff9f\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]+)*/g;
const LETTER = /[\u3040-\u30ff\u31f0-\u31ff\u3400-\u9fff\uf900-\ufaff\uff66-\uff9f\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/;
const LATIN = /[A-Za-z\u00C0-\u1EF9](?:[A-Za-z\u00C0-\u1EF9'’\s-]*[A-Za-z\u00C0-\u1EF9])?/g;
/* cụm chữ La-tinh chen trong đoạn Nhật/Hàn: có dấu Việt hoặc toàn âm tiết Việt không dấu ("xin chao") → "vi"; còn lại (How are you?, coffee) → "en" (giọng Anh, không để giọng Việt đọc chữ Anh) */
const latinLang = (run) => (VI_RE.test(run) || run.split(/[\s'’-]+/).filter(Boolean).every((w) => viSyllable(w)) ? "vi" : "en");
export function splitCjk(segs, target) {
  const out = [];
  const add = (text, lang, at) => {
    if (!text) return;
    const last = out[out.length - 1];
    if (last && (last.lang === lang || !/[\p{L}\p{N}]/u.test(text))) last.text += text;   // đoạn chỉ có dấu câu/khoảng trắng: gộp vào đoạn trước
    else out.push({ text, lang, at });
  };
  for (const s of segs) {
    const mine = s.lang === target, re = mine ? LATIN : CJK, other = mine ? null : target;   // đoạn Nhật/Hàn: cụm chữ La-tinh → giọng Việt hoặc Anh (latinLang)
    let from = 0;
    for (const m of s.text.matchAll(re)) {
      if (!mine && !LETTER.test(m[0])) continue;
      add(s.text.slice(from, m.index), s.lang, s.at + from);
      add(m[0], mine ? latinLang(m[0]) : other, s.at + m.index);
      from = m.index + m[0].length;
    }
    add(s.text.slice(from), s.lang, s.at + from);
  }
  return out;
}
