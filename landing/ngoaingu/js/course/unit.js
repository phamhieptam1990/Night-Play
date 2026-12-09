/* Màn một chương: mục tiêu, 5 bài (hoặc ít hơn ở chế độ trẻ em), kiểm tra chương. */
import { el, guide } from "./parts.js";
import { loc } from "./data.js";
import * as Store from "./store.js";
import { stars } from "../learn/ui-parts.js";
import { starsOf } from "../learn/progress.js";
import { icon } from "../icons.js";
const IC = { vocab: "cards", grammar: "pencil", listen: "speaker", ai: "speak", task: "notebook" };
export function renderUnit(root, S, unit) {
  const { t, ui, kid } = S,
    w = el("div", "cs-unitview" + (kid ? " kid" : "")),
    back = el("button", "cs-back wide", "← " + t("c.hub")),
    inf = Store.unitInfo(unit, kid);
  back.type = "button";
  const fb = unit.id.split("-")[1].length > 2 ? () => S.openPrep(unit.id.split("-")[1]) : S.home;
  back.onclick = () => S.back(fb);   /* khoá luyện thi: về danh sách chương của khoá */
  if (unit.id.split("-")[1].length > 2) back.textContent = "← " + t("p.back");
  w.append(back, el("small", "cs-ukick", t("c.unitN", { n: unit.n })), el("h2", "", loc(unit.title, ui)));
  if (kid) w.append(guide(t("c.guideUnit")));
  const can = (unit.cando && (unit.cando[ui] || unit.cando.vi)) || [];
  if (can.length && !kid) {
    const ul = el("ul", "cs-cando");
    can.forEach((x) => ul.append(el("li", "", x)));
    w.append(el("small", "cs-lab", t("c.cando")), ul);
  }
  const list = el("ol", "cs-lessons");
  Store.visible(unit, kid).forEach((l, i) => {
    const p = Store.lessonOf(l.id),
      b = el("button", "cs-lesson" + (p ? " done" : ""));
    b.type = "button";
    const ic = el("span", "cs-lic");
    ic.append(icon(IC[l.type] || "puzzle", 28));
    const tx = el("span", "cs-ltx");
    tx.append(el("small", "", t("c.type." + l.type)), el("b", "", loc(l.title, ui)));
    b.append(ic, tx, p ? stars(starsOf(p.score)) : el("span", "cs-arr", "›"));
    b.onclick = () => S.open(unit.id, l.id);
    const li = el("li", "");
    li.append(b);
    list.append(li);
  });
  const tb = el("button", "cs-lesson cs-testrow" + (inf.passed ? " done" : "")),
    li = el("li", "");
  tb.type = "button";
  const ic = el("span", "cs-lic");
  ic.append(icon("trophy", 28));
  const tx = el("span", "cs-ltx");
  tx.append(
    el("small", "", t(unit.id.split("-")[1].length > 2 ? "p.goal" : "c.testPassNeed", { p: Store.passOf(unit) })),
    el("b", "", t("c.unitTest")),
  );
  if (inf.test != null) tx.append(el("span", "cs-umeta", t("c.testScore", { n: inf.test })));
  tb.append(ic, tx, inf.passed ? icon("check", 24) : el("span", "cs-arr", "›"));
  tb.onclick = () => S.open(unit.id, "test");
  li.append(tb);
  list.append(li);
  w.append(list);
  if (inf.test != null && !inf.passed) w.append(el("p", "cs-note", t("c.reviewHint")));
  root.replaceChildren(w);
}
