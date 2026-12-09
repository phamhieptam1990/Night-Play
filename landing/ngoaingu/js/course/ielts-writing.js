/* Công cụ "Chấm bài viết IELTS bằng AI": chọn Task 1/2 + đề, xem lịch sử bài đã chấm. Mở từ màn khoá Luyện thi IELTS (prep.js). Server: server/ng-ielts-writing.js */
import { el } from "./parts.js";
import * as St from "./ielts-writing-store.js";
import { tr, typeName } from "./ielts-writing-i18n.js";
import { openEditor } from "./ielts-writing-edit.js";
import { renderResult } from "./ielts-writing-result.js";
const TASK = "ng-iw-task";
/* nạp CSS khi cần (không sửa HTML của trang học) */
export const css = () => {
  if (document.getElementById("iwCss")) return;
  const l = el("link", "");
  l.id = "iwCss";
  l.rel = "stylesheet";
  l.href = "/ngoaingu/css/ielts-writing.css?v=2";
  const th = el("link", "");   // theme Trung tâm nạp LẠI sau để thắng thứ tự cascade
  th.rel = "stylesheet";
  th.href = "/ngoaingu/css/course-theme.css";
  document.head.append(l, th);
};
/* thẻ lối vào đặt ở màn khoá IELTS; onOpen mở công cụ */
export function ieltsEntry(S, onOpen) {
  css();
  const tt = tr(S.ui), b = el("button", "cs-prepcard iw-entry");
  b.type = "button";
  const tx = el("span", "cs-ptx");
  tx.append(el("b", "", tt("title")), el("span", "cs-pnote", tt("intro")));
  b.append(tx, el("span", "cs-arr", "›"));
  b.onclick = onOpen;
  return b;
}
export async function openIelts(root, S, back, first) {
  css();
  const X = { t: S.t, ui: S.ui, tt: tr(S.ui) }, tt = X.tt;
  let task = (first || +(localStorage.getItem(TASK) || 2)) === 1 ? 1 : 2;   /* first: Task mở sẵn (từ nút trong bài Writing) */
  const w = el("div", "iw-pick");
  const draw = async () => {
    const bank = await St.loadBank(task), tabs = el("div", "iw-tabs"), list = el("ul", "iw-list");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", tt("tasks"));
    [1, 2].forEach((k) => {
      const t = el("button", "iw-tab" + (k === task ? " on" : ""), tt("task" + k));
      t.type = "button";
      t.setAttribute("aria-pressed", String(k === task));
      t.onclick = () => { task = k; try { localStorage.setItem(TASK, String(k)); } catch (e) {} draw(); };
      tabs.append(t);
    });
    ((bank && bank.prompts) || []).forEach((p) => {
      const li = el("li", ""), b = el("button", "iw-card");
      b.type = "button";
      const tx = el("span", "iw-ctx");
      tx.append(el("b", "", p.title), el("small", "", typeName(S.ui, p.type) + " · " + tt("minutes", { m: bank.minutes }) + " · " + tt("words", { n: bank.minWords }) + "+"));
      b.append(tx, el("span", "cs-arr", "›"));
      b.onclick = () => openEditor(root, X, task, p, () => openIelts(root, S, back));
      li.append(b);
      list.append(li);
    });
    if (!bank) list.append(el("li", "iw-msg warn", tt("net")));
    const kids = [back_btn(), el("h2", "", tt("title")), el("p", "iw-small", tt("intro")), el("p", "iw-note", tt("note")), el("h3", "", tt("tasks")), tabs, el("h3", "", tt("pickPrompt")), list, histBox()];
    w.replaceChildren(...kids);
  };
  const back_btn = () => {
    const b = el("button", "cs-back wide", "← " + tt("prep"));
    b.type = "button";
    b.onclick = back;
    return b;
  };
  const histBox = () => {
    const h = St.history(), s = el("section", "iw-hist");
    s.append(el("h3", "", tt("hist")));
    if (!h.length) return s.append(el("p", "iw-small", tt("histNone"))), s;
    const ul = el("ul", "iw-list");
    h.forEach((e) => {
      const li = el("li", ""), b = el("button", "iw-card");
      b.type = "button";
      const tx = el("span", "iw-ctx");
      tx.append(el("b", "", e.title), el("small", "", tt("task" + e.task) + " · " + new Date(e.at).toLocaleDateString(S.ui === "en" ? "en-GB" : "vi-VN") + " · " + tt("words", { n: e.words })));
      b.append(tx, el("span", "iw-hb", Number.isInteger(e.overall) ? e.overall + ".0" : String(e.overall)));
      b.setAttribute("aria-label", e.title + ": " + tt("overall") + " " + e.overall);
      b.onclick = () => renderResult(root, tt, e.result, { task: e.task, essay: e.essay, title: e.title }, { other: () => openIelts(root, S, back), again: () => openIelts(root, S, back) });
      li.append(b);
      ul.append(li);
    });
    const clr = el("button", "ng-btn iw-clr", tt("histClear"));
    clr.type = "button";
    clr.onclick = () => { St.clearHistory(); draw(); };
    s.append(ul, clr);
    return s;
  };
  root.replaceChildren(w);
  window.scrollTo(0, 0);
  await draw();
}
