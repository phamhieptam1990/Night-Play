/* Nút ⋯ trên thanh trên của màn mFs (mobile): đưa tuỳ chọn phụ (khối có sẵn) vào menu kiểu chung (css/m-menu-v3.css, cùng kiểu menu ⋯ màn chủ đề Từ vựng).
   Mỗi <button> trong khối thành một hàng: ô icon (data-ic của nút), nhãn (<b> hoặc chữ nút) + dòng nhỏ (<span>), công tắc nếu nút có aria-pressed; bấm hàng = bấm hộ nút gốc
   (khối gốc nằm ẩn trong menu để giữ trình nghe). Gọi lại thì thay menu cũ. Bấm ra ngoài / Esc đóng. */
function row(src) {
  const r = document.createElement("button"),
    lab = src.querySelector("b"),
    hint = src.querySelector("span"),
    sp = document.createElement("span"),
    ic = document.createElement("i");
  r.type = "button";
  r.className = "m-menu-it";
  r.setAttribute("role", "menuitem");
  if (src.dataset.ic) r.dataset.ic = src.dataset.ic;
  if (src.hasAttribute("aria-pressed")) r.setAttribute("aria-pressed", src.getAttribute("aria-pressed"));
  r.disabled = src.disabled;
  ic.className = "m-menu-ic";
  sp.textContent = (lab || src).textContent.replace(/^\s*←\s*|\s*→\s*$/g, "").trim();
  if (lab && hint) sp.append(Object.assign(document.createElement("small"), { textContent: hint.textContent }));
  r.append(ic, sp);
  r.onclick = () => src.click();
  return r;
}
export function fsMore(...items) {
  const bar = [...document.querySelectorAll(".m-fs-bar")].pop(),
    nodes = items.filter(Boolean);
  if (!bar) return;
  bar.querySelectorAll(".m-fs-more").forEach((e) => e.remove());
  bar.parentNode.querySelectorAll(":scope > .m-fs-menu").forEach((e) => e.remove());   /* menu nằm cạnh thanh, không trong thanh */
  if (!nodes.length) return;
  const b = document.createElement("button"),
    menu = document.createElement("div"),
    stash = document.createElement("div");
  b.type = "button";
  b.className = "m-fs-more";
  b.textContent = "⋯";
  b.setAttribute("aria-label", document.documentElement.lang === "en" ? "More" : "Thêm");
  b.setAttribute("aria-haspopup", "menu");
  b.setAttribute("aria-expanded", "false");
  menu.className = "m-fs-menu m-menu";
  menu.setAttribute("role", "menu");
  menu.hidden = stash.hidden = true;
  stash.append(...nodes);
  menu.append(stash, ...nodes.flatMap((n) => [...n.querySelectorAll("button")].map(row)));
  const set = (on) => {
    menu.hidden = !on;
    b.setAttribute("aria-expanded", String(on));
  };
  b.onclick = (e) => (e.stopPropagation(), set(menu.hidden));
  menu.onclick = () => set(false);
  const fs = bar.closest(".m-fs");
  fs.addEventListener("click", (e) => !menu.contains(e.target) && e.target !== b && set(false));
  fs.addEventListener("keydown", (e) => e.key === "Escape" && !menu.hidden && (set(false), e.stopPropagation()));
  bar.append(b);
  bar.after(menu);
}
