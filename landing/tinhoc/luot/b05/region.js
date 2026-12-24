/* Sơ đồ miền p, q chạm được: chạm một chỗ để đặt điểm, chọn phép toán để thấy miền nào đúng. */
import { el, announce } from "../core/ui.js";
import { sfx } from "../core/sound.js";

const LENS = "M160 39.4A70 70 0 0 1 160 160.6A70 70 0 0 1 160 39.4Z";
const UNION = "M160 39.4A70 70 0 1 0 160 160.6A70 70 0 1 0 160 39.4Z";
/* [p, q, đường bao, chỗ đặt điểm, tên đọc] */
const PARTS = [
  [0, 0, "M4 4H316V196H4Z" + UNION, [290, 170], "ngoài cả hai vùng"],
  [1, 0, "M160 39.4A70 70 0 1 0 160 160.6A70 70 0 0 1 160 39.4Z", [92, 112], "chỉ trong vùng p"],
  [0, 1, "M160 39.4A70 70 0 1 1 160 160.6A70 70 0 0 0 160 39.4Z", [228, 112], "chỉ trong vùng q"],
  [1, 1, LENS, [160, 112], "phần chung của p và q"],
];
const OPS = { "p AND q": (p, q) => p & q, "p OR q": (p, q) => p | q, "p XOR q": (p, q) => p ^ q, "NOT p": (p) => 1 - p };

export function regionFig(say) {
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 320 200");
  svg.setAttribute("class", "region");
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", "Sơ đồ hai vùng p và q");
  const add = (tag, at, parent = svg) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    parent.append(e);
    return e;
  };
  let op = "p AND q", at = -1;
  const paths = PARTS.map(([, , d, , name], i) => {
    const e = add("path", { d, "fill-rule": "evenodd", tabindex: 0, role: "button", "aria-label": "Đặt điểm " + name, "data-k": "rg" + i });
    e.addEventListener("click", () => point(i));
    e.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      point(i);
    });
    return e;
  });
  for (const [x, t] of [[92, "p"], [228, "q"]]) add("text", { x, y: 80 }).textContent = t;
  const dot = add("circle", { r: 9, class: "pt", cx: -20, cy: -20 });
  const ops = el("div", { class: "bk-opts rg-ops", role: "radiogroup", "aria-label": "Chọn phép toán" });
  Object.keys(OPS).forEach((name, i) => ops.append(el("button", {
    type: "button", role: "radio", "data-k": "rgop" + i, text: name.replace(/p | q/g, ""), "aria-label": name, "data-op": name, on: { click: () => { op = name; sfx.tick(); paint(); } },
  })));
  function paint() {
    PARTS.forEach(([p, q], i) => paths[i].classList.toggle("on", !!OPS[op](p, q)));
    [...ops.children].forEach((b) => b.setAttribute("aria-checked", String(b.dataset.op === op)));
    if (at < 0) return say("Chỗ sáng là chỗ " + op + " đúng. Chạm thử một chỗ.");
    const [p, q] = PARTS[at];
    say(`Điểm này: p = ${p}, q = ${q}, nên ${op} = ${OPS[op](p, q)}.`);
  }
  function point(i) {
    at = i;
    dot.setAttribute("cx", PARTS[i][3][0]);
    dot.setAttribute("cy", PARTS[i][3][1]);
    sfx.tick();
    paint();
    announce(PARTS[i][4]);
  }
  queueMicrotask(paint);
  return el("div", { class: "fig" }, [ops, svg]);
}
