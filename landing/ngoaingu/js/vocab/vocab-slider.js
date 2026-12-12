/* Màn chủ đề: tab ngôn ngữ hiển thị, công tắc kiểu xem (Slide / Danh sách) và bộ slide trượt từng thẻ từ
   (vuốt ngang, nút trước/sau, phím ←/→, thanh tiến độ). Không phụ thuộc trạng thái của vocab-ui.js. */
import { card } from "./card.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const NAMES = [
  ["en", "English"],
  ["ja", "日本語"],
  ["ko", "한국어"],
];
/* tab chọn ngôn ngữ hiển thị chính của thẻ */
export function langTabs(cur, t, onPick) {
  const box = el("div", "vt-tabs");
  box.setAttribute("role", "tablist");
  box.setAttribute("aria-label", t("v.langTabs"));
  NAMES.forEach(([l, n]) => {
    const b = el("button", "vt-tab" + (cur === l ? " on" : ""), n);
    b.type = "button";
    b.lang = l;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", cur === l);
    b.onclick = () => onPick(l);
    box.appendChild(b);
  });
  return box;
}
/* công tắc kiểu xem: Slide | Danh sách | Chỉ từ (keys: rút gọn danh sách nút) */
export function viewToggle(cur, t, onPick, keys) {
  const box = el("div", "vt-seg");
  box.setAttribute("role", "group");
  const N = { slide: t("v.viewSlide"), grid: t("v.viewGrid"), compact: t("v.viewCompact") };
  (keys || ["slide", "grid", "compact"]).map((k) => [k, N[k]]).forEach(([k, n]) => {
    const b = el("button", "vt-segb" + (cur === k ? " on" : ""), n);
    b.type = "button";
    b.setAttribute("aria-pressed", cur === k);
    b.onclick = () => onPick(k);
    box.appendChild(b);
  });
  return box;
}
export function slider(words, ctx, start, onIdx) {
  const { t } = ctx,
    wrap = el("div", "vs-slider"),
    track = el("div", "vs-track");
  track.tabIndex = 0;
  track.setAttribute("role", "region");
  track.setAttribute("aria-roledescription", "carousel");
  track.setAttribute("aria-label", t("v.viewSlide"));
  words.forEach((e, i) => {
    const s = el("div", "vs-slide");
    s.setAttribute("role", "group");
    s.setAttribute("aria-label", i + 1 + "/" + words.length);
    s.appendChild(card(e, ctx, { cls: "slide" }));
    track.appendChild(s);
  });
  const bar = el("div", "vs-sbar"),
    prev = el("button", "vs-snav", "‹"),
    next = el("button", "vs-snav", "›"),
    mid = el("div", "vs-smid"),
    cnt = el("b", "vs-cnt"),
    prog = el("div", "vs-prog"),
    pi = el("i");
  prev.type = next.type = "button";
  prev.setAttribute("aria-label", t("v.prev"));
  next.setAttribute("aria-label", t("v.next"));
  prog.appendChild(pi);
  mid.append(cnt, prog);
  bar.append(prev, mid, next);
  const idx = () => Math.max(0, Math.min(words.length - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth + 16))));
  const go = (i, smooth) => track.scrollTo({ left: i * (track.clientWidth + 16), behavior: smooth ? "smooth" : "instant" });
  function upd() {
    const i = idx();
    cnt.textContent = t("v.of", { a: i + 1, b: words.length });
    pi.style.width = ((i + 1) / words.length) * 100 + "%";
    prev.disabled = i === 0;
    next.disabled = i === words.length - 1;
    fit(i);
    if (onIdx) onIdx(i);
  }
  /* chiều cao khung = thẻ đang xem (cỡ chữ lớn: không để thẻ dài nhất của bộ kéo giãn → pager sát thẻ) */
  function fit(i) {
    const s = track.children[i || idx()];
    if (s) track.style.setProperty("--vs-h", parseFloat(getComputedStyle(s).height) + 4 + "px");
  }
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => fit());
    words.forEach((_, i) => ro.observe(track.children[i]));
  }
  prev.onclick = () => go(idx() - 1, true);
  next.onclick = () => go(idx() + 1, true);
  track.addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true });
  track.addEventListener("keydown", (e) => {
    if (e.target !== track) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next.click();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev.click();
    }
  });
  wrap.append(track, bar);
  setTimeout(() => {
    go(start || 0, false);
    upd();
  }, 0);
  return wrap;
}
