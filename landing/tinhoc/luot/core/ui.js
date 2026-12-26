/* Lớp chữ + nút chạm trong suốt đặt trùng lên vật 3D (cũng là nút cho bàn phím, trình đọc màn hình). */
export const $ = (s, r = document) => r.querySelector(s);

/* cỡ chữ dùng chung với các trang khác của site (khoá ng-rp-fs, mức 0..4); iPad và máy tính to chữ theo màn */
let fs = 1;
try { fs = [0.92, 1, 1.15, 1.3, 1.5][+(localStorage.getItem("ng-rp-fs") ?? 1)] || 1; } catch (e) {}
function fit() {
  const big = Math.max(1, Math.min(1.6, Math.min(innerWidth, innerHeight * 1.2) / 640));
  document.documentElement.style.fontSize = fs * big * 100 + "%";
  document.documentElement.classList.toggle("big", big > 1.05);
}
fit();
addEventListener("resize", fit);

export function el(tag, attrs = {}, kids = []) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === "text") e.textContent = attrs[k];
    else if (k === "on") for (const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]);
    else e.setAttribute(k, attrs[k]);
  }
  kids.forEach((c) => e.append(c));
  return e;
}

let capTimer, liveTimer;
export function say(text) {
  const c = $("#cap");
  if (c.dataset.t === text) return;
  c.dataset.t = text;
  c.classList.remove("in");
  clearTimeout(capTimer);
  capTimer = setTimeout(() => { c.textContent = text; c.classList.add("in"); }, 90);
  announce(text);
}
let queue = [];
export function announce(text) {
  queue.push(text);
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => { $("#live").textContent = queue.slice(-2).join(" "); queue = []; }, 150);
}

/* một vật chạm: at = [x,y,z] theo toạ độ tầng (hoặc hàm trả về), size = đơn vị thế giới */
export function hot({ label, at, size = 1, tap, drag, drop, key, hint }) {
  const b = el("button", { type: "button", class: "hot", "aria-label": label, "data-k": key || "" });
  let start = null, moved = false;
  if (hint) b.classList.add("hint");
  b.addEventListener("pointerdown", (e) => {
    start = [e.clientX, e.clientY];
    moved = false;
    b.classList.add("down");
    if (drag) b.setPointerCapture(e.pointerId);
  });
  b.addEventListener("pointermove", (e) => {
    if (!start) return;
    if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) moved = true;
    if (drag && moved) drag(e);
  });
  const end = (e) => {
    if (start && moved && drop) drop(e, e.type === "pointercancel");
    start = null;
    b.classList.remove("down");
  };
  b.addEventListener("pointerup", end);
  b.addEventListener("pointercancel", end);
  b.addEventListener("click", (e) => {
    if (drag && moved && e.detail) return;
    tap?.(e);
  });
  return { el: b, at, size, hint: !!hint };
}
