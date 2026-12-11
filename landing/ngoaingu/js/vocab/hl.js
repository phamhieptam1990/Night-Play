/* Tô đậm từ đang học trong câu ví dụ (thẻ <mark class="vc-hl">). Tiếng Anh: khớp cả dạng biến đổi (s/es/ed/ing/d, y→ies/ied);
   Nhật/Hàn: khớp chuỗi gốc (Hàn bỏ đuôi "다"). Phần nghĩa Việt: thử khớp nghĩa đầu tiên của từ. Không khớp thì giữ nguyên chữ. */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function pattern(word, lang) {
  const w = String(word || "").trim();
  if (!w) return null;
  if (lang === "en") {
    const parts = w.split(/\s+/).map((x) => {
      const b = esc(x);
      return /[aeiou]y$|[^aeiou]y$/i.test(x) ? "(?:" + b + "|" + esc(x.slice(0, -1)) + "(?:ies|ied))" : b + "(?:e?s|e?d|ing)?";
    });
    return new RegExp("(^|[^\\p{L}])(" + parts.join("\\s+") + ")(?![\\p{L}])", "iu");
  }
  const base = lang === "ko" && w.length > 2 && /다$/.test(w) ? w.slice(0, -1) : w;
  return new RegExp("()(" + esc(base) + ")", "u");
}
function wrap(node, re) {
  const t = node.textContent,
    m = re && re.exec(t);
  if (!m) return false;
  const at = m.index + m[1].length;
  const mk = document.createElement("mark");
  mk.className = "vc-hl";
  mk.textContent = m[2];
  node.replaceChildren(t.slice(0, at), mk, t.slice(at + m[2].length));
  return true;
}
export function hlWord(node, word, lang) {
  return wrap(node, pattern(word, lang));
}
export function hlViet(node, vi) {
  const first = String(vi || "").replace(/\([^)]*\)/g, " ").trim().split(/[;,/·]/)[0].trim();
  if (first.length < 2) return false;
  return wrap(node, new RegExp("()(" + esc(first) + ")", "iu"));
}
