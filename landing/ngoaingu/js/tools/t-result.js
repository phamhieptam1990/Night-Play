/* Màn kết quả chấm band: band tổng lớn + 4 ô tiêu chí + lỗi (danh sách gọn bấm mở, js/vocab/compact-list.js) + cách nâng band + đoạn viết lại (sao chép được).
   r: kết quả máy chủ đã chuẩn hoá {overall, criteria[4], errors[], tips[], model, warn}; ctx: {task, essay, tt, T} (T = bộ chữ chung cho compact-list). */
import { el } from "./t-i18n.js";
import { compactList } from "../vocab/compact-list.js";
const fmt = (b) => (Number.isInteger(b) ? b + ".0" : String(b));
const sec = (h, ...kids) => { const s = el("section", "tr-sec"); s.append(el("h3", "", h), ...kids); return s; };
function crit(tt, c, task) {
  const key = c.id === "ta" ? (task === 1 ? "ta1" : "ta2") : c.id, li = el("li", "tr-crit"), h = el("div", "tr-crit-h"), bar = el("div", "tr-bar"), f = el("i", "");
  h.append(el("b", "", tt(key)), el("span", "tr-crit-b", fmt(c.band)));
  f.style.width = Math.round((c.band / 9) * 100) + "%";
  bar.setAttribute("role", "img"); bar.setAttribute("aria-label", tt(key) + ": " + fmt(c.band) + " / 9"); bar.append(f);
  li.append(h, bar, el("p", "tr-crit-c", c.comment));
  return li;
}
function errCard(tt, e) {
  const d = el("div", "tr-ecard");
  [["orig", e.quote, "q"], ["better", e.fix, "f"]].forEach(([k, v, c]) => { const p = el("p", "tr-line"); p.append(el("small", "", tt(k)), el("span", "tr-" + c, v)); d.append(p); });
  d.append(el("p", "tr-why", tt("why") + ": " + e.why));
  return d;
}
export function resultView(r, ctx) {
  const { tt, T, task } = ctx, w = el("div", "tr-res"), top = el("div", "tr-top"), big = el("div", "tr-big");
  big.append(el("b", "", fmt(r.overall)), el("small", "", tt("overall") + " · " + tt("of9")));
  top.append(big);
  w.append(top);
  if (r.warn && r.warn.under) { const u = el("p", "tr-warn", "⚠ " + tt("under", { m: r.warn.min })); u.setAttribute("role", "note"); w.append(u); }
  const cl = el("ul", "tr-crits");
  r.criteria.forEach((c) => cl.append(crit(tt, c, task)));
  w.append(sec(tt("crit"), cl));
  const eh = el("div", "vs-grid tr-errs");
  w.append(sec(tt("errors"), eh));
  compactList(eh, r.errors, { t: (k) => (T && T[k]) || k, renderCard: (e) => errCard(tt, e), label: (e) => ({ w: e.quote, lang: "en", sub: "→ " + e.fix }) });
  const tl = el("ul", "tr-tips");
  r.tips.forEach((x) => tl.append(el("li", "", x)));
  w.append(sec(tt("tips"), tl));
  const cp = el("button", "tw-sm tr-copy", tt("copy"));
  cp.type = "button";
  cp.onclick = () => { try { navigator.clipboard.writeText(r.model); } catch (e) {} cp.textContent = "✓ " + tt("copied"); setTimeout(() => (cp.textContent = tt("copy")), 1800); };
  w.append(sec(tt("model"), el("p", "tr-model", r.model), cp));
  const det = el("details", "tr-essay");
  det.append(el("summary", "", tt("yourEssay")), el("p", "", ctx.essay));
  w.append(det, el("p", "tr-note", tt("estimate")));
  return w;
}
