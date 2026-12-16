/* nạp theo nhu cầu css/neon-flash-light.css (chiều sâu kính cho Ôn thẻ ở theme sáng), khỏi sửa tpl-*.html của từng trang */
export function ensureFlashLight() {
  if (document.querySelector('link[href$="neon-flash-light.css"]')) return;
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = "/ngoaingu/css/neon-flash-light.css";
  document.head.appendChild(l);
}
