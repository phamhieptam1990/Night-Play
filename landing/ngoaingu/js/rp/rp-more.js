/* Thông báo gọn, bấm vào mới xổ đầy đủ (và bấm lại thì gọn lại). full rỗng → chỉ chữ thường, bỏ kiểu bấm. */
export function more(elm, short, full) {
  if (!elm) return;
  elm.textContent = short || "";
  elm.onclick = full ? () => { elm.textContent = elm.textContent === short ? full : short; } : null;
  elm.style.cursor = full ? "pointer" : "";
  full ? elm.setAttribute("role", "button") : elm.removeAttribute("role");
}
