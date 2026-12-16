/* Màn kết quả tra từ (danh sách thẻ, gợi ý "ý bạn là", báo thiếu từ). C = ngữ cảnh dùng chung từ vocab-ui.js. */
import * as NB from "./notebook.js";
import { fillList, listToggle } from "./compact-list.js";
import { el } from "./vocab-dom.js";
export function results(C, q, r) {
  const { t, view } = C;
  view.replaceChildren();
  const head = el("div", "vs-head");
  head.appendChild(el("h3", "", r.list.length ? t("v.resFor", { n: r.list.length, q }) : t("v.noneFor", { q })));
  view.appendChild(head);
  if (r.kind === "reverse") { head.appendChild(el("span", "vr-tag", t("v.reverseTag"))); view.appendChild(el("p", "ng-hint vr-hint", t("v.reverse"))); }
  if (r.kind === "prefix") view.appendChild(el("p", "ng-hint", t("v.prefix")));
  if (!r.list.length) {
    const b = el("div", "vs-none");
    b.appendChild(el("p", "", t("v.noneHelp")));
    const slot = el("div", "tm-slot");   /* thẻ "Dịch máy" (miss-trans.js, nạp lười chỉ khi không có kết quả) nằm trên gợi ý "ý bạn là" */
    b.appendChild(slot);
    import("./miss-trans.js").then((m) => slot.isConnected && slot.replaceWith(m.missCard(C, q))).catch(() => slot.remove());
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
  /* thanh Danh sách | Chỉ từ: chỉ bỏ ở overlay Tra từ điển (.m-dict-host). KHÔNG dựa class m-dict-view: trang Từ vựng bật nó sau lần dựng đầu → bấm Chỉ từ dựng lại là mất thanh */
  if (r.list.length > 1 && !view.closest(".m-dict-host")) view.insertBefore(listToggle(C.S, t, () => results(C, q, r)), null);
  fillList(g, C.S.tview, r.list, C.ctx, { auto: r.list.length <= 6 });
  view.appendChild(g);
}
