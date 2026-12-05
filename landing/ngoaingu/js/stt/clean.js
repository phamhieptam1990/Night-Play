/* Làm sạch chữ Whisper chép ra: bỏ thẻ [Music]/(laughs), gộp từ/cụm bị LẶP vô hạn ("no, no, no, ..." khi đoạn ít tiếng nói hoặc nhiều tiếng ồn), bỏ hẳn nếu gần như toàn lặp. Hàm thuần (test bằng
   Node). */
const TAG = /[\[(][^\])]*[\])]/g;
export function clean(raw) {
  let t = String(raw || "").replace(TAG, " ").replace(/\s+/g, " ").trim();
  /* cụm 1–4 từ lặp từ 3 lần liên tiếp trở lên → giữ một lần (vd "no, no, no, no" → "no") */
  for (let i = 0; i < 3; i++) t = t.replace(/(^|[^\p{L}\p{N}'])([\p{L}\p{N}'’]+(?:\s+[\p{L}\p{N}'’]+){0,3})([\s,.!?…-]+\2){2,}(?![\p{L}\p{N}'’])/giu, "$1$2");
  t = t.replace(/\s+/g, " ").trim();
  const w = t.toLowerCase().split(/[\s,.!?…]+/).filter(Boolean);
  if (w.length >= 10 && new Set(w).size / w.length < 0.3) return "";   // dài mà chỉ vài từ khác nhau: coi là ảo giác
  return t;
}
