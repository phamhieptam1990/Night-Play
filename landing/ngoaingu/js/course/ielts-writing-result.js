/* Màn kết quả chấm IELTS Writing: band tổng, 4 thanh tiêu chí, lỗi (trích → sửa → lý do), cách nâng band, đoạn mẫu. */
import { el } from "./parts.js";
const fmt = (b) => (Number.isInteger(b) ? b + ".0" : String(b));
function criterion(tt, c, task) {
  const key = c.id === "ta" ? (task === 1 ? "ta1" : "ta2") : c.id, li = el("li", "iw-crit");
  const head = el("div", "iw-crit-h");
  head.append(el("b", "", tt(key)), el("span", "iw-crit-b", fmt(c.band)));
  const bar = el("div", "iw-bar");
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", tt(key) + ": " + fmt(c.band) + " / 9");
  const fill = el("i", "");
  fill.style.width = Math.round((c.band / 9) * 100) + "%";
  bar.append(fill);
  li.append(head, bar, el("p", "iw-crit-c", c.comment));
  return li;
}
function errorItem(tt, e) {
  const li = el("li", "iw-err");
  [["orig", e.quote, "iw-q"], ["fix", e.fix, "iw-f"]].forEach(([k, v, cls]) => {
    const r = el("p", "iw-line");
    r.append(el("small", "", tt(k)), el("span", cls, v));
    li.append(r);
  });
  li.append(el("p", "iw-why", tt("why") + ": " + e.why));
  return li;
}
const section = (h, ...kids) => {
  const s = el("section", "iw-sec");
  s.append(el("h3", "", h), ...kids);
  return s;
};
/* r: kết quả máy chủ đã chuẩn hoá; ctx: {task, essay, title}; act: {again, other, back} */
export function renderResult(host, tt, r, ctx, act) {
  const w = el("div", "iw-res"), top = el("div", "iw-score");
  const b = el("button", "cs-back wide", "← " + tt("other"));
  b.type = "button";
  b.onclick = act.other;
  const big = el("div", "iw-big");
  big.append(el("b", "", fmt(r.overall)), el("small", "", tt("overall") + " · " + tt("of9")));
  top.append(big, el("p", "iw-ctitle", ctx.title));
  w.append(b, top);
  if (r.warn && r.warn.under) {
    const u = el("p", "iw-warn", tt("underWarn", { m: r.warn.min }));
    u.setAttribute("role", "note");
    w.append(u);
  }
  const cl = el("ul", "iw-crits");
  r.criteria.forEach((c) => cl.append(criterion(tt, c, ctx.task)));
  w.append(section(tt("crit"), cl));
  const el2 = el("ul", "iw-errs");
  r.errors.forEach((e) => el2.append(errorItem(tt, e)));
  w.append(section(tt("errors"), el2));
  const tl = el("ul", "iw-tips");
  r.tips.forEach((x) => tl.append(el("li", "", x)));
  w.append(section(tt("tips"), tl));
  w.append(section(tt("model"), el("p", "iw-model", r.model)));
  const det = el("details", "iw-essay");
  det.append(el("summary", "", tt("showEssay")), el("p", "", ctx.essay));
  const row = el("div", "iw-actions"), again = el("button", "ng-btn go", tt("again")), other = el("button", "ng-btn", tt("other"));
  again.type = other.type = "button";
  again.onclick = act.again;
  other.onclick = act.other;
  row.append(again, other);
  w.append(det, row);
  host.replaceChildren(w);
  window.scrollTo(0, 0);
}
