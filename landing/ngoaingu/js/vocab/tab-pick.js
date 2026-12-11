/* Trang Từ vựng mobile (≤600px): hàng tab .vp-nav thay bằng MỘT nút chọn mục (icon + tên + ▾); bấm mở popup danh sách 6 mục chính (openPop).
   Bấm một hàng = đóng popup rồi .click() đúng .vp-item gốc. Nút cập nhật theo .vp-item đang chọn (MutationObserver). CSS: css/m-vocab-tabs-v3.css. */
import { openPop } from "./more-pop.js";
/* tạo nút ở mọi màn ≤1100px (CSS quyết định hiện: ≤600px luôn, 601–900px luôn, ≤1100px khi cỡ chữ ≥115%: css/inclusive-wide.css) */
const mq = matchMedia("(max-width: 1100px)");
const en = () => document.documentElement.lang === "en";
const mainItems = (nav) => {
  const sep = nav.querySelector(".vp-sep"), out = [];
  for (const n of nav.children) { if (n === sep) break; if (n.classList.contains("vp-item")) out.push(n); }
  return out;
};
const label = (it) => it.querySelector(".vp-lb")?.textContent.trim() || "";
const icon = (it) => it.querySelector(".vp-ic")?.cloneNode(true);
const isOn = (it) => it.classList.contains("on") || it.getAttribute("aria-current") === "page";
function fill(btn, nav) {
  const it = mainItems(nav).find(isOn) || mainItems(nav)[0];
  if (!it) return;
  const lb = document.createElement("span");
  lb.className = "vp-pick-lb";
  lb.textContent = label(it);
  const ar = document.createElement("span");
  ar.className = "vp-pick-ar";
  ar.setAttribute("aria-hidden", "true");
  ar.textContent = "▾";
  btn.replaceChildren(...[icon(it), lb, ar].filter(Boolean));
}
function openList(btn, nav) {
  const ul = document.createElement("div");
  ul.className = "vp-pick-l";
  ul.setAttribute("role", "listbox");
  let close;
  mainItems(nav).forEach((it) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "vp-pick-r";
    row.setAttribute("role", "option");
    row.setAttribute("aria-selected", isOn(it));
    const m = label(it).match(/^(.*?)\s*\((\d+)\)\s*$/);
    const nm = document.createElement("span");
    nm.className = "vp-pick-n";
    nm.textContent = m ? m[1] : label(it);
    row.append(icon(it) || "", nm);
    if (m && m[2] !== "0") { const c = document.createElement("span"); c.className = "vp-pick-c"; c.textContent = m[2]; row.append(c); }
    const ck = document.createElement("span");
    ck.className = "vp-pick-k";
    ck.textContent = isOn(it) ? "✓" : "";
    row.append(ck);
    row.onclick = () => { close(); it.click(); };
    ul.append(row);
  });
  close = openPop(en() ? "Sections" : "Mục", ul, btn);
}
function init() {
  const nav = document.querySelector(".vp-nav");
  if (!nav || nav.previousElementSibling?.classList.contains("vp-pick")) return !!nav;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "vp-pick";
  btn.setAttribute("aria-haspopup", "dialog");
  nav.before(btn);
  btn.onclick = () => openList(btn, nav);
  const up = () => fill(btn, nav);
  new MutationObserver(up).observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "aria-current"] });
  up();
  return true;
}
function boot() {
  if (!mq.matches || init()) return;
  const mo = new MutationObserver(() => { if (init()) mo.disconnect(); });
  mo.observe(document.body, { childList: true, subtree: true });
}
boot();
mq.addEventListener("change", boot);
