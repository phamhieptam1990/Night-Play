/* Nút "Chấm bài viết bằng AI" trong bài Writing của khoá luyện thi IELTS: mở công cụ chấm IELTS (ielts-writing.js) ở đúng Task 1/2.
   Chỉ hiện cho bài kind:"write" của khoá en-ielts-… và người lớn (khoá luyện thi vốn đã chỉ cho người lớn). */
import { el } from "./parts.js";
import { openIelts, css } from "./ielts-writing.js";
import { tr } from "./ielts-writing-i18n.js";
const CHART = /\b(chart|graph|table|diagram|map|process|data|percent|visitors|figures)\b/i;
/* Task 1 nếu đề nói về biểu đồ/số liệu/quy trình, còn lại là Task 2 (bài luận) */
export const ieltsTaskOf = (L) => (CHART.test(String((L.prompt && L.prompt.en) || "") + " " + String((L.title && L.title.en) || "")) ? 1 : 2);
export const isIeltsWrite = (L, ctx) => !ctx.kid && ctx.lang === "en" && L.kind === "write" && /^en-ielts-/.test(String(L.id || ""));
export function iwButton(L, ctx, c) {
  if (!isIeltsWrite(L, ctx)) return null;
  css();
  const tt = tr(ctx.ui), task = ieltsTaskOf(L), box = el("div", "cs-iwlink"), b = el("button", "ng-btn cs-iwbtn", tt("lessonBtn"));
  b.type = "button";
  b.onclick = () => openIelts(c.host, { t: ctx.t, ui: ctx.ui }, c.onExit, task);
  box.append(b, el("small", "", tt("lessonHint", { t: tt("task" + task) })));
  return box;
}
