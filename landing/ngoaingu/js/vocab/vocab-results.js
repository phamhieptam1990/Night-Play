/* Màn kết quả tra từ (danh sách thẻ, gợi ý "ý bạn là", báo thiếu từ). C = ngữ cảnh dùng chung từ vocab-ui.js. */
import * as NB from "./notebook.js";
import { card } from "./card.js";
import { el } from "./vocab-dom.js";
export function results(C, q, r) {
  const { t, view } = C;
  view.replaceChildren();
  const head = el("div", "vs-head");
  head.appendChild(el("h3", "", r.list.length ? t("v.resFor", { n: r.list.length, q }) : t("v.noneFor", { q })));
  view.appendChild(head);
  if (r.kind === "reverse") view.appendChild(el("p", "ng-hint", t("v.reverse")));
  if (r.kind === "prefix") view.appendChild(el("p", "ng-hint", t("v.prefix")));
  if (!r.list.length) {
    const b = el("div", "vs-none");
    b.appendChild(el("p", "", t("v.noneHelp")));
    if (r.near.length) {
      b.appendChild(el("p", "ng-hint", t("v.didYouMean")));
      const row = el("div", "vs-near");
      r.near.forEach((w) => {
        const c = el("button", "vs-chip", w);
        c.type = "button";
        c.onclick = () => {
          C.inp.value = w;
          C.run(w);
        };
        row.appendChild(c);
      });
      b.appendChild(row);
    }
    const rep = el("button", "ng-btn", t("v.report"));
    rep.type = "button";
    rep.onclick = () => {
      NB.reportMissing(q);
      rep.textContent = t("v.reported");
      rep.disabled = true;
    };
    b.appendChild(rep);
    view.appendChild(b);
    return;
  }
  const g = el("div", "vs-grid" + (r.list.length === 1 ? " single" : " has-feat"));
  r.list.forEach((e) => g.appendChild(card(e, C.ctx, { auto: r.list.length <= 6 })));
  view.appendChild(g);
}
