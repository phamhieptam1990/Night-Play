/* Khung "chuyện nghề": cảnh 3D phía trên, lựa chọn phía dưới; mỗi cảnh tự vẽ lại theo trạng thái, tua lại thoải mái, không chấm điểm.
   createCareer({ key, fresh, stage, world, acts, start? }) -> { pager, state, go, render }
   act = { title, render(api) , reset?(S) }; api: S, say, bar(ghi chú, nút[]), view(box | (khung)=>box, góc), save, go, jump, finish, rewind.
   nút = { k, label, fn, tone?: "main"|"back"|"pick", on?: đã chọn, off?: khoá, wide?: nguyên hàng } */
import { createPager } from "./pager.js";
import { $, el, say, announce } from "./ui.js";
import { sfx, buzz } from "./sound.js";

export function createCareer({ key, fresh, stage, world, acts, onBook }) {
  const barEl = $("#bar"), cap = $("#cap");
  const copy = () => JSON.parse(JSON.stringify(fresh));
  let save = { i: 0, s: copy(), done: {} };
  try {
    const old = JSON.parse(localStorage.getItem(key));
    if (old) save = { i: old.i | 0, s: Object.assign(copy(), old.s), done: old.done || {} };
  } catch (e) {}
  const persist = () => { try { localStorage.setItem(key, JSON.stringify(save)); } catch (e) {} };
  let cur = Math.max(0, Math.min(acts.length - 1, save.i)), pager = null, shown = null, snapNext = true, box = [-2, 0, -1, 2, 4, 1], angle = null;

  /* cảnh nhận đúng phần màn còn trống giữa chữ dẫn và nút bấm (màn ngang: nửa bên phải) */
  function layout() {
    if (!stage || document.body.classList.contains("so-on")) return;
    const W = innerWidth, H = innerHeight, r = barEl.getBoundingClientRect(), c = cap.getBoundingClientRect();
    document.body.style.setProperty("--capb", Math.round(c.bottom) + "px");
    const wide = matchMedia("(orientation: landscape)").matches;
    let rect;
    if (wide) {
      const x = Math.max(r.right, c.right) + 6;
      rect = { x, y: 6, w: W - x - 6, h: H - 6 - (H < 500 ? 58 : 84) };
    } else {
      const top = Math.max(56, c.bottom + 2), bottom = barEl.childElementCount ? r.top - 2 : H - 80;
      rect = { x: 0, y: top, w: W, h: Math.max(120, bottom - top) };
    }
    stage.focus(rect);
    stage.frame(typeof box === "function" ? box(rect) : box, snapNext, 0, 1, angle);
    snapNext = false;
  }
  const later = () => requestAnimationFrame(layout);
  new ResizeObserver(later).observe(barEl);
  new ResizeObserver(later).observe(cap);
  addEventListener("resize", () => setTimeout(layout, 30));

  function bar(note, list = []) {
    const held = barEl.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    barEl.textContent = "";
    if (note) barEl.append(typeof note === "string" ? el("p", { class: "note", text: note }) : note);
    if (list.length) {
      const row = el("div", { class: "acts-row", role: "group", "aria-label": "Lựa chọn của em" });
      for (const b of list) {
        const n = el("button", { type: "button", class: `ch ${b.tone || ""}${b.wide ? " wide" : ""}`, "data-k": b.k, text: b.label,
          on: { click: () => { if (b.off) return; sfx.tick(); b.fn(); } } });
        if (b.on !== undefined) n.setAttribute("aria-pressed", String(!!b.on));
        if (b.off) n.setAttribute("aria-disabled", "true");
        row.append(n);
      }
      barEl.append(row);
    }
    if (held !== null) (barEl.querySelector(`[data-k="${held}"]`) || barEl.querySelector("button:not([aria-disabled])"))?.focus({ preventScroll: true });
    later();
  }

  const api = {
    get S() { return save.s; },
    say, bar,
    get index() { return cur; },
    view(b, a) { box = b; angle = a; later(); },
    save: persist,
    go: (i) => pager.go(i),
    render,
    /* xong phần việc của cảnh: mời sang cảnh sau */
    /* tua về một cảnh khác để làm lại phần đó */
    jump(i) { sfx.swoosh(); acts[i].reset?.(save.s); persist(); i === cur ? render() : pager.go(i); },
    finish(ok = true) {
      if (!save.done[cur]) { save.done[cur] = 1; persist(); }
      if (ok) pager.call(true);
    },
    bad() { sfx.off(); buzz(25); },
    good() { sfx.win(); },
    rewind() {
      sfx.swoosh();
      acts[cur].reset?.(save.s);
      pager.call(false);
      document.body.classList.remove("rewind");
      void document.body.offsetWidth;
      document.body.classList.add("rewind");
      persist();
      render();
    },
  };

  function render() {
    persist();
    acts[cur].render(api);
    shown = cur;
  }
  function show(i) {
    cur = i;
    save.i = i;
    pager?.call(false);
    if (shown !== null) world?.leave?.();
    render();
    document.documentElement.dataset.floor = i + 1;
  }

  pager = createPager({
    count: acts.length, start: cur, titles: acts.map((a) => a.title),
    onChange: show,
    onDrag: (dy) => stage?.setDrag(dy),
    onEnd: () => onBook(true),
    onSide: () => onBook(false),
  });
  show(cur);
  announce("Cảnh " + (cur + 1) + ": " + acts[cur].title);
  return { pager, state: save, render, layout, get floor() { return cur; }, get shown() { return shown; } };
}
