/* Nút "⋯ Thêm" của thẻ từ (điện thoại ≤600px): gom Ví dụ · Cách viết · Luyện nói · Giọng thật vào MỘT popup danh sách thay cho hàng 4 nút dưới thẻ.
   Mục nào thẻ không có thì ẩn; không còn mục nào thì ẩn nút. Bấm mục = đóng popup rồi bấm đúng nút/liên kết sẵn có của thẻ
   (css/vc-menu.css giấu hàng 4 nút).
   Máy tính: cũng gom Ví dụ · Cách viết · Giọng thật (+ ảnh, đồng/trái nghĩa) vào ⋯ (css/vc-menu-wide.css), chỉ còn Luyện nói trên thẻ. Chuỗi cứng vi/en theo lang trang (chưa vào i18n). */
import { openPop } from "./more-pop.js";
const css = () => {
  if (document.querySelector("link[data-vc-menu]")) return;
  ["vc-menu", "vc-menu-wide", "m-slide-top-row"].forEach((n) => {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = new URL("../../css/" + n + ".css", import.meta.url).href; l.dataset.vcMenu = "";
    document.head.append(l);
  });
};
const vi = () => !/^en/i.test(document.documentElement.lang || "vi");
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
/* [khoá, bộ chọn nút trong thẻ, nhãn vi, nhãn en] */
const ITEMS = [   /* [khoá, bộ chọn, khoá i18n, vi, en] — không có t() thì dùng chữ vi/en theo lang trang */
  ["more", ".vc-more", "v.menuEx", "Ví dụ", "Examples"],
  ["write", ".vc-write", "v.menuWrite", "Cách viết", "Writing"],
  ["mic", ".vc-mic", "v.menuMic", "Luyện nói", "Speaking"],
  ["real", ".vc-real-a:not(.vc-real-b)", "v.menuReal", "Giọng thật", "Real voices"],
  ["img", ".vc-imgbtn", "v.menuImg", "Hình ảnh", "Image"],
  ["sa", ".vc-sabtn", "v.menuSa", "Đồng nghĩa · Trái nghĩa", "Synonyms · Antonyms"],
];
export function menuItems(c, t) {
  const mob = matchMedia("(max-width: 600px)").matches;   /* mọi cỡ màn: hành động phụ gom vào ⋯; riêng "Luyện nói" ở máy tính vẫn là nút chính trên thẻ */
  return ITEMS.filter((it) => mob || it[0] !== "mic").map(([k, sel, key, v, e]) => {
    const b = c.querySelector(sel);
    if (!b || b.hidden) return null;
    const n = k === "more" && b.dataset.n ? " (" + b.dataset.n + ")" : "";
    return { k, b, label: (t ? t(key) : vi() ? v : e) + n, note: k === "real" && t ? t("v.real.src") : "" };
  }).filter(Boolean);
}
export function attachMenu(c, host, t) {
  css();
  const L = t ? t("v.menuMore") : vi() ? "Thêm" : "More";
  const btn = el("button", "vc-round vc-menu");
  btn.type = "button"; btn.hidden = true;
  btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-label", L); btn.title = L;
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">'
    + '<circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';
  host.insertBefore(btn, host.querySelector(".vc-round.save") || host.firstChild);
  const refresh = () => { const h = !menuItems(c, t).length; if (btn.hidden !== h) btn.hidden = h; };   /* chỉ ghi khi đổi: ghi lại cùng giá trị vẫn sinh mutation => observer tự gọi lại vô hạn (treo trang) */
  refresh();
  new MutationObserver(refresh).observe(c, { subtree: true, attributes: true, attributeFilter: ["hidden"], childList: true });
  btn.onclick = () => {
    const items = menuItems(c, t);
    if (!items.length) return;
    const list = el("div", "vcm-list");
    let close = null;
    items.forEach(({ k, b, label, note }) => {
      const it = el("button", "vcm-it");
      it.type = "button"; it.dataset.k = k;
      const tx = el("span", "vcm-tx"); tx.append(el("span", "vcm-lb", label));
      if (note) tx.append(el("small", "vcm-note", note));
      it.append(el("i", "vcm-ic"), tx);
      it.onclick = () => { close(); b.click(); };
      list.append(it);
    });
    close = openPop(L, list, btn);
  };
  return btn;
}
