/* Kiểm lỗi ngữ pháp (LanguageTool qua /api/ng/lt/check): gọi API, gộp kết quả, vẽ gạch chân trong lớp "gương" đặt dưới ô nhập. Không bao giờ ném lỗi. */
import { el } from "./t-i18n.js";
/* {ok:true, matches} | {pending:true} | {err:"rate"|"long"|"net"|"empty"} */
export async function check(text, lang) {
  if (!text.trim()) return { err: "empty" };
  if (text.length > 5000) return { err: "long" };
  try {
    const r = await fetch("/api/ng/lt/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, lang }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 429) return { err: "rate" };
    if (!r.ok) return { err: j.error === "too_long" ? "long" : "net" };
    return j.pending ? { pending: true } : { ok: true, matches: (j.matches || []).slice().sort((a, b) => a.offset - b.offset) };
  } catch (e) { return { err: "net" }; }
}
/* nhóm hiển thị: loại LanguageTool → spell | grammar | style | punct (mỗi nhóm một kiểu gạch KHÁC NHAU, không chỉ màu) */
export function kindOf(m) {
  const ty = String(m.type || ""), cat = String(m.cat || "");
  if (ty === "misspelling" || /TYPO|SPELL/.test(cat)) return "spell";
  if (cat === "PUNCTUATION" || cat === "TYPOGRAPHY" || /whitespace/.test(ty)) return "punct";
  if (ty === "style" || ty === "locale-violation" || /STYLE|REDUNDANCY|PLAIN/.test(cat)) return "style";
  return "grammar";
}
/* vẽ chữ vào gương: đoạn lỗi bọc <mark data-i>, còn lại là text thường (an toàn: dùng textContent, không innerHTML) */
export function paint(mirror, text, matches) {
  mirror.textContent = "";
  let pos = 0;
  matches.forEach((m, i) => {
    if (m.offset < pos) return;
    if (m.offset > pos) mirror.append(text.slice(pos, m.offset));
    const k = el("mark", "tw-m tw-" + kindOf(m), text.slice(m.offset, m.offset + m.length));
    k.dataset.i = i;
    mirror.append(k);
    pos = m.offset + m.length;
  });
  mirror.append(text.slice(pos) + "​");   // ký tự rộng 0 giữ chiều cao dòng cuối khi kết thúc bằng xuống dòng
}
/* mục lỗi tại vị trí con trỏ (offset ≤ pos ≤ offset+length), -1 nếu không có */
export const indexAt = (matches, pos) => matches.findIndex((m) => pos >= m.offset && pos <= m.offset + m.length);
/* áp dụng gợi ý r cho lỗi m: trả chuỗi mới + vị trí con trỏ mới */
export const applyFix = (text, m, r) => ({ text: text.slice(0, m.offset) + r + text.slice(m.offset + m.length), caret: m.offset + r.length });
/* rút lỗi gửi cho AI chấm (`lt`): đoạn sai, gợi ý đầu, lời giải thích; tối đa 15 */
export const forGrader = (text, matches) => matches.slice(0, 15).map((m) => ({ q: text.slice(m.offset, m.offset + m.length).slice(0, 80), m: m.msg, r: (m.repl && m.repl[0]) || "" }));
