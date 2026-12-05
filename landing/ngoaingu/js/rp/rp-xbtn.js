/* Nút đóng chỉ có icon × ở góc trên phải hộp thoại kính (.rp-mem-box): rp-listener.js, rp-memui.js. label: chữ cho trình đọc màn hình. */
const NS = "http://www.w3.org/2000/svg";
export function xBtn(label, onClick) {
  const b = document.createElement("button"),
    s = document.createElementNS(NS, "svg"),
    p = document.createElementNS(NS, "path");
  b.type = "button";
  b.className = "rp-mem-x";
  b.setAttribute("aria-label", label);
  b.title = label;
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("width", "20");
  s.setAttribute("height", "20");
  s.setAttribute("aria-hidden", "true");
  p.setAttribute("d", "M6 6l12 12M18 6L6 18");
  p.setAttribute("fill", "none");
  p.setAttribute("stroke", "currentColor");
  p.setAttribute("stroke-width", "2.6");
  p.setAttribute("stroke-linecap", "round");
  s.appendChild(p);
  b.appendChild(s);
  b.onclick = onClick;
  return b;
}
