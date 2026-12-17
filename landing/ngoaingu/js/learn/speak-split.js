/* Tách đoạn dài thành các câu cho nút loa (speak-best.js) và ước lượng phần CHƯA đọc khi giọng thật dừng giữa chừng (rp/rp-tts-play.js).
   - sentences(text): các câu (giữ dấu câu cuối). - group(text, max): gộp câu liền nhau thành các đoạn ≤ max ký tự (câu quá dài thì cắt ở dấu phẩy / khoảng trắng).
   - restAfter(text, sec): giọng thật mới tải được `sec` giây âm thanh (rate 1) → phần chữ còn lại, bắt đầu ở ranh giới câu gần nhất (thà đọc lặp chút ít còn hơn bỏ sót); "" nếu coi như đã đọc xong.
   - expectSec(text): thời lượng dự kiến của cả đoạn (KOKORO ~0,057 s/ký tự, trung vị 1.754 clip lesson). */
export const SEC_PER_CHAR = 0.057;
export const expectSec = (t) => t.length * SEC_PER_CHAR;
export const sentences = (text) => String(text || "").replace(/\s+/g, " ").trim().match(/[^.!?…。！？]+[.!?…。！？]*["')\]]*\s*/g)?.map((s) => s.trim()).filter(Boolean) || [];
function cut(s, max) {
  const out = [];
  while (s.length > max) {
    let i = Math.max(s.lastIndexOf(",", max), s.lastIndexOf("，", max), s.lastIndexOf(";", max)), j = s.lastIndexOf(" ", max);
    i = i > max * 0.4 ? i + 1 : j > max * 0.4 ? j : max;
    out.push(s.slice(0, i).trim()); s = s.slice(i).trim();
  }
  if (s) out.push(s);
  return out;
}
export function group(text, max) {
  const out = []; let cur = "";
  for (const s of sentences(text).flatMap((x) => cut(x, max))) {
    if (cur && (cur + " " + s).length > max) { out.push(cur); cur = s; } else cur = cur ? cur + " " + s : s;
  }
  if (cur) out.push(cur);
  return out.length ? out : [String(text || "").trim()].filter(Boolean);
}
export function restAfter(text, sec) {
  const ss = sentences(text);
  if (ss.length < 2) return "";
  let best = 1, bd = 1e9, cum = 0;
  for (let i = 0; i < ss.length; i++) {
    if (i >= 1) { const d = Math.abs(cum * SEC_PER_CHAR - sec); if (d < bd) { bd = d; best = i; } }
    cum += ss[i].length + 1;
  }
  return ss.slice(best).join(" ");
}
