/* Bước dùng chung của trình phát: màn thông tin (nút Tiếp tục) và danh sách câu hỏi. */
import { el } from "./parts.js";
import { renderItem } from "./items.js";
export const itemSteps = (items) => (items || []).map((it) => (c) => renderItem(it, c));
export const info = (c, nodes, label) => {
  const w = el("div", "cs-info"),
    foot = el("div", "cs-foot"),
    b = el("button", "ng-btn go cs-check", label || c.t(c.last ? "c.finish" : "c.cont"));
  b.type = "button";
  b.onclick = () => c.done(null);
  foot.append(b);
  w.append(...nodes, foot);
  return w;
};
