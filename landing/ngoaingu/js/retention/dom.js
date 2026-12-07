/* Tiện ích DOM nhỏ dùng chung cho các thành phần giữ chân. */
export function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
/* lấy chuỗi theo khoá, thay {name} bằng giá trị */
export function tr(T, k, vars) {
  let s = (T && T[k]) || "";
  if (vars) for (const n in vars) s = s.split("{" + n + "}").join(vars[n]);
  return s;
}
