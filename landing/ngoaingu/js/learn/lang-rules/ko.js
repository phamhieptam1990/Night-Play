/* Chuẩn hoá tiếng Hàn: NFC Hangul, bỏ khoảng trắng/dấu câu. Đơn vị so sánh là ÂM TIẾT. */
export function normalize(s) {
  return String(s || "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s.,!?~·'"“”‘’-]/g, "")
    .trim();
}
export function tokens(s) {
  return Array.from(normalize(s));
}
export const unit = "char";
/* tách âm tiết thành jamo (đầu, giữa, cuối) để chấm phát âm mịn hơn: sai một nét vẫn được điểm gần */
export function jamo(s) {
  let out = [];
  for (const ch of normalize(s)) {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) {
      out.push(ch);
      continue;
    }
    out.push("L" + Math.floor(c / 588), "V" + Math.floor((c % 588) / 28), "T" + (c % 28));
  }
  return out;
}
