/* SỔ TAY mới: cảnh 3D tràn màn, chữ lớn đặt thẳng lên cảnh, lật dọc như phần chơi.
   createSo({ id, title, stage, pages, toc: { scene, entries }, print }) -> { open(id), close(), from(fn), isOpen }
   Cách khai báo: docs/TINHOC-SO-TAY-MOI.md */
import { $, el, announce } from "../ui.js";
import { createScenes } from "./scene.js";
import { KINDS, btn } from "./kinds.js";
import { contents } from "./toc.js";
import { audio } from "./audio.js";

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const BOOK = "M5 4h6a2 2 0 012 2v14a2 2 0 00-2-2H5zM19 4h-4a2 2 0 00-2 2v14a2 2 0 012-2h4z";

export function createSo({ id, title, stage, pages, toc, print, kinds, ambient }) {
  const K = { ...KINDS, ...kinds };
  const scenes = createScenes(stage);
  const KEY = "th-so-" + id;
  let seen = new Set();
  try { seen = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch (e) {}
  /* 0 = mục lục, 1..n = trang, n+1 = hết sổ */
  const END = pages.length + 1;
  let i = 0, root, head, foot, layer, nav, dots, prev, next, extra = null, page = null, opener, pageFor = () => null, why = false, spots = [];

  const open = el("button", { type: "button", id: "book", "aria-label": "Sổ tay", "data-k": "book" });
  open.innerHTML = svg(BOOK);
  open.onclick = () => openAt(pageFor());
  document.body.append(open);

  function build() {
    head = el("div", { class: "so-head" });
    foot = el("div", { class: "so-foot" });
    layer = el("div", { class: "so-layer" });
    const round = (cls, k, label, d, fn) => {
      const b = el("button", { type: "button", class: cls, "aria-label": label, "data-k": k, on: { click: fn } });
      b.innerHTML = svg(d);
      return b;
    };
    prev = round("nb", "so-prev", "Trang trước", "M6 15l6-6 6 6", () => go(i - 1));
    next = round("nb go", "so-next", "Trang sau", "M6 9l6 6 6-6", () => forward());
    /* nhiều trang thì đếm số, chấm sẽ chiếm hết thanh đáy */
    const many = pages.length > 8;
    dots = el("div", { class: many ? "so-count" : "dots", "aria-hidden": "true" });
    if (!many) for (let k = 0; k <= END; k++) dots.append(el("i"));
    nav = el("nav", { class: "so-nav", "aria-label": "Lật trang" }, [prev, dots, next]);
    const tools = el("div", { class: "so-tools" }, [
      round("so-ic", "so-close", "Đóng sổ tay", "M6 6l12 12M18 6L6 18", close),
      round("so-ic", "so-toc", "Mục lục", "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z", () => go(0)),
    ]);
    const col = el("div", { class: "so-col" }, [head, foot]);
    root = el("section", { id: "so", role: "dialog", "aria-modal": "true", "aria-label": title, "data-book": id }, [col, layer, nav, tools]);
    swipe();
  }
  function swipe() {
    let y0 = null, x0 = 0;
    /* vuốt được cả khi ngón tay đặt lên nút: đi quá 10px mới giữ con trỏ, lúc đó nút không nhận cú bấm */
    let held = false;
    root.addEventListener("pointerdown", (e) => {
      if (e.target.closest("input")) return;
      y0 = e.clientY; x0 = e.clientX; held = false;
    });
    root.addEventListener("pointermove", (e) => {
      if (y0 === null) return;
      if (!held && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) { held = true; root.setPointerCapture(e.pointerId); }
      if (held) scenes.drag(e.clientY - y0);
    });
    const up = (e) => {
      if (y0 === null) return;
      const dy = e.clientY - y0, dx = e.clientX - x0;
      y0 = null;
      scenes.drag(0);
      if (e.type === "pointerup" && Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx)) dy < 0 ? forward() : go(i - 1);
    };
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    let lock = 0;
    root.addEventListener("wheel", (e) => {
      const now = performance.now();
      if (now < lock || Math.abs(e.deltaY) < 24) return;
      lock = now + 650;
      e.deltaY > 0 ? forward() : go(i - 1);
    }, { passive: true });
  }
  const forward = () => { if (!page?.next?.()) go(i + 1); };

  /* cảnh nằm vào chỗ chữ chừa ra: màn dọc ở giữa đầu và chân, màn ngang ở nửa phải */
  function refit() {
    if (!root?.isConnected) return;
    const W = innerWidth, H = innerHeight;
    const wide = W >= 640 && W > H * 1.1;
    root.classList.toggle("wide", wide);
    root.classList.toggle("short", H < 620);
    /* máy dọc thấp, trang mã: nút lật trang đứng thành cột bên phải ngay trên mã, cảnh được thêm chỗ */
    const dock = !wide && H < 620 && root.dataset.kind === "code";
    root.classList.toggle("dock", dock);
    nav.style.bottom = "";
    if (wide) {
      const x = W * 0.43, y = H < 500 ? 8 : H * 0.09;
      scenes.place({ x, y, w: W - x - 6, h: H - y - (H < 500 ? 24 : H * 0.07) });
    } else {
      /* chỉ tính phần tử đang hiện (dòng ẩn trả về 0); cho cảnh lấn nhẹ vào phần chuyển sắc */
      const top = Math.max(56, ...[...head.children].map((c) => c.getBoundingClientRect().bottom));
      const first = [...foot.children].find((c) => c.offsetHeight);
      const code = first ? first.getBoundingClientRect().top : H;
      if (dock) nav.style.bottom = `${H - code + 4}px`;
      const bottom = dock ? code : Math.min(code, nav.getBoundingClientRect().top);
      const lap = H < 620 ? 2 : 6;
      scenes.place({ x: 0, y: top - lap, w: dock ? W - 64 : W, h: Math.max(150, bottom - top + lap * 2) });
    }
  }
  function flip(p, on) {
    why = on;
    scenes.look(on ? p.why.view : {}, on ? p.why.box : null);
    scenes.api.why?.(on);
    audio.swoosh();
    const line = head.querySelector(".so-line");
    line.textContent = on ? p.why.text : p.line;
    root.classList.toggle("why", on);
    announce(line.textContent);
    refit();
  }
  function go(to) {
    const n = Math.max(0, Math.min(END, typeof to === "number" ? to : pages.findIndex((p) => p.id === to) + 1));
    if (n !== i) audio.swoosh();
    extra?.remove();
    extra = null;
    page?.leave?.();
    scenes.api?.why?.(false);
    why = false;
    root.classList.remove("why");
    i = n;
    head.textContent = foot.textContent = layer.textContent = "";
    spots = [];
    const isToc = n === 0 || n === END, p = isToc ? null : pages[n - 1];
    root.dataset.kind = isToc ? (n ? "end" : "toc") : p.kind;
    const scene = scenes.show(isToc ? "toc" : p.id, isToc ? (n ? END : 0) : n, isToc ? toc.scene : p.scene);
    const host = { head, foot, scene, audio, refit, close, seen, entries: toc.entries, words: toc.words, print: doPrint, go: (x) => go(x ?? 0),
      /* nút phụ (Vì sao?, In) nằm chung thanh đáy */
      side: (b) => nav.prepend((extra = b)),
      hint: (v) => spots.forEach((s) => s.el.classList.toggle("hint", s.v === v)) };
    if (isToc) {
      scene.reduce = scenes.reduce;
      page = contents(host, layer, n === END);
    } else {
      page = K[p.kind](host, p);
      if (p.why) {
        const b = btn("so-why", "so-why", "Vì sao?", () => {
          flip(p, !why);
          b.textContent = why ? "Trở lại" : "Vì sao?";
          b.setAttribute("aria-pressed", String(why));
        }, { "aria-pressed": "false" });
        host.side(b);
      }
      (scene.spots || []).forEach((s) => {
        const b = btn("so-spot", "so-spot-" + s.key, "", () => { host.hint(null); page.tap?.(s.v); }, { "aria-label": s.label });
        if (s.hint) b.classList.add("hint");
        layer.append(b);
        spots.push({ ...s, el: b });
      });
      page.ready?.();
      seen.add(p.id);
      try { localStorage.setItem(KEY, JSON.stringify([...seen])); } catch (e) {}
    }
    scene.enter?.();
    [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
    if (pages.length > 8) dots.textContent = isToc ? (n ? "Hết" : "Đầu") : `${n}/${pages.length}`;
    prev.disabled = i === 0;
    next.disabled = i === END;
    refit();
    announce(`Sổ tay, ${isToc ? (n ? "hết sổ" : "mục lục") : `${p.name}, trang ${n} trên ${pages.length}`}`);
  }
  scenes.onTick(() => {
    if (i === 0 || i === END) return page?.place(scenes.project);
    for (const s of spots) {
      const [x, y, unit] = scenes.project(typeof s.at === "function" ? s.at() : s.at);
      const d = Math.max(48, (s.size || 1) * unit);
      const st = s.el.style;
      st.transform = `translate(${(x - d / 2).toFixed(1)}px,${(y - d / 2).toFixed(1)}px)`;
      st.width = st.height = d.toFixed(0) + "px";
    }
  });
  function doPrint() {
    let box = $("#print");
    if (!box) document.body.append((box = el("div", { id: "print" })));
    box.innerHTML = print;
    window.print();
  }
  function openAt(to) {
    if (!root) build();
    if (!root.isConnected) {
      opener = document.activeElement;
      document.body.append(root);
      document.body.classList.add("book", "so-on");
      audio.open(ambient);
      audio.unlock();
      scenes.open();
      $("#snd")?.addEventListener("click", sync);
    }
    const n = typeof to === "number" ? to : pages.findIndex((p) => p.id === to) + 1;
    i = Math.max(0, n);
    go(i);
    requestAnimationFrame(() => { refit(); scenes.snap(); });
    next.focus({ preventScroll: true });
  }
  const sync = () => audio.sync();
  function close() {
    if (!root?.isConnected) return;
    page?.leave?.();
    root.remove();
    document.body.classList.remove("book", "so-on");
    scenes.close();
    audio.close();
    $("#snd")?.removeEventListener("click", sync);
    /* bài tự đóng khung lại chỗ đang chơi */
    dispatchEvent(new Event("resize"));
    opener?.focus?.({ preventScroll: true });
  }
  addEventListener("keydown", (e) => {
    if (!root?.isConnected || e.target.closest("input, .sheet")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "ArrowRight") { e.preventDefault(); forward(); }
    else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
  });
  addEventListener("resize", () => setTimeout(refit, 0));
  return {
    open: openAt, close, from: (f) => (pageFor = f), get isOpen() { return !!root?.isConnected; },
    get index() { return i; }, audio,
  };
}
