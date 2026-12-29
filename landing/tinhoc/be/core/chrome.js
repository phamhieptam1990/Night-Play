/* Phần HTML chung của mọi màn lớp 1: nút to, chữ dẫn, chấm cảnh, tờ "Góc bố mẹ". */
import { el, $ } from "../../luot/core/ui.js";
import { sfx, isMuted, setMuted } from "../../luot/core/sound.js";
import { replay, speaking, hush } from "./voice.js";

const ICON = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  replay: '<path d="M4 9.5h4l5-4v13l-5-4H4z"/><path d="M16.5 9a4.5 4.5 0 010 6M19 6.5a8.5 8.5 0 010 11"/>',
  parent: '<circle cx="8.5" cy="7" r="3"/><path d="M3 20v-2.5a5.500 5.500 0 0111 0V20"/><circle cx="17" cy="11.5" r="2.3"/><path d="M14.800 20v-1a3.200 3.200 0 016.400 0v1"/>',
  next: '<path d="M5 12h13M12 5l7 7-7 7"/>',
  home: '<path d="M3.500 11L12 4l8.500 7M6 10v10h12V10M10 20v-5h4v5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};
export const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

export function button(id, label, icon, onclick, href) {
  const b = el(href ? "a" : "button", { id, class: "tb", "aria-label": label, "data-k": id });
  if (href) b.href = href;
  else b.type = "button";
  b.innerHTML = svg(icon);
  if (onclick) b.addEventListener("click", (e) => { sfx.tick(); onclick(e); });
  return b;
}

/* dựng khung chung; trả { canvas, main } */
export function frame(title) {
  const canvas = el("canvas", { id: "gl", "aria-hidden": "true" });
  const main = el("main", {}, [el("h1", { class: "sr", text: title }), el("p", { id: "cap", class: "cap" })]);
  const rep = button("replay", "Nghe lại", "replay", replay);
  setInterval(() => rep.classList.toggle("on", speaking()), 250);
  document.body.append(canvas, main, rep, el("p", { id: "live", class: "sr", "aria-live": "polite" }));
  return { canvas, main };
}

export function dots(n) {
  const box = el("div", { class: "dots", "aria-hidden": "true" });
  for (let i = 0; i < n; i++) box.append(el("i"));
  document.body.append(box);
  return (at) => {
    box.hidden = at < 0;
    [...box.children].forEach((d, k) => { d.classList.toggle("on", k === at); d.classList.toggle("ok", k < at); });
  };
}

/* tờ cho bố mẹ: parts = [[tiêu đề, chữ]] */
export function parentSheet(title, parts, foot, home) {
  if ($(".scrim")) return;
  hush();
  const back = document.activeElement;
  const close = () => { scrim.remove(); removeEventListener("keydown", esc); back?.focus?.(); };
  const esc = (e) => { if (e.key === "Escape") close(); };
  const x = button("close", "Đóng", "close", close);
  const mute = el("button", { type: "button", class: "pill", "data-k": "mute" });
  const paint = () => (mute.textContent = isMuted() ? "Bật lại âm thanh" : "Tắt âm thanh");
  mute.addEventListener("click", () => { setMuted(!isMuted()); if (isMuted()) hush(); paint(); });
  paint();
  const box = el("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-label": title }, [el("header", {}, [el("h2", { text: title }), x])]);
  parts.forEach(([h, p]) => box.append(el("h3", { text: h }), el("p", { text: p })));
  box.append(mute);
  /* chỉ căn nhà có lối về trang chủ (người lớn bấm); trong bài học không thêm menu */
  if (home) box.append(el("a", { class: "pill", href: "/", "data-k": "trangchu", text: "Về Trang chủ" }), el("a", { class: "pill", href: "/gop-y/", "data-k": "gopy", text: "Góp ý cho Học Vui" }));
  box.append(el("small", { text: foot || "Chương trình làm quen do Học Vui biên soạn." }));
  const scrim = el("div", { class: "scrim" }, [box]);
  scrim.addEventListener("click", (e) => { if (e.target === scrim) close(); });
  addEventListener("keydown", esc);
  document.body.append(scrim);
  x.focus();
}
