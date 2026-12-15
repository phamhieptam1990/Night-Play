/* Popup (sheet đáy) cho danh sách câu ví dụ của thẻ từ trên mobile — thay vì xổ ra trong thẻ làm thẻ dài/đẩy nội dung.
   Dùng bởi js/vocab/more.js; kiểu: css/m-pop.css. Esc / bấm nền / ✕ để đóng; trả focus về nút đã mở. */
export const isMobile = () => matchMedia("(max-width: 600px)").matches;
export function openPop(title, content, from, onClose, sub) {
  const d = document, wrap = d.createElement("div"), sh = d.createElement("div"), hd = d.createElement("div"), x = d.createElement("button");
  wrap.className = "m-pop";
  sh.className = "m-pop-sheet";
  sh.setAttribute("role", "dialog");
  sh.setAttribute("aria-modal", "true");
  sh.tabIndex = -1;   /* focus vào khung (không vào ✕ → không hiện vòng cam lúc mở); trình đọc màn hình vẫn ở trong popup */
  sh.setAttribute("aria-label", title);
  hd.className = "m-pop-h";
  hd.textContent = title;
  if (sub) { const sp = d.createElement("small"); sp.className = "m-pop-sub"; sp.textContent = sub; hd.appendChild(sp); }   /* dòng phụ nhỏ cạnh tiêu đề (vd số câu) */
  x.type = "button";
  x.className = "m-pop-x";
  x.setAttribute("aria-label", d.documentElement.lang === "en" ? "Close" : "Đóng");
  x.textContent = "✕";
  hd.appendChild(x);
  const body = d.createElement("div");
  body.className = "m-pop-b";
  body.appendChild(content);
  sh.append(hd, body);
  wrap.innerHTML = '<div class="m-pop-scrim"></div>';
  wrap.appendChild(sh);
  d.body.appendChild(wrap);
  const close = () => {
    d.removeEventListener("keydown", key, true);
    wrap.remove();
    if (onClose) onClose();
    if (from) from.focus({ preventScroll: true });
  };
  const key = (e) => {   /* Esc chỉ đóng popup, không lan sang màn toàn màn hình phía dưới */
    if (e.key !== "Escape") return;
    e.stopImmediatePropagation(); e.preventDefault(); close();
  };
  d.addEventListener("keydown", key, true);
  wrap.firstChild.onclick = close;
  x.onclick = close;
  sh.focus({ preventScroll: true });
  return close;
}
