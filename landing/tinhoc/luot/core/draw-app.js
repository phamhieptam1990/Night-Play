/* Khung bài "xưởng đồ hoạ" (b12-b15, b33): chữ dẫn trên, bàn vẽ giữa, lựa chọn dưới; lật cảnh bằng core/pager.js. Không chấm điểm.
   createDrawLesson({ key, fresh, acts, onBook(hếtBài) }) -> { pager, state, render, floor }
   act = { title, render(api) , reset?(S) }; api: S, world (khung rỗng mỗi lần render), say(lời), bar(ghi chú, nút[]), save(), finish(), good(), bad(),
   render() (vẽ lại cả cảnh), rewind(), go(i), later(ms, fn) (tự huỷ khi vẽ lại).
   nút = { k, label, aria?, fn, tone?: "main"|"back", on?: đã chọn, off?: khoá, wide?: nguyên hàng, dot?: màu, icon?: ruột svg } */
import { createPager } from "./pager.js";
import { $, el, say, announce } from "./ui.js";
import { sfx, buzz } from "./sound.js";

export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function button(b) {
  const n = el("button", { type: "button", class: `ch ${b.tone || ""}${b.wide ? " wide" : ""}`, "data-k": b.k,
    on: { click: () => { if (b.off) return; sfx.tick(); b.fn(); } } });
  if (b.dot) n.append(el("i", { class: "dot", style: `--c:${b.dot}`, "aria-hidden": "true" }));
  if (b.icon) n.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" aria-hidden="true">${b.icon}</svg>`);
  if (b.label) n.append(el("span", { text: b.label }));
  if (b.aria) n.setAttribute("aria-label", b.aria);
  if (b.on !== undefined) n.setAttribute("aria-pressed", String(!!b.on));
  if (b.off) n.setAttribute("aria-disabled", "true");
  return n;
}

export function createDrawLesson({ key, fresh, acts, onBook }) {
  const barEl = $("#bar"), world = $("#world");
  const copy = () => JSON.parse(JSON.stringify(fresh));
  let save = { i: 0, s: copy(), done: {} };
  try {
    const old = JSON.parse(localStorage.getItem(key));
    if (old) save = { i: old.i | 0, s: Object.assign(copy(), old.s), done: old.done || {} };
  } catch (e) {}
  const persist = () => { try { localStorage.setItem(key, JSON.stringify(save)); } catch (e) {} };
  let cur = Math.max(0, Math.min(acts.length - 1, save.i)), pager = null, timers = [];

  function bar(note, list = []) {
    const held = barEl.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    barEl.textContent = "";
    if (note) barEl.append(typeof note === "string" ? el("p", { class: "note", text: note }) : note);
    if (list.length) barEl.append(el("div", { class: "acts-row", role: "group", "aria-label": "Lựa chọn của em" }, list.map(button)));
    if (held !== null) (barEl.querySelector(`[data-k="${held}"]`) || barEl.querySelector("button:not([aria-disabled])"))?.focus({ preventScroll: true });
  }
  const api = {
    get S() { return save.s; },
    world, say, bar, save: persist,
    get index() { return cur; },
    go: (i) => pager.go(i),
    render: () => render(),
    later(ms, fn) { const t = setTimeout(fn, reduced ? Math.min(ms, 60) : ms); timers.push(t); return t; },
    finish(ok = true) {
      if (!save.done[cur]) { save.done[cur] = 1; }
      persist();
      if (ok) pager.call(true);
    },
    bad() { sfx.off(); buzz(25); },
    good() { sfx.win(); },
    rewind() {
      sfx.swoosh();
      acts[cur].reset?.(save.s);
      pager.call(false);
      render();
    },
  };
  function render() {
    timers.forEach(clearTimeout);
    timers = [];
    persist();
    const held = world.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    world.textContent = "";
    world.className = "";
    world.removeAttribute("style");
    document.body.dataset.act = cur + 1;
    acts[cur].render(api);
    if (held) world.querySelector(`[data-k="${held}"]`)?.focus({ preventScroll: true });
  }
  function show(i) {
    cur = i;
    save.i = i;
    pager?.call(false);
    barEl.textContent = "";
    render();
    document.documentElement.dataset.floor = i + 1;
    if (save.done[i]) pager?.call(true);
  }
  pager = createPager({
    count: acts.length, start: cur, titles: acts.map((a) => a.title),
    onChange: show,
    onDrag: (dy) => { $("#app").style.transform = dy ? `translateY(${dy * 0.2}px)` : ""; },
    onEnd: () => onBook(true),
    onSide: () => onBook(false),
  });
  show(cur);
  announce("Cảnh " + (cur + 1) + ": " + acts[cur].title);
  return { pager, state: save, render, get floor() { return cur; } };
}
