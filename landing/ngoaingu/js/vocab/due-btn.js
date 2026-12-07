/* Nút nổi bật "Ôn hôm nay (N từ)" cho Sổ từ + trang chủ đề; bấm mở phiên thẻ chỉ gồm từ đến hạn. */
import * as NB from "./notebook.js";
import { flash } from "./flash.js";
import { icon } from "../icons.js";
export function dueBox(view, filter, ctx, done) {
  const { t } = ctx,
    list = NB.due(filter),
    box = document.createElement("div");
  box.className = "srs-due" + (list.length ? "" : " none");
  const txt = document.createElement("div");
  txt.className = "srs-tx";
  const b = document.createElement("b");
  b.textContent = list.length ? t("srs.today", { n: list.length }) : t("srs.allDone");
  const sm = document.createElement("small");
  sm.textContent = list.length ? t("srs.hint") : t("srs.doneHint");
  txt.append(b, sm);
  box.appendChild(txt);
  if (list.length) {
    const go = document.createElement("button");
    go.type = "button";
    go.className = "ng-btn go srs-go";
    go.append(icon("cards", 24), Object.assign(document.createElement("span"), { textContent: t("srs.start") }));
    go.onclick = () => flash(view, list.slice(0, 20), ctx, done);   // tối đa 20 từ mỗi phiên cho gọn
    box.appendChild(go);
  }
  return box;
}
