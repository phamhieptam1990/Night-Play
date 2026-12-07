/* Tab "Ngữ pháp": thẻ từng thì (Anh) / dạng động từ (Nhật, Hàn): công thức, khi nào dùng, dấu hiệu, 3 câu ví dụ nghe được, lỗi hay gặp; tiếng Anh có thêm bài tập chọn đáp án. */
import * as Speech from "../learn/speech.js";
import { icon } from "../icons.js";
import { el } from "./vocab-dom.js";
import { TENSES } from "./grammar-en.js";
import { FORMS_JA } from "./grammar-ja.js";
import { FORMS_KO } from "./grammar-ko.js";
import { QUIZ } from "./grammar-quiz-en.js";
import { quiz } from "./grammar-quiz.js";
const nb = (x) => String(x).replace(/-/g, "\u2011"); /* gạch nối không ngắt dòng: "-s", "V-ing" không bị tách */
const SETS = { en: TENSES, ja: FORMS_JA, ko: FORMS_KO },
  NAME = { en: "English", ja: "日本語", ko: "한국어" };
let glang = "";
/* công thức: mỗi vế (khẳng định / phủ định / nghi vấn) một chip riêng, không bị cắt giữa chừng */
function fml(f) {
  const w = el("div", "gr-fs");
  String(f).split(" · ").forEach((p) => w.appendChild(el("span", "gr-f", nb(p))));
  return w;
}
export function grammarView(C) {
  const { S, t, ui, view } = C,
    L = ui === "en" ? "en" : "vi";
  if (!glang) glang = SETS[S.filter] ? S.filter : "en";
  view.replaceChildren();
  view.appendChild(el("h3", "", t("g.title")));
  const tabs = el("div", "vt-tabs");
  tabs.setAttribute("role", "tablist");
  Object.keys(SETS).forEach((l) => {
    const b = el("button", "vt-tab" + (l === glang ? " on" : ""), NAME[l]);
    b.type = "button";
    b.lang = l;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", l === glang);
    b.onclick = () => {
      glang = l;
      grammarView(C);
    };
    tabs.appendChild(b);
  });
  view.append(tabs, el("p", "vs-sub", t("g.intro" + (glang === "en" ? "" : "X"))));
  const grid = el("div", "gr-grid");
  SETS[glang].forEach((x) => {
    const c = el("article", "gr-card"),
      ex = el("ul", "gr-ex");
    c.append(el("h4", "", x.n[L] + (L === "vi" && x.n.en !== x.n.vi && glang === "en" ? " · " + x.n.en : "")), fml(x.f), el("p", "gr-u", nb(x.u[L])));
    c.appendChild(el("p", "gr-k", t(glang === "en" ? "g.signals" : "g.with") + ": " + x.k));
    x.ex.forEach((p) => {
      const li = el("li"),
        b = el("button", "gr-s");
      b.type = "button";
      b.append(icon("speaker", 20), el("span", "", p[0]));
      b.lang = glang;
      b.onclick = () => Speech.speak(p[0], glang, { rate: 0.9 });
      li.appendChild(b);
      if (L === "vi") li.appendChild(el("small", "", p[1]));
      ex.appendChild(li);
    });
    c.append(ex, el("p", "gr-tip", t("g.tip") + ": " + nb(x.tip[L])));
    if (glang === "en" && QUIZ[x.id]) {
      const go = el("button", "ng-btn gr-go", t("g.practice"));
      go.type = "button";
      go.onclick = () => {
        go.replaceWith(quiz(QUIZ[x.id], t, ui));
      };
      c.appendChild(go);
    }
    grid.appendChild(c);
  });
  view.appendChild(grid);
}
