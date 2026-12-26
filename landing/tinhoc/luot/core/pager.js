/* Khung LƯỚT: vuốt lên/xuống, phím mũi tên, lăn chuột, nút dưới. Vuốt bắt đầu trên vật chạm thì KHÔNG lật cảnh. */
import { $, el, announce } from "./ui.js";
import { unlock, sfx, isMuted, setMuted } from "./sound.js";

export function createPager({ count, start = 0, titles, onChange, onDrag, onEnd, onSide }) {
  let i = Math.max(0, Math.min(count - 1, start)), lock = 0;
  const nav = $("#nav"), dots = el("div", { class: "dots", "aria-hidden": "true" });
  const prev = el("button", { type: "button", class: "nb", "aria-label": "Cảnh trước", "data-k": "prev" });
  const next = el("button", { type: "button", class: "nb go", "aria-label": "Cảnh tiếp theo", "data-k": "next" });
  prev.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>';
  next.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
  for (let k = 0; k < count; k++) dots.append(el("i"));
  nav.append(prev, dots, next);

  function paint() {
    [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
    prev.disabled = i === 0;
    next.setAttribute("aria-label", i === count - 1 ? "Ghi lại kiến thức và kết thúc" : "Cảnh tiếp theo");
    next.classList.toggle("end", i === count - 1);
  }
  function go(to, quiet) {
    if (to >= count) return onEnd?.();
    if (to < 0 || (to === i && !quiet)) return;
    i = to;
    paint();
    if (!quiet) sfx.swoosh();
    announce(`Cảnh ${i + 1} trên ${count}: ${titles[i]}`);
    onChange(i, quiet);
  }
  prev.onclick = () => go(i - 1);
  next.onclick = () => { next.classList.remove("call"); go(i + 1); };

  const area = $("#swipe");
  let y0 = null, t0 = 0, x0 = 0;
  area.addEventListener("pointerdown", (e) => { y0 = e.clientY; x0 = e.clientX; t0 = performance.now(); area.setPointerCapture(e.pointerId); });
  area.addEventListener("pointermove", (e) => { if (y0 !== null) onDrag(e.clientY - y0); });
  const up = (e) => {
    if (y0 === null) return;
    const dy = e.clientY - y0, dx = e.clientX - x0, v = dy / Math.max(1, performance.now() - t0);
    y0 = null;
    onDrag(0);
    /* vuốt ngang trên nền (không phải trên vật chạm) mở sổ tay */
    if (e.type === "pointerup" && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) return onSide?.();
    if (e.type === "pointerup" && Math.abs(dy) > Math.abs(dx) && (Math.abs(dy) > 70 || (Math.abs(v) > 0.45 && Math.abs(dy) > 25)))
      go(dy < 0 ? i + 1 : i - 1);
  };
  area.addEventListener("pointerup", up);
  area.addEventListener("pointercancel", up);
  addEventListener("wheel", (e) => {
    if (e.target.closest(".sheet, #sotay") || document.body.classList.contains("book")) return;
    const now = performance.now();
    if (now < lock || Math.abs(e.deltaY) < 24) { if (now < lock) lock = Math.max(lock, now + 180); return; }
    lock = now + 650;
    go(i + Math.sign(e.deltaY));
  }, { passive: true });
  addEventListener("keydown", (e) => {
    if (e.target.closest(".sheet") || document.body.classList.contains("book")) return;
    if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); go(i + 1); }
    else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); go(i - 1); }
  });
  addEventListener("pointerdown", unlock, { capture: true });
  addEventListener("keydown", unlock, { capture: true });

  const snd = $("#snd");
  const paintSnd = () => { snd.setAttribute("aria-pressed", String(!isMuted())); snd.classList.toggle("off", isMuted()); };
  snd.onclick = () => { setMuted(!isMuted()); paintSnd(); };
  paintSnd();
  paint();
  return { go, get i() { return i; }, call(on) { next.classList.toggle("call", on); } };
}
