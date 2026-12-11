/* Màn Sổ từ của tôi. C = ngữ cảnh dùng chung từ vocab-ui.js. */
import * as NB from "./notebook.js";
import { fillList, listToggle } from "./compact-list.js";
import { flash } from "./flash.js";
import { dueBox } from "./due-btn.js";
import { icon } from "../icons.js";
import { el } from "./vocab-dom.js";
import { deckHome } from "./deck-ui.js";
import { tx } from "./deck-base.js";
import { listDecks } from "./deck-store.js";
export function noteView(C) {
  const { S, t, ui, view } = C;
  view.replaceChildren();
  const all = NB.list().filter((e) => S.filter === "all" || e.lang === S.filter),
    head = el("div", "vs-head");
  head.appendChild(el("h3", "", t("v.noteTitle")));
  if (all.length) {
    const st = el("button", "ng-btn go");
    st.append(icon("cards", 24), el("span", "", t("v.studyNote")));
    st.type = "button";
    st.onclick = () =>
      flash(view, all, C.ctx, () => {
        C.refresh();
      });
    head.appendChild(st);
  }
  const dk = el("button", "ng-btn", tx("openDecks") + " (" + listDecks().length + ")");
  dk.type = "button";
  dk.onclick = () => deckHome(C, () => noteView(C));
  head.appendChild(dk);
  view.appendChild(head);
  if (all.length) view.appendChild(dueBox(view, S.filter, { t, ui }, C.refresh));
  if (!all.length) {
    view.appendChild(el("p", "vs-none", t("v.noteEmpty")));
    return;
  }
  if (all.length > 1) view.appendChild(listToggle(S, t, () => noteView(C)));
  const g = el("div", "vs-grid"),
    ctx = {
      t,
      ui,
      onChange: () => {
        C.upTabs();
        noteView(C);
      },
    };
  fillList(g, S.tview, all, ctx);
  view.appendChild(g);
}
