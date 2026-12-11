/* Bộ thẻ vuốt ngang trên mobile (≤600px) trong màn toàn màn hình (mFs): bộ đếm "‹ 1/5 ›" nằm TRÊN thanh trên (cạnh nút phụ), không chiếm hàng riêng.
   Dùng cho Tra từ điển (.vs-grid > .vc, css/m-dict-v3.css) và Ngữ pháp (.gr-grid > .gr-card, css/m-grammar-v3.css).
   deckPager(view, { grid, item, ui, lang }) — lang: bộ chọn khối 🌐 của màn (.vt-tabs.m-lang-g) để dời lên thanh trên. Trả về hàm wire() (gọi lại khi view đổi). */
const mq = matchMedia("(max-width: 600px)");
if (!document.querySelector("link[data-deck-pg]")) {   /* kiểu bộ đếm dùng chung */
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = new URL("../../css/m-deck-pager.css", import.meta.url).href; l.dataset.deckPg = "";
  document.head.append(l);
}
export function deckPager(view, o) {
  const vi = o.ui !== "en";
  let nav = null, n, prev, next, g = null, cards = [];
  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : g.clientWidth);
  const cur = () => Math.max(0, Math.min(cards.length - 1, Math.round(g.scrollLeft / (step() || 1)) || 0));
  const go = (i) => g && g.scrollTo({ left: Math.max(0, Math.min(cards.length - 1, i)) * step(), behavior: "smooth" });
  function upd() {
    if (!g || !nav) return;
    const i = cur();
    n.textContent = i + 1 + "/" + cards.length;
    fitH(i);
    prev.disabled = i === 0; next.disabled = i === cards.length - 1;
  }
  function make() {
    nav = document.createElement("div");
    nav.className = "m-dict-pg";
    const mk = (txt, lab, dir) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = txt; b.setAttribute("aria-label", lab);
      b.addEventListener("click", () => go(cur() + dir));
      return b;
    };
    n = document.createElement("span");
    n.setAttribute("aria-live", "polite");
    prev = mk("‹", vi ? "Thẻ trước" : "Previous", -1);
    next = mk("›", vi ? "Thẻ sau" : "Next", 1);
    nav.append(prev, n, next);
  }
  /* chiều cao tối đa của băng thẻ = vùng trống trừ bộ đếm: thẻ + bộ đếm liền một cụm (css/m-dict-card-v3.css đọc --dk-max); thẻ dài hơn thì cuộn trong */
  function fitH(i) {
    if (!nav || !g) return;
    /* đo theo vùng trống THẬT (khung cuộn − vị trí băng), không theo view: view co theo băng → vòng co dần, thẻ dài bị bóp còn 32px */
    const box = view.closest(".m-fs-body") || view.parentElement, gt = g.getBoundingClientRect().top - box.getBoundingClientRect().top;
    /* o.mount (thanh đáy 1 tay): bộ đếm không nằm trong view → chỉ trừ đệm đáy của thân màn (chỗ thanh tìm) */
    const pb = o.mount ? parseFloat(getComputedStyle(box).paddingBottom) || 0 : 0;
    const max = Math.max(160, box.clientHeight - pb - gt - (o.mount ? 0 : (nav.hidden ? 0 : nav.offsetHeight + 10) + 8));
    view.style.setProperty("--dk-max", max + "px");
    const c = cards[i == null ? cur() : i];   /* băng cao đúng bằng thẻ ĐANG XEM (+ đệm 10px) → bộ đếm sát dưới thẻ */
    if (c && c.scrollHeight) view.style.setProperty("--dk-h", (o.mount ? Math.min(c.scrollHeight, max - 6) + 6 : Math.min(c.scrollHeight, max - 16) + 10) + "px");
  }
  window.addEventListener("resize", () => fitH());
  const ro = window.ResizeObserver ? new ResizeObserver(() => fitH()) : null;
  function wire() {
    if (!mq.matches) return;
    const fs = view.closest(".m-fs"), bar = fs && fs.querySelector(".m-fs-bar");
    if (!bar) return;
    if (!nav) make();
    const act = bar.querySelector(".m-fs-act"), grid = view.querySelector(o.grid);
    /* thanh đáy (css/m-bar-bottom.css): bộ đếm đặt ngay DƯỚI băng thẻ để luôn thấy; chưa có băng thì tạm để trên thanh */
    if (o.mount) { if (nav.parentNode !== o.mount) o.mount.append(nav); } else if (grid) { if (nav.previousElementSibling !== grid) grid.after(nav); } else if (nav.parentNode !== bar) bar.insertBefore(nav, act);
    if (o.lang) {   /* 🌐 của màn lên thanh trên (bỏ bản cũ đã dời trước đó) */
      const l = view.querySelector(o.lang);
      if (l) { bar.querySelectorAll(".m-deck-lang").forEach((x) => x.remove()); l.classList.add("m-deck-lang"); bar.insertBefore(l, act); }
    }
    cards = grid ? [...grid.children].filter((c) => c.matches(o.item)) : [];
    if (ro) { ro.disconnect(); cards.forEach((c) => ro.observe(c)); if (o.mount && o.mount.parentElement) ro.observe(o.mount.parentElement); }
    nav.hidden = cards.length < 2;
    fitH();
    if (!grid || grid === g) return upd();
    g = grid;
    let raf = 0;
    g.addEventListener("scroll", () => raf || (raf = requestAnimationFrame(() => ((raf = 0), upd()))), { passive: true });
    upd();
  }
  new MutationObserver(wire).observe(view, { childList: true });
  wire();
  return wire;
}
