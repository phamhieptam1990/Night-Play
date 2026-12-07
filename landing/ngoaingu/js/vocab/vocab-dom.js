/* Tiện ích DOM nhỏ dùng chung cho mục Từ vựng. */
export const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
