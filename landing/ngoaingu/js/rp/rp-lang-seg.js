/* TÁCH NGÔN NGỮ TRONG MỘT CÂU để đọc mỗi đoạn bằng đúng giọng (câu "Itinerary là lịch trình." = giọng Anh đọc "Itinerary", giọng Việt đọc phần còn lại).
   Không cần khoá/thẻ đánh dấu từ AI: tự nhận từ qua chữ cái. Từ có dấu tiếng Việt → Việt; từ chỉ có chữ La-tinh không dấu → ngôn ngữ đang học;
   từ "trung tính" (âm tiết Việt không dấu như cho/con/ba, số, dấu câu) theo từ rõ ràng kế tiếp. Hàm thuần, kiểm bằng scripts/ngoaingu/test-rp-voice.js. */
export const VI_RE = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
/* âm tiết tiếng Việt viết không dấu (hoặc từ ngắn dễ lẫn): không tự quyết định ngôn ngữ, theo từ rõ ràng đứng sau */
const NEUTRAL = new Set("ba be bo bu ca cu co cha cho chi con can da de di do du ga ha hai hay he ho hoc khi la le li lo lu ma me mi mo mu na nha nay no nu ra re ri ro ru sa se so ta te ti to tu va ve vi vo xa xe xi".split(" "));
/* âm tiết tiếng Việt viết KHÔNG dấu (xin, em, anh, nam, tin, cam…): ghép âm đầu + vần theo quy tắc, không liệt kê tay. Vì AI viết tiếng Việt có dấu, từ ASCII hợp quy tắc này gần như chắc là tiếng Việt
   hoặc từ ngắn dễ lẫn (the, to, it…) → "trung tính", theo từ rõ ràng bên cạnh. Từ không hợp quy tắc (có f/j/w/z, đuôi r/s/l/d/k/b/g…, quá dài) là tiếng Anh. */
const VI_SYL = /^(?:ngh|ng|nh|ph|th|tr|ch|kh|gh|gi|qu|[bcdghklmnprstvx])?(?:[aeiouy]|ai|ao|au|ay|eo|ia|iu|oa|oe|oi|ua|ui|uy)(?:ng|nh|ch|[cmnpt])?$/;
export const viSyllable = (w) => w.length <= 6 && VI_SYL.test(w.toLowerCase());
const EDGE = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

/* cls của một từ: "v" (Việt rõ), "e" (ngôn ngữ đang học rõ), "n" (trung tính) */
function classify(tok) {
  const w = tok.replace(EDGE, "");
  if (!w || /^\p{N}+$/u.test(w)) return "n";
  if (VI_RE.test(w)) return "v";
  if (/^[A-Za-z'’-]+$/.test(w)) return NEUTRAL.has(w.toLowerCase()) || viSyllable(w) ? "n" : "e";
  return "e";   // chữ khác (Nhật, Hàn, Trung…) là ngôn ngữ đang học
}
/* Trả [{ text, lang, at }]: at = vị trí ký tự bắt đầu đoạn trong câu gốc (để dịch charIndex của phụ đề). Câu một ngôn ngữ → đúng một đoạn. */
export function segments(text, target) {
  text = String(text || "");
  const toks = [];
  for (const m of text.matchAll(/\S+/g)) toks.push({ at: m.index, c: classify(m[0]), c0: classify(m[0]), la: /^[A-Za-z'’-]*$/.test(m[0].replace(EDGE, "")), q: /^["“‘']/.test(m[0]) });
  const one = [{ text, lang: VI_RE.test(text) ? "vi" : target, at: 0 }];
  if (!toks.some((t) => t.c === "v") || !toks.some((t) => t.c === "e")) return one;   // không trộn: giữ cách cũ
  let next = null;
  for (let i = toks.length - 1; i >= 0; i--) toks[i].c === "n" ? (toks[i].c = next) : (next = toks[i].c);   // trung tính theo từ rõ ràng đứng sau
  for (let i = 0, prev = null; i < toks.length; i++) toks[i].c ? (prev = toks[i].c) : (toks[i].c = prev);   // trung tính ở cuối câu theo từ đứng trước
  /* Câu Việt có từ Anh LẺ ("Bạn muốn uống latte hay cappuccino nào?", "Mình có sẵn menu đây.") KHÔNG cắt vụn sang giọng Anh (nghe đứt gãy, còn đọc nhầm "hay" bằng giọng Anh):
     một đoạn Anh chỉ giữ giọng Anh khi (a) đứng ĐẦU câu (từ đang được giải nghĩa: "Itinerary là lịch trình."), (b) trong ngoặc kép, hoặc (c) có từ Anh rõ ràng đứng LIỀN nhau
     ("thank you", "Table for two"). Còn lại đọc bằng giọng Việt cùng cả câu. */
  for (let i = 0; i < toks.length; ) {
    if (toks[i].c !== "e") { i++; continue; }
    let j = i;
    while (j < toks.length && toks[j].c === "e") j++;
    let adj = false;
    for (let k = i; k + 1 < j; k++) if (toks[k].c0 === "e" && toks[k + 1].c0 === "e") adj = true;
    if (!(i === 0 || adj || toks.slice(i, j).some((t) => t.q || !t.la))) for (let k = i; k < j; k++) toks[k].c = "v";   // chữ Nhật/Hàn… (không La-tinh) giọng Việt đọc không được → giữ đoạn riêng
    i = j;
  }
  const out = [];
  toks.forEach((t, i) => {
    const lang = t.c === "v" ? "vi" : target;
    if (out.length && out[out.length - 1].lang === lang) return;
    out.push({ lang, at: i === 0 ? 0 : t.at });
  });
  return out.map((s, i) => ({ ...s, text: text.slice(s.at, i + 1 < out.length ? out[i + 1].at : text.length) }));
}
