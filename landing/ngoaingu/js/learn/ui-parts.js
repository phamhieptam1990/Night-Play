/* Thành phần giao diện khu học: vòng điểm, sao, tô màu từ đúng/thiếu, pháo giấy, linh vật. */
import * as en from "./lang-rules/en.js";
import * as ja from "./lang-rules/ja.js";
import * as ko from "./lang-rules/ko.js";
import { icon } from "../icons.js";
const RULES = { en, ja, ko };
export const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const NS = "http://www.w3.org/2000/svg";
export function ring(v, label) {
  const w = el("div", "ng-ring"),
    s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 44 44");
  s.setAttribute("aria-hidden", "true");
  [
    ["bg", 100],
    ["fg", v],
  ].forEach(([c, n]) => {
    const k = document.createElementNS(NS, "circle");
    k.setAttribute("cx", 22);
    k.setAttribute("cy", 22);
    k.setAttribute("r", 19);
    k.setAttribute("class", c);
    k.setAttribute("pathLength", 100);
    k.setAttribute("stroke-dasharray", n + " 100");
    s.appendChild(k);
  });
  w.appendChild(s);
  const t = el("div", "ng-ring-t");
  t.appendChild(el("b", "", String(v)));
  t.appendChild(el("small", "", label));
  w.appendChild(t);
  return w;
}
export function stars(n, big) {
  const d = el("span", "ng-stars" + (big ? " big" : ""));
  d.setAttribute("aria-label", n + "/3");
  for (let i = 0; i < 3; i++) d.appendChild(icon(i < n ? "star" : "star-off", big ? 34 : 16));
  return d;
}
/* tô màu câu mẫu: từ/ký tự bạn đã nói đúng (xanh) và còn thiếu (đỏ gạch chân). JA: so với cách đọc kana nếu bạn gõ kana. */
export function diff(model, said, lang, reading) {
  const R = RULES[lang],
    set = new Set(R.tokens(said)),
    cnt = (txt) => Array.from(txt).filter((c) => set.has(R.normalize(c))).length;
  let txt = model;
  if (lang === "ja" && reading && cnt(reading) > cnt(model)) txt = reading;
  const box = el("div", "ng-diff");
  box.lang = lang;
  const parts = lang === "en" ? txt.split(/(\s+)/) : Array.from(txt);
  parts.forEach((p) => {
    const ok = /^[\s、。，．,.!?！？]*$/.test(p) || (lang === "en" ? set.has(R.normalize(p)) : set.has(R.normalize(p)));
    box.appendChild(el("span", ok ? "ok" : "miss", p));
  });
  return box;
}
export function confetti(host) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = el("div", "ng-confetti");
  c.setAttribute("aria-hidden", "true");
  const col = ["#8B5CFF", "#FF4FA3", "#D7FF3F", "#3DDC84", "#FFB020"];
  for (let i = 0; i < 28; i++) {
    const s = el("i");
    s.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;background:" +
      col[i % 5] +
      ";animation-delay:" +
      Math.random() * 0.25 +
      "s;--dx:" +
      (Math.random() - 0.5) * 120 +
      "px;--r:" +
      Math.random() * 720 +
      "deg";
    c.appendChild(s);
  }
  host.appendChild(c);
  setTimeout(() => c.remove(), 1600);
}
export const avatar = () => {
  const i = el("img", "ng-av");
  i.src = "/ngoaingu/assets/mascot.svg";
  i.alt = "";
  i.width = 40;
  i.height = 40;
  return i;
};
