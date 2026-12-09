/* Thanh phân trang dùng chung: ‹ 1 … 4 5 6 … 20 › (ẩn khi chỉ có 1 trang; « trang đầu, » trang cuối). Dùng ở từ vựng theo cấp, danh sách bối cảnh… */
const L = { vi: { page: "Trang", first: "Trang đầu", prev: "Trang trước", next: "Trang sau", last: "Trang cuối" }, en: { page: "Page", first: "First page", prev: "Previous page", next: "Next page", last: "Last page" } };
function css() {
  if (document.getElementById("pager-css")) return;
  const l = document.createElement("link");
  l.id = "pager-css";
  l.rel = "stylesheet";
  l.href = "/ngoaingu/css/pager.css";
  document.head.appendChild(l);
}
const mk = (tag, cls, txt) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
/* host: <nav class="vcf-pager"> có sẵn; cur: trang hiện tại (từ 0); go(n): đổi trang */
export function drawPager(host, cur, pages, ui, go) {
  css();
  const T = L[ui === "vi" ? "vi" : "en"];
  host.classList.add("vcf-pager");
  host.setAttribute("aria-label", T.page);
  host.replaceChildren();
  host.hidden = pages <= 1;
  if (pages <= 1) return;
  const btn = (label, n, on, aria) => {
    const b = mk("button", "vs-chip vcf-pg" + (on ? " on" : ""), label);
    b.type = "button";
    if (on) b.setAttribute("aria-current", "page");
    b.setAttribute("aria-label", aria || T.page + " " + (n + 1));
    b.disabled = n < 0 || n >= pages || n === cur;
    b.onclick = () => go(n);
    host.appendChild(b);
  };
  btn("«", 0, false, T.first);
  btn("‹", cur - 1, false, T.prev);
  /* luôn đúng 7 ô số/… (nếu có từ 8 trang) để các nút không nhảy khi đổi trang */
  const slots = [];
  if (pages <= 7) for (let i = 0; i < pages; i++) slots.push(i);
  else if (cur <= 3) slots.push(0, 1, 2, 3, 4, -1, pages - 1);
  else if (cur >= pages - 4) slots.push(0, -1, pages - 5, pages - 4, pages - 3, pages - 2, pages - 1);
  else slots.push(0, -1, cur - 1, cur, cur + 1, -1, pages - 1);
  slots.forEach((i) => (i < 0 ? host.appendChild(mk("span", "vcf-dots", "…")) : btn(String(i + 1), i, i === cur)));
  btn("›", cur + 1, false, T.next);
  btn("»", pages - 1, false, T.last);
}
