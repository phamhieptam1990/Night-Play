/* Khối mã trong cảnh: tô dòng đang chạy; số kéo được; dòng bấm được để thụt lề / dời chỗ. Kiểu: code.css. */
import { el, announce } from "./ui.js";
import { sfx } from "./sound.js";

/* tô màu: chú thích, xâu, từ khoá, tên hàm (chỉ khi đứng trước dấu ngoặc), số */
const KEYWORDS = "for|in|if|while|else|elif|def|return|and|or|not|break|True|False";
export const CODE_FNS = ["range", "print", "input", "int", "float", "str", "len"];
export function highlighter(fns = []) {
  const re = new RegExp(`(#.*$)|("[^"]*"|'[^']*')|\\b(${KEYWORDS})\\b|\\b(${[...CODE_FNS, ...fns].join("|")})\\b(?=\\()|\\b(\\d+)\\b`, "g");
  return (s) => s.replace(re, (m, cm, st, kw, fn) => `<span class="${cm ? "cm" : st ? "st" : kw ? "kw1" : fn ? "fn" : "nu"}">${m}</span>`);
}

/* cur() trả { lv, p }; change(tên, giá trị); fns = tên lệnh riêng của bài (tô màu như hàm).
   lv: { code(p) -> [dòng | { btn, text, tip }, "{tên}" là chip], ctl: { tên: { min, max } | { options, labels? } }, indent?: tên, move?: tên } */
export function createCode({ cur, change, fns = [], lines = document.getElementById("lines"), vars = document.getElementById("vars") }) {
  const color = highlighter(fns);
  let rows = [], mark = -1;
  function chip(name) {
    const { lv, p } = cur(), c = lv.ctl[name];
    const list = c.options || Array.from({ length: c.max - c.min + 1 }, (_, i) => c.min + i);
    const b = el("button", { type: "button", class: "ctl", role: "slider", "data-k": "ctl-" + name, "aria-label": `Đổi ${name}` });
    const paint = () => {
      const v = cur().p[name];
      b.innerHTML = `<i aria-hidden="true">‹</i>${c.labels?.[v] ?? v}<i aria-hidden="true">›</i>`;
      b.setAttribute("aria-valuenow", list.indexOf(v));
      b.setAttribute("aria-valuemin", 0);
      b.setAttribute("aria-valuemax", list.length - 1);
      b.setAttribute("aria-valuetext", String(c.labels?.[v] ?? v));
    };
    const set = (i, wrap) => {
      const n = wrap ? (i + list.length) % list.length : Math.max(0, Math.min(list.length - 1, i));
      if (list[n] === cur().p[name]) return;
      sfx.tick();
      change(name, list[n]);
      paint();
      announce(`${name} là ${list[n]}`);
    };
    let x0 = null, i0 = 0, moved = false;
    b.addEventListener("pointerdown", (e) => { x0 = e.clientX; i0 = list.indexOf(cur().p[name]); moved = false; b.setPointerCapture(e.pointerId); });
    b.addEventListener("pointermove", (e) => {
      if (x0 === null) return;
      if (Math.abs(e.clientX - x0) > 12) moved = true;
      if (moved) set(i0 + Math.round((e.clientX - x0) / 24));
    });
    b.addEventListener("pointerup", () => (x0 = null));
    b.addEventListener("pointercancel", () => (x0 = null));
    b.addEventListener("click", (e) => {
      if (moved) return void (moved = false);
      const r = b.getBoundingClientRect(), left = e.detail && e.clientX < r.x + r.width / 2;
      set(list.indexOf(cur().p[name]) + (left ? -1 : 1), !!c.options);
    });
    b.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (!d) return;
      e.preventDefault();
      e.stopPropagation();
      set(list.indexOf(cur().p[name]) + d);
    });
    paint();
    return b;
  }
  function text(src) {
    const s = el("span");
    s.innerHTML = color(src.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
    return s;
  }
  function render() {
    const { lv, p } = cur(), focus = document.activeElement?.dataset?.k;
    lines.textContent = "";
    rows = lv.code(p).map((src) => {
      /* dòng bấm được tự khai: { btn: tên tham số 0/1, text: mã, tip: chữ trên nhãn } */
      if (typeof src !== "string") {
        const row = el("button", { type: "button", class: "ln", "data-k": "line-" + src.btn, "aria-label": `${src.text.trim()}, ${src.tip}` },
          [text(src.text), el("span", { class: "move", text: src.tip })]);
        row.onclick = () => { sfx.clack(1); change(src.btn, p[src.btn] ? 0 : 1); render(); };
        lines.append(row);
        return row;
      }
      /* dòng bấm được: hat() thụt vào/lùi ra; S = 0 dời vào/ra vòng lặp */
      const indent = lv.indent && src.trim() === "hat()", move = lv.move && src.trim() === "S = 0";
      let row;
      if (indent || move) {
        const name = indent ? lv.indent : lv.move;
        const tip = indent ? (p[name] ? "⇤ lùi ra" : "⇥ thụt vào") : p[name] ? "↑ đưa ra" : "↓ vào vòng";
        row = el("button", { type: "button", class: "ln", "data-k": "line-" + name, "aria-label": `${src.trim()}, ${tip}` },
          [text(src), el("span", { class: "move", text: tip })]);
        row.onclick = () => { sfx.clack(1); change(name, p[name] ? 0 : 1); render(); };
      } else {
        row = el("div", { class: "ln" });
        src.split(/(\{\w+\})/).forEach((part) => {
          const m = /^\{(\w+)\}$/.exec(part);
          if (part) row.append(m ? chip(m[1]) : text(part));
        });
      }
      lines.append(row);
      return row;
    });
    if (focus) lines.querySelector(`[data-k="${focus}"]`)?.focus({ preventScroll: true });
    highlight(mark);
  }
  /* mã cố định (câu trong đề): chỉ để xem và tô dòng */
  function show(src) {
    lines.textContent = "";
    vars.textContent = "";
    rows = src.split("\n").map((l) => { const r = el("div", { class: "ln" }, [text(l)]); lines.append(r); return r; });
    highlight(-1);
  }
  return {
    render,
    show,
    highlight,
    vars(html) { vars.innerHTML = html; },
  };
  function highlight(i) {
    mark = i;
    rows.forEach((r, k) => r.classList.toggle("on", k === i));
    const r = rows[i];
    if (r && lines.scrollHeight > lines.clientHeight) lines.scrollTop = r.offsetTop - lines.offsetTop - lines.clientHeight / 2;
  }
}
