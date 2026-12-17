/* Hàng thao tác dưới băng thẻ trượt (mobile ≤600px) — CÙNG bố cục một tay với màn Tra từ (.m-dk-acts): 🔊 (màu nhấn) ♡ ⋯ bên trái, thanh ‹ n/N › bên phải.
   Ba nút tác động lên thẻ đang hiện: bấm hộ nút gốc của thẻ (.vc-round.hear / .save / .vc-menu, CSS ẩn chúng trong thẻ trượt trên mobile) và soi lại trạng thái
   (đã lưu, đang đọc, có menu ⋯) bằng MutationObserver. Máy tính: ba nút bị CSS ẩn, nút gốc trong thẻ giữ nguyên. Kiểu: css/m-act-row.css (tự nạp). */
import { icon } from "../icons.js";
if (!document.querySelector("link[data-act-row]")) {
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = new URL("../../css/m-act-row.css", import.meta.url).href; l.dataset.actRow = "";
  document.head.append(l);
  const l2 = document.createElement("link");
  l2.rel = "stylesheet"; l2.href = new URL("../../css/vc-speaking.css", import.meta.url).href; l2.dataset.vcSpeaking = "";
  document.head.append(l2);
}
const DOTS = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';
const mk = (cls, label) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "sa-b " + cls; b.setAttribute("aria-label", label); b.title = label;
  return b;
};
/* host: nơi gắn ba nút (đặt TRƯỚC thanh chuyển); track: băng thẻ; cur(): chỉ số thẻ đang hiện; t: hàm i18n */
export function slideActs(host, track, cur, t) {
  const hear = mk("sa-hear", t("v.hear")), save = mk("sa-save", t("v.save")), more = mk("sa-more", t("v.menuMore"));
  hear.append(icon("speaker", 30)); more.innerHTML = DOTS; more.hidden = true; more.setAttribute("aria-haspopup", "dialog");
  hear.setAttribute("aria-pressed", "false");
  const card = () => { const s = track.children[cur()]; return s && s.querySelector(".vc"); };
  const press = (sel) => () => { const b = card() && card().querySelector(sel); if (b) b.click(); setTimeout(sync, 0); };
  hear.onclick = press(".vc-round.hear"); save.onclick = press(".vc-round.save"); more.onclick = press(".vc-round.vc-menu");
  let want = null;
  function sync() {
    const c = card();
    if (!c) return;
    const s = c.querySelector(".vc-round.save"), h = c.querySelector(".vc-round.hear");
    const on = !!s && s.getAttribute("aria-pressed") === "true";
    if (want !== on) { want = on; save.replaceChildren(icon(on ? "heart" : "heart-off", 24)); save.setAttribute("aria-pressed", on); save.classList.toggle("on", on); }
    const sp = !!h && h.classList.contains("speaking");
    const ld = !!h && h.classList.contains("loading");   // đang chờ clip giọng thật: phản chiếu spinner
    const setA = (el, k, v) => { if (el.getAttribute(k) !== v) el.setAttribute(k, v); };   /* chỉ ghi khi đổi (tránh vòng observer vô hạn) */
    hear.classList.toggle("speaking", sp); hear.classList.toggle("loading", ld); setA(hear, "aria-pressed", String(sp));
    if (hear.hasAttribute("aria-busy") !== (sp || ld)) hear.toggleAttribute("aria-busy", sp || ld);
    const mh = !c.querySelector(".vc-round.vc-menu:not([hidden])"); if (more.hidden !== mh) more.hidden = mh;
  }
  sync();
  new MutationObserver(sync).observe(track, { subtree: true, attributes: true, childList: true, attributeFilter: ["class", "aria-pressed", "hidden"] });
  host.prepend(hear, save, more);
  return sync;
}
