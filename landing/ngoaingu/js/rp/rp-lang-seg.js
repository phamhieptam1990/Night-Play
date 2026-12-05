/* TÁCH NGÔN NGỮ TRONG MỘT CÂU để đọc mỗi đoạn bằng đúng giọng (câu "Itinerary là lịch trình." = giọng Anh đọc "Itinerary", giọng Việt đọc phần còn lại).
   Không cần khoá/thẻ đánh dấu từ AI: tự nhận từ qua chữ cái. Từ có dấu tiếng Việt → Việt; từ chỉ có chữ La-tinh không dấu → ngôn ngữ đang học;
   từ "trung tính" (âm tiết Việt không dấu như cho/con/ba, số, dấu câu) theo từ rõ ràng kế tiếp. Hàm thuần, kiểm bằng scripts/ngoaingu/test-rp-voice.js. */
export const VI_RE = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
/* âm tiết tiếng Việt viết không dấu (hoặc từ ngắn dễ lẫn): không tự quyết định ngôn ngữ, theo từ rõ ràng đứng sau */
const NEUTRAL = new Set("ba be bo bu ca cu co cha cho chi con can da de di do du ga ha hai hay he ho hoc khi la le li lo lu ma me mi mo mu na nha nay no nu ra re ri ro ru sa se so ta te ti to tu va ve vi vo xa xe xi".split(" "));
const EDGE = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

/* cls của một từ: "v" (Việt rõ), "e" (ngôn ngữ đang học rõ), "n" (trung tính) */
function classify(tok) {
  const w = tok.replace(EDGE, "");
  if (!w || /^\p{N}+$/u.test(w)) return "n";
  if (VI_RE.test(w)) return "v";
  if (/^[A-Za-z'’-]+$/.test(w)) return NEUTRAL.has(w.toLowerCase()) ? "n" : "e";
  return "e";   // chữ khác (Nhật, Hàn, Trung…) là ngôn ngữ đang học
}
/* Trả [{ text, lang, at }]: at = vị trí ký tự bắt đầu đoạn trong câu gốc (để dịch charIndex của phụ đề). Câu một ngôn ngữ → đúng một đoạn. */
export function segments(text, target) {
  text = String(text || "");
  const toks = [];
  for (const m of text.matchAll(/\S+/g)) toks.push({ at: m.index, c: classify(m[0]) });
  const one = [{ text, lang: VI_RE.test(text) ? "vi" : target, at: 0 }];
  if (!toks.some((t) => t.c === "v") || !toks.some((t) => t.c === "e")) return one;   // không trộn: giữ cách cũ
  let next = null;
  for (let i = toks.length - 1; i >= 0; i--) toks[i].c === "n" ? (toks[i].c = next) : (next = toks[i].c);   // trung tính theo từ rõ ràng đứng sau
  for (let i = 0, prev = null; i < toks.length; i++) toks[i].c ? (prev = toks[i].c) : (toks[i].c = prev);   // trung tính ở cuối câu theo từ đứng trước
  const out = [];
  toks.forEach((t, i) => {
    const lang = t.c === "v" ? "vi" : target;
    if (out.length && out[out.length - 1].lang === lang) return;
    out.push({ lang, at: i === 0 ? 0 : t.at });
  });
  return out.map((s, i) => ({ ...s, text: text.slice(s.at, i + 1 < out.length ? out[i + 1].at : text.length) }));
}
