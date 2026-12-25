/* Trang "mã sống": vài dòng mã chữ to, chạm số để đổi (hoặc chạm một dòng để thụt vào / lùi ra), cảnh chạy lại theo đúng mã.
   Trang: { kind: "code", name, line, sub?, vars: { n: { values: [..], init, label } }, src: (v) => [dòng...], scene }
   Dòng là chuỗi có {tên} ở chỗ đổi được, hoặc { toggle: "tên", text: (v) => "...", tip: (v) => "..." }.
   Cảnh: set(v, { instant, out(html), mark(dòng) }); spots v = tên biến. Bài nạp thêm core/so/code.css. */
import { el, announce } from "../ui.js";
import { btn } from "./kinds.js";

const WORDS = "for|in|if|elif|else|while|def|return|and|or|not|break|True|False";
const FNS = "range|toi|tuoi|hat|trong|print|cam_co|round|int|float|str|len|type|input";
const RE = new RegExp(`(#.*$)|("[^"]*"|'[^']*')|\\b(${WORDS})\\b|\\b(${FNS})\\b(?=\\()|\\b(\\d+)\\b`, "g");
/* tô màu một dòng mã (trả HTML đã thoát ký tự); trang qcode của bài cũng dùng */
export const color = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(RE, (m, cm, st, kw, fn) => `<span class="${cm ? "c-cm" : st ? "c-st" : kw ? "c-kw" : fn ? "c-fn" : "c-nu"}">${m}</span>`);

export function code(h, p) {
  const name = el("h2", { class: "so-name long", id: "soT", text: p.name });
  h.head.append(name, el("p", { class: "so-line", text: p.line }));
  const v = Object.fromEntries(Object.entries(p.vars).map(([k, d]) => [k, d.init]));
  const box = el("div", { class: "so-code", role: "group", "aria-label": "Mã Python, chạm chỗ tô vàng để đổi" });
  const out = el("p", { class: "so-out", role: "status" });
  h.foot.append(box, out);
  if (p.sub) h.foot.append(el("p", { class: "so-sub", text: p.sub }));
  let rows = [];
  const io = {
    out: (html) => { if (out.innerHTML !== html) { out.innerHTML = html; h.refit(); } },
    mark: (i) => rows.forEach((r, k) => r.classList.toggle("on", k === i)),
  };
  function chip(key) {
    const b = btn("so-val", "so-val-" + key, String(v[key]), () => step(key, 1),
      { "aria-label": `${p.vars[key].label || key} đang là ${v[key]}. Chạm để đổi` });
    b.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      e.stopPropagation();
      step(key, d);
    });
    return b;
  }
  function paint() {
    const focus = document.activeElement?.dataset?.k;
    const src = p.src(v);
    box.textContent = "";
    /* cỡ chữ theo dòng dài nhất để không dòng nào phải ngắt; ô số rộng hơn chữ số một chút */
    const long = Math.max(...src.map((l) => (typeof l === "string" ? l.replace(/\{\w+\}/g, "000") : l.text(v) + "  " + l.tip(v)).length));
    box.style.setProperty("--ch", Math.max(18, long));
    rows = src.map((l) => {
      let row;
      if (typeof l === "string") {
        row = el("div", { class: "so-ln" });
        l.split(/(\{\w+\})/).forEach((part) => {
          const m = /^\{(\w+)\}$/.exec(part);
          if (m) row.append(chip(m[1]));
          else if (part) { const s = el("span"); s.innerHTML = color(part); row.append(s); }
        });
      } else {
        const s = el("span");
        s.innerHTML = color(l.text(v));
        row = btn("so-ln so-move", "so-val-" + l.toggle, "", () => step(l.toggle, 1), { "aria-label": `${l.text(v).trim()}, ${l.tip(v)}` });
        row.append(s, el("b", { text: l.tip(v) }));
      }
      box.append(row);
      return row;
    });
    if (focus) box.querySelector(`[data-k="${focus}"]`)?.focus({ preventScroll: true });
  }
  function step(key, d) {
    const list = p.vars[key].values;
    v[key] = list[(list.indexOf(v[key]) + d + list.length) % list.length];
    h.audio.bit(d > 0);
    paint();
    h.scene.set({ ...v }, io);
    h.refit();
    announce(`${p.vars[key].label || key} là ${v[key]}`);
  }
  paint();
  h.scene.set({ ...v }, { ...io, instant: true });
  return { tap: (key) => step(key, 1) };
}
