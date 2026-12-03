/* Chuẩn hoá tiếng Anh: chữ thường, bỏ dấu câu, giữ dấu nháy trong từ (I'm). Đơn vị so sánh là TỪ. */
export function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export function tokens(s) {
  const n = normalize(s);
  return n ? n.split(" ") : [];
}
export const unit = "word";
