/* Trang chi tiết một điểm ngữ pháp: công thức, cách dùng, ví dụ (nghe + "+ Ôn tập"), lỗi hay gặp, chọn mức Dễ/Vừa/Khó và làm bài kiểm. */
import * as Speech from "../learn/speech.js";
import { icon } from "../icons.js";
import { el } from "./vocab-dom.js";
import { reviewButton } from "./add-review.js";
import { MODES, progress } from "./gram-lib-data.js";
import { runQuiz } from "./gram-lib-quiz.js";
const nb = (x) => String(x).replace(/-/g, "‑");
const NAMES = { e: "gl.easy", v: "gl.mid", h: "gl.hard" },
  DESC = { e: "gl.easyD", v: "gl.midD", h: "gl.hardD" };
function modeCards(p, C, start) {
  const { t } = C,
    pr = progress()[p.id] || {},
    row = el("div", "gl-modes");
  MODES.forEach((m) => {
    const b = el("button", "gl-mode gl-mode-" + m),
      s = pr[m];
    b.type = "button";
    b.append(el("b", "", t(NAMES[m])), el("span", "", t(DESC[m])), el("small", "", s ? t("gl.best", { a: s.a, b: s.b }) : t("gl.notyet")));
    if (s && s.a === s.b) b.classList.add("full");
    b.onclick = () => start(m);
    row.appendChild(b);
  });
  return row;
}
function examples(p, C) {
  const { ui } = C,
    ul = el("ul", "gr-ex gl-ex");
  p.ex.forEach((x) => {
    const li = el("li", "gl-exrow"),
      b = el("button", "gr-s");
    b.type = "button";
    b.lang = "en";
    b.append(icon("speaker", 20), el("span", "", x[0]));
    b.onclick = () => Speech.speak(x[0], "en", { rate: 0.9 });
    const act = el("div", "gl-exact");
    act.appendChild(reviewButton({ lang: "en", front: x[0], back: x[1], source: "grammar", ui }, "gl-rv"));
    li.append(b, el("small", "", x[1]), act);
    ul.appendChild(li);
  });
  return ul;
}
export function detailView(C, p, onBack) {
  const { t, ui, view } = C,
    L = ui === "en" ? "en" : "vi",
    box = el("div", "gl-detail"),
    test = el("section", "gl-test");
  const back = el("button", "ng-btn ghost gl-back", t("gl.back"));
  back.type = "button";
  back.onclick = onBack;
  const head = el("div", "gl-dh");
  head.append(el("span", "gl-lv gl-lv-" + p.l, p.l), el("h3", "", L === "vi" ? p.n[1] : p.n[0]));
  if (L === "vi") head.appendChild(el("p", "gl-en", p.n[0]));
  const fml = el("div", "gr-fs");
  p.f.split(" · ").forEach((x) => fml.appendChild(el("span", "gr-f", nb(x))));
  const sec = (h, ...kids) => {
    const s = el("section", "gl-sec");
    s.append(el("h4", "", t(h)), ...kids);
    return s;
  };
  const menu = () => {
    test.replaceChildren(el("h4", "", t("gl.test")), el("p", "gl-hint", t("gl.pick")), modeCards(p, C, start));
  };
  function start(m) {
    const q = runQuiz(p, m, C, (a) => (a === "again" ? start(m) : menu()));
    test.replaceChildren(el("h4", "", t("gl.test") + " · " + t(NAMES[m])), q);
    test.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  menu();
  box.append(back, head, sec("gl.formula", fml), sec("gl.usage", el("p", "gl-u", p.u[L === "vi" ? 0 : 1])), sec("gl.examples", examples(p, C)));
  box.append(el("p", "gr-tip", t("gl.mistake") + ": " + nb(p.m[L === "vi" ? 0 : 1])), test, el("p", "gl-draft", t("gl.draft")));
  view.replaceChildren(box);
}
