/* Dịch đoạn văn (Từ điển): nhận diện ngôn ngữ nguồn, chọn chiều dịch (tiếng Việt ↔ ngôn ngữ đang học), gọi POST /api/ng/translate. Không bao giờ ném lỗi.
   Máy dịch: LibreTranslate tự chạy trên máy chủ Học Vui (server/ng-translate.js). Giao diện: para-trans.js. */
export const MAX = 1000;
const VI_RE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúýõãĩũ]/i;
/* ngôn ngữ của đoạn văn: hangul → ko; kana/kanji → ja; chữ Việt có dấu → vi; còn lại (chữ Latin) → en; trống → "" */
export function detect(s) {
  const t = String(s || "").normalize("NFC");   /* bàn phím iPhone có thể gõ dấu tách rời (a + ̣) → gộp về chữ dựng sẵn */
  if (!t.trim()) return "";
  const ko = (t.match(/[가-힣ㄱ-ㆎ]/g) || []).length, ja = (t.match(/[぀-ヿ一-鿿]/g) || []).length;
  if (ko || ja) return ko >= ja ? "ko" : "ja";
  return VI_RE.test(t) || /[\u0300-\u0303\u0309\u0323]/.test(t) ? "vi" : "en";
}
/* ngôn ngữ đang học: bộ lọc 🌐 (en/ja/ko) → ngôn ngữ đã chọn ở Học thử → tiếng Anh */
export function studyLang(S) {
  if (S && ["en", "ja", "ko"].includes(S.filter)) return S.filter;
  try { const v = localStorage.getItem("ng-rp-lang"); if (["en", "ja", "ko"].includes(v)) return v; } catch (e) {}
  return "en";
}
/* đoạn văn (không phải một từ): ≥5 từ, ≥40 ký tự, nhiều câu, xuống dòng, hoặc ≥12 chữ Nhật/Hàn */
export function isParagraph(s) {
  const t = String(s || "").trim();
  if (!t) return false;
  if (/\n/.test(t) || t.length >= 40 || t.split(/\s+/).length >= 5 || /[.!?。！？]\s*\S/.test(t)) return true;
  return (t.match(/[぀-ヿ一-鿿가-힣]/g) || []).length >= 12;
}
/* máy dịch của Học Vui (LibreTranslate), chờ tối đa 6 s: {ok, text, reading?} | {err: "offline"|"busy"|"rate"|"long"|"empty"|"blocked"|"net"} */
async function server(from, to, text) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 6000);
  try {
    const r = await fetch("/api/ng/translate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ from, to, text }), signal: ac.signal });
    const j = await r.json().catch(() => ({}));
    if (r.status === 429) return { err: "rate" };
    if (r.status === 503 || j.error === "busy") return { err: "busy" };
    if (j.error === "too_long") return { err: "long" };
    if (j.error === "blocked") return { err: "blocked" };
    if (j.error === "empty") return { err: "empty" };
    if (j.pending) return { err: "offline" };
    if (!r.ok || !j.ok || !j.text) return { err: "net" };
    return { ok: true, text: j.text, reading: j.reading || "", engine: "server" };
  } catch (e) { return { err: "net" }; } finally { clearTimeout(tm); }
}
/* dịch: máy chủ trước; máy chủ bận/tắt/lỗi/quá giờ → dịch dự phòng trên trình duyệt (para-fallback.js: Chrome trên máy → Google). Lỗi nội dung thì không dự phòng. */
export async function translate(from, to, text) {
  if (!String(text || "").trim()) return { err: "empty" };
  if (text.length > MAX) return { err: "long" };
  const r = await server(from, to, text);
  if (r.ok || ["long", "blocked", "empty"].includes(r.err)) return r;
  const { browserTranslate } = await import("./para-fallback.js");
  return (await browserTranslate(from, to, text)) || (r.err === "busy" ? { err: "offline" } : r);
}
