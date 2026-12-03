/* Thuộc tính cho bàn phím ảo của ô nhập: nhãn phím Enter, tự viết hoa, tự sửa, ngôn ngữ bàn phím. */
/* kind: "chat" (trả lời / nhắn) | "search" (tra từ). lang: en|ja|ko (đặt lang để iOS/Android gợi bàn phím đúng tiếng) */
export function tuneInput(inp, kind, lang) {
  const search = kind === "search";
  inp.setAttribute("enterkeyhint", search ? "search" : "send"); /* phím Enter hiện "Gửi"/"Tìm" thay vì "Xuống dòng" */
  inp.setAttribute("inputmode", search ? "search" : "text");
  inp.setAttribute("autocapitalize", !search && lang === "en" ? "sentences" : "off"); /* câu tiếng Anh viết hoa đầu câu; Nhật/Hàn/tra từ không */
  inp.setAttribute("autocorrect", "off");
  inp.setAttribute("autocomplete", "off");
  inp.spellcheck = false;
  if (lang) inp.lang = lang;
  return inp;
}
