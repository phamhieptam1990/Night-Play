/* So khớp cụm cần dùng (mustUse) cho Nhật/Hàn: bỏ khoảng trắng + dấu câu, katakana → hiragana, kanji → kana (bảng ja-kana-map.js).
   STT Nhật hay trả kanji (起きます, 何歳, 私) còn mustUse viết kana; STT Hàn hay lệch khoảng trắng. */
import { KANA, ALT } from "./ja-kana-map.js";
export const isCJK = (s) => /[぀-ヿ㐀-鿿가-힯]/.test(String(s || ""));
const KEYS = Object.keys(KANA).sort((a, b) => b.length - a.length);
const strip = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
const kata2hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const toKana = (s, alt) => {
  for (const k of KEYS) if (s.includes(k)) s = s.split(k).join(alt && ALT[k] ? ALT[k] : KANA[k]);
  return s;
};
/* chuẩn hoá (chưa đổi kanji) */
export const normCJK = (s) => kata2hira(strip(s));
/* các biến thể của lời nói: đọc mặc định + đọc khác (時=とき, 人=ひと…) */
export const variants = (s) => {
  const n = normCJK(s);
  return [...new Set([toKana(n, false), toKana(n, true)])];
};
/* ます → gốc động từ ("おきます" ~ "おきました/おきて"); chỉ khi gốc ≥ 2 ký tự */
const stem = (p) => (p.length > 3 && p.endsWith("ます") ? p.slice(0, -2) : null);
export function saidCJK(text, phrase) {
  const p = normCJK(phrase),
    st = stem(p);
  return variants(text).some((v) => v.includes(p) || (st != null && v.includes(st)));
}
