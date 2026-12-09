/* Luyện thi (IELTS/TOEIC...): thẻ khoá ở cuối màn Trung tâm + màn danh sách chương của một khoá. Dùng lại màn chương/trình phát; mở hết chương, không chứng chỉ. */
import { el } from "./parts.js";
import { loc } from "./data.js";
import * as Store from "./store.js";
import { ring } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { ieltsEntry, openIelts } from "./ielts-writing.js";
export const prepOf = (index, lang, id) => (index && index.langs && index.langs[lang] && index.langs[lang].prep && index.langs[lang].prep[id]) || null;
const noteOf = (p, t, ui) => loc(p.note, ui) || t("p.note");
/* thẻ các khoá luyện thi của tiếng đang chọn; không có khoá thì không vẽ gì */
export function prepSection(S) {
  const { t, ui, index, lang } = S,
    all = (index && index.langs && index.langs[lang] && index.langs[lang].prep) || {},
    ids = Object.keys(all);
  const sec = el("section", "cs-prep");
  if (!ids.length) return sec;
  sec.id = "csPrep";
  sec.setAttribute("aria-labelledby", "csPrepH");
  const h = el("h3", "", t("p.title"));
  h.id = "csPrepH";
  sec.append(h, el("p", "cs-prep-p", t("p.intro")));
  const list = el("ul", "cs-prepcards");
  ids.forEach((id) => {
    const p = all[id],
      li = el("li", ""),
      b = el("button", "cs-prepcard");
    b.type = "button";
    const tx = el("span", "cs-ptx");
    tx.append(el("b", "", loc(p.title, ui)), el("small", "", t("c.nUnits", { n: p.units })), el("span", "cs-pnote", noteOf(p, t, ui)));
    b.append(icon("pencil", 30), tx, el("span", "cs-arr", "›"));
    b.onclick = () => S.openPrep(id);
    li.append(b);
    list.append(li);
  });
  sec.append(list);
  return sec;
}
/* màn một khoá luyện thi: tiêu đề, lời tuyên bố, các chương (tất cả mở) */
export function renderPrep(root, S, id) {
  const { t, ui, course } = S,
    w = el("div", "cs-unitview cs-prepview"),
    back = el("button", "cs-back wide", "← " + t("c.hub"));
  back.type = "button";
  back.onclick = () => S.back(S.home);
  w.append(back, el("small", "cs-ukick", t("p.title")), el("h2", "", loc(course.title, ui)));
  const meta = prepOf(S.index, S.lang, id) || course;
  const note = el("p", "cs-prepnote", noteOf(meta, t, ui));
  note.setAttribute("role", "note");
  w.append(note);
  if (id === "ielts") w.append(ieltsEntry(S, () => openIelts(root, S, () => renderPrep(root, S, id))));   /* công cụ chấm bài viết IELTS bằng AI */
  const list = el("ol", "cs-units");
  course.units.forEach((u) => {
    const inf = Store.unitInfo(u, false),
      li = el("li", ""),
      b = el("button", "cs-unit" + (inf.passed ? " done" : "")),
      tx = el("span", "cs-utx");
    b.type = "button";
    tx.append(el("small", "", t("c.unitN", { n: u.n })), el("b", "", loc(u.title, ui)));
    const can = ((u.cando && (u.cando[ui] || u.cando.vi)) || [])[0];
    if (can) tx.append(el("span", "cs-can", can));
    tx.append(el("span", "cs-umeta", t("c.lessonsDone", { a: inf.done, b: inf.total }) + (inf.test != null ? " · " + t("c.testScore", { n: inf.test }) : "")));
    b.append(ring(inf.pct, "%"), tx, icon(inf.passed ? "check" : "star", 24));
    b.onclick = () => S.open(u.id);
    li.append(b);
    list.append(li);
  });
  w.append(list);
  root.replaceChildren(w);
}
