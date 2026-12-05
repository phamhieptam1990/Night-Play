"use strict";
/* Đánh dấu ngôn ngữ trong lời AI (chế độ song ngữ, giao diện tiếng Việt): {vi}…{/vi} bọc phần TIẾNG VIỆT; {en}…{/en} bọc từ/cụm TIẾNG ANH nằm TRONG câu Việt (vd. từ đang giải nghĩa);
   phần không bọc = tiếng đang luyện (Anh). {en} chỉ đặt lồng trong {vi}. Dùng ngoặc nhọn vì bộ lọc an toàn (roleplay-filter.js) chặn mọi thẻ dạng <...> (HTML).
   Bộ lọc luôn kiểm trên bản ĐÃ BỎ thẻ (strip); thẻ chỉ để trình duyệt chọn giọng đọc. Bản trình duyệt: landing/ngoaingu/js/rp/rp-tags.js (cùng cú pháp). */
const TAG = /\{\/?(?:vi|en)\}/gi;
const strip = (t) => String(t == null ? "" : t).replace(TAG, "");
/* chuẩn hoá bản đầy đủ: thẻ viết thường, bỏ thẻ lặp/thừa, {vi} không lồng {vi}, {en} không lồng {en}, đóng thẻ còn mở, bỏ đoạn rỗng */
function normalize(t) {
  const stack = [], dup = { vi: 0, en: 0 };   // dup: số thẻ mở lặp đã bỏ (thẻ đóng tương ứng cũng bỏ)
  let out = "";
  for (const part of String(t == null ? "" : t).split(/(\{\/?(?:vi|en)\})/i)) {
    const m = /^\{(\/?)(vi|en)\}$/i.exec(part);
    if (!m) { out += part; continue; }
    const close = !!m[1], k = m[2].toLowerCase();
    if (!close) { if (stack.includes(k) || (k === "vi" && stack.length)) { dup[k]++; continue; } stack.push(k); out += "{" + k + "}"; }
    else if (dup[k] > 0) dup[k]--;
    else if (stack[stack.length - 1] === k) { stack.pop(); out += "{/" + k + "}"; }
  }
  while (stack.length) out += "{/" + stack.pop() + "}";
  for (let i = 0; i < 3; i++) out = out.replace(/\{(vi|en)\}\s*\{\/\1\}/g, "");
  return out.replace(/\s+/g, " ").trim();
}
module.exports = { strip, normalize };
