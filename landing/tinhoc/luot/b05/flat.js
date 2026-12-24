/* Máy không có WebGL: bản phẳng tối giản, cùng tám cảnh, cùng phép lôgic và lời. */
import { $, el, say } from "../core/ui.js";
import { createPager } from "../core/pager.js";
import { sfx } from "../core/sound.js";
import { TITLES, CAP, OPS, circuit, formula, save, persist, GATES } from "./logic.js";
import { openNotes } from "./notes.js";

const lamp = (v) => `<i class="lamp${v ? " on" : ""}" role="img" aria-label="Đèn ${v ? "sáng" : "tắt"}">${v ? 1 : 0}</i>`;
const SCENES = [
  { names: ["K"], out: (s) => s[0], cap: (s) => CAP.s1[s[0] ? 1 : 0] },
  { names: ["A", "B"], out: (s) => s[0] & s[1], cap: (s) => CAP.s2[s[0] & s[1] ? 2 : 0], join: "—" },
  { names: ["A", "B"], out: (s) => s[0] | s[1], cap: (s) => CAP.s3[s[0] | s[1] ? 1 : 0], join: "∥" },
  { names: ["Nắng"], out: (s) => 1 - s[0], cap: (s) => CAP.s4[s[0] ? 1 : 2] },
  { names: ["Chân", "Đầu"], out: (s) => s[0] ^ s[1], cap: (s) => CAP.s5[s[0] ^ s[1] ? 3 : 0] },
];

export function start() {
  const root = el("div", { id: "flat" });
  document.querySelector("main").append(root);
  const st = TITLES.map(() => [0, 0, 0]);
  const gates = { 6: ["OR", "AND"], 7: ["OR", "OR"] };
  const btn = (text, pressed, fn, k) => el("button", { type: "button", class: "act sw2", "aria-pressed": String(pressed), "data-k": k, text, on: { click: fn } });
  function draw(i) {
    root.textContent = "";
    const s = st[i], pic = el("div", { class: "pic" }), row = el("div", { class: "acts" });
    const toggle = (k) => () => { s[k] ^= 1; sfx.clack(s[k]); draw(i); };
    if (i < 5) {
      const c = SCENES[i];
      pic.innerHTML = lamp(c.out(s));
      c.names.forEach((n, k) => row.append(btn(`${n}: ${s[k]}`, !!s[k], toggle(k), `s${i + 1}${"ab"[k]}`)));
      say(c.cap(s));
    } else if (i === 5) {
      const line = (op) => `<tr><th>${op}</th>${[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => `<td>${OPS[op](a, b)}</td>`).join("")}</tr>`;
      pic.innerHTML = `<table><tr><th>p q</th><td>00</td><td>01</td><td>10</td><td>11</td></tr>${GATES.map(line).join("")}</table>`;
      say(CAP.s6[1]);
    } else {
      const g = gates[i], c = { g1: g[0], g2: g[1], neg: false };
      pic.innerHTML = lamp(circuit(c, ...s));
      ["A", "B", "C"].forEach((n, k) => row.append(btn(`${n}: ${s[k]}`, !!s[k], toggle(k), `s${i + 1}${"abc"[k]}`)));
      g.forEach((op, k) => row.append(btn(op, false, () => { g[k] = GATES[(GATES.indexOf(op) + 1) % 3]; sfx.tick(); draw(i); }, `g${k}`)));
      const ok = g[0] === "AND" && g[1] === "OR";
      say(i === 6 ? CAP.s7[ok ? 2 : 0] : `Sáng khi ${formula(c)}`);
    }
    root.append(pic, row);
  }
  const pager = createPager({
    count: TITLES.length, start: save.i | 0, titles: TITLES,
    onChange: (i) => { save.i = i; persist(); draw(i); },
    onDrag() {}, onEnd: () => openNotes(pager),
  });
  draw(pager.i);
}
