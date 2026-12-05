/* Thẻ ngôn ngữ AI đánh dấu trong lời trả lời (chế độ song ngữ): {vi}…{/vi} bọc phần TIẾNG VIỆT; {en}…{/en} bọc từ/cụm TIẾNG ANH nằm TRONG câu Việt;
   phần không bọc = tiếng đang luyện. Máy chủ giữ thẻ nguyên vẹn (server/roleplay-tags.js, cùng cú pháp). Thẻ CHỈ để chọn giọng đọc: chữ hiển thị (bong bóng, phụ đề, lịch sử)
   luôn bỏ thẻ. Hàm thuần, test: scripts/ngoaingu/test-rp-voice.js. */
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
  if (!st.seen) return guess(tg.plain, target);
  return tg.runs.flatMap((r) => (r.lang ? [{ text: r.text, lang: r.lang, at: r.at }] : guess(r.text, target).map((s) => ({ ...s, at: r.at + s.at }))));
}
