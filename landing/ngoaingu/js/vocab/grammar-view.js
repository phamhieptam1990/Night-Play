/* Tab "Ngữ pháp": thẻ từng thì (Anh) / dạng động từ (Nhật, Hàn): công thức, khi nào dùng, dấu hiệu, 3 câu ví dụ nghe được, lỗi hay gặp; tiếng Anh có thêm bài tập chọn đáp án. */
import * as Speech from "../learn/speech.js";
import { icon } from "../icons.js";
import { el } from "./vocab-dom.js";
import { TENSES } from "./grammar-en.js";
import { FORMS_JA } from "./grammar-ja.js";
import { FORMS_KO } from "./grammar-ko.js";
import { QUIZ } from "./grammar-quiz-en.js";
import { openQuiz } from "./grammar-modal.js";
import { deckPager } from "./deck-pager.js";
import { compactList, listToggle } from "./compact-list.js";
const PAGERS = new WeakMap();   /* mobile: bộ thẻ vuốt ngang + ‹ 1/7 › trên thanh trên (css/m-grammar-v3.css) */
const nb = (x) => String(x).replace(/-/g, "\u2011"); /* gạch nối không ngắt dòng: "-s", "V-ing" không bị tách */
const SETS = { en: TENSES, ja: FORMS_JA, ko: FORMS_KO },
  NAME = { en: "English", ja: "日本語", ko: "한국어" };
let glang = "";
/* công thức: mỗi vế (khẳng định / phủ định / nghi vấn) một dòng; thì tiếng Anh đủ 3 vế thì có nhãn ＋ − ？ (data-k, title đọc to) */
function fml(f, t, lab) {
  const w = el("div", "gr-fs"), ps = String(f).split(" · "), K = lab && ps.length === 3 ? [["+", "g.aff"], ["−", "g.neg"], ["?", "g.q"]] : null;
  ps.forEach((p, i) => {
    const s = el("span", "gr-f", nb(p));
    if (K) { s.dataset.k = K[i][0]; s.title = t(K[i][1]); s.setAttribute("aria-label", t(K[i][1]) + ": " + p); }
    w.appendChild(s);
  });
  return w;
}
/* nhãn đậm đầu dòng ("Dùng khi:", "Lỗi hay gặp:") + nội dung */
const lab = (cls, k, txt, t) => { const p = el("p", cls); p.append(el("b", "gr-lab", t(k)), document.createTextNode(" " + txt)); return p; };
export function grammarView(C) {
  const { S, t, ui, view } = C,
    L = ui === "en" ? "en" : "vi";
  if (!glang) glang = SETS[S.filter] ? S.filter : "en";
  view.replaceChildren();
  view.appendChild(el("h3", "", t("g.title")));
  const tabs = el("div", "vt-tabs gr-langs");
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
  const comp = S.tview === "compact",
    grid = el("div", "gr-grid");
  view.appendChild(listToggle(S, t, () => grammarView(C)));
  const build = (x, i) => {
    const c = el("article", "gr-card"),
      ex = el("ul", "gr-ex");
    const sub = L === "vi" && x.n.en !== x.n.vi && glang === "en" ? x.n.en : "",
      ttl = x.n[L] + (sub ? " · " + sub : ""),
      h4 = el("h4"),
      nm = el("span", "gr-nm", x.n[L]);
    if (sub) nm.appendChild(el("small", "", sub)); /* tên Anh xuống dòng 2 để mọi thẻ cùng chiều cao tiêu đề */
    h4.append(el("span", "gr-no", String(i + 1)), nm);
    c.append(h4, fml(x.f, t, glang === "en"), lab("gr-u", "g.when", nb(x.u[L]), t));
    const k = el("p", "gr-k"), kw = el("span", "gr-kw");   /* từ tín hiệu: chip nhỏ */
    String(x.k).split(/\s*[,，、]\s*/).filter(Boolean).forEach((w) => kw.appendChild(el("span", "gr-chip", w)));
    k.append(el("b", "gr-lab", t(glang === "en" ? "g.signals" : "g.with")), kw);
    c.appendChild(k);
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
    c.append(ex, lab("gr-tip", "g.tip", nb(x.tip[L]), t));
    if (glang === "en" && QUIZ[x.id]) {
      const go = el("button", "ng-btn gr-go", t("g.practice"));
      go.type = "button";
      go.onclick = () => {
        openQuiz(ttl, QUIZ[x.id], t, ui, go);
      };
      c.appendChild(go);
    }
    return c;
  };
  if (comp) {
    const set = SETS[glang];
    compactList(grid, set, { t, renderCard: (x) => build(x, set.indexOf(x)), label: (x) => ({ w: x.n[L], lang: "", sub: x.f.split(" · ")[0] }) });
  } else SETS[glang].forEach((x, i) => grid.appendChild(build(x, i)));
  view.appendChild(grid);
  if (!PAGERS.has(view)) PAGERS.set(view, deckPager(view, { grid: ".gr-grid", item: ".gr-card", ui, lang: ".gr-langs" }));
  setTimeout(PAGERS.get(view), 350);   /* view được dời vào màn toàn màn hình sau khi dựng */
}
