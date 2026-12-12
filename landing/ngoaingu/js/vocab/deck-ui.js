/* Màn "Bộ thẻ của tôi": danh sách bộ, tạo/đổi tên/xoá, chi tiết bộ (thẻ, thêm/sửa/xoá), ôn bộ, xuất CSV, mở bảng dán/nhập. C = ngữ cảnh vocab-ui.js. */
import * as S from "./deck-store.js";
import { toCsv } from "./deck-csv.js";
import { cardForm } from "./deck-form.js";
import { importPanel } from "./deck-import.js";
import { flash } from "./flash.js";
import { dueOf } from "./deck-util.js";
import { tx, el, ensureCss, kb } from "./deck-base.js";
import { pickSelect } from "../ui/pick-select.js";
const NAMES = { en: "English", ja: "日本語", ko: "한국어" };
const btn = (txt, cls, fn) => {
  const b = el("button", "dk-btn" + (cls ? " " + cls : ""), txt);
  b.type = "button";
  b.onclick = fn;
  return b;
};
function usageLine() {
  const u = S.usage(),
    p = el("p", "dk-use" + (u.warn ? " warn" : ""), u.warn ? tx("near", { k: kb(u.bytes), m: kb(u.cap) }) : tx("usage", { k: kb(u.bytes), m: kb(u.cap) }));
  return p;
}
export function deckHome(C, back) {
  ensureCss();
  const v = C.view;
  v.replaceChildren();
  const top = el("div", "dk-top");
  top.append(btn(tx("back"), "link dk-back", back), el("h3", "", tx("decks")));
  v.appendChild(top);
  const form = el("form", "dk-new"),
    name = el("input"),
    sel = pickSelect({ id: "dkLang", label: tx("lang"), items: S.LANGS.map((l) => ({ v: l, t: NAMES[l] })), value: S.LANGS[0] });
  name.type = "text";
  name.maxLength = 60;
  name.placeholder = tx("deckName");
  name.setAttribute("aria-label", tx("deckName"));
  const go = el("button", "dk-btn go", tx("create"));
  go.type = "submit";
  form.append(name, sel.root, go);
  form.onsubmit = (ev) => {
    ev.preventDefault();
    const d = S.createDeck(name.value, sel.value());
    if (d) deckView(C, d.id, () => deckHome(C, back));
  };
  v.appendChild(form);
  const ds = S.listDecks();
  if (!ds.length) v.appendChild(el("p", "vs-none", tx("noDecks")));
  const g = el("div", "dk-list");
  ds.forEach((d) => {
    const cs = S.deckCards(d.id),
      nd = dueOf(cs),
      b = el("button", "dk-deck");
    b.type = "button";
    b.append(el("b", "", d.name), el("small", "", NAMES[d.lang] + " · " + tx("cards", { n: cs.length }) + (nd ? " · " + tx("due", { n: nd }) : "")));
    b.onclick = () => deckView(C, d.id, () => deckHome(C, back));
    g.appendChild(b);
  });
  v.append(g, usageLine());
}
export function deckView(C, id, back) {
  const v = C.view,
    d = S.getDeck(id);
  if (!d) return back();
  v.replaceChildren();
  const again = () => deckView(C, id, back),
    cs = S.deckCards(id),
    top = el("div", "dk-top");
  top.append(btn(tx("back"), "link", () => (C.upTabs(), back())), el("h3", "", d.name));
  v.appendChild(top);
  v.appendChild(el("p", "dk-sub", NAMES[d.lang] + " · " + tx("cards", { n: cs.length })));
  const acts = el("div", "dk-row");
  const slot = el("div", "dk-slot");
  if (cs.length) acts.appendChild(btn(tx("study"), "go", () => flash(v, cs.slice().sort(() => Math.random() - 0.5).slice(0, 20), C.ctx, () => (C.upTabs(), again()))));
  acts.append(
    btn(tx("addCard"), "", () => slot.replaceChildren(cardForm({ deck: d, done: (ok, warn) => (ok ? again() : slot.replaceChildren()) }))),
    btn(tx("import"), "", () => slot.replaceChildren(importPanel({ deck: d, done: (r) => (r ? (C.upTabs(), again(), v.prepend(result(r))) : slot.replaceChildren()) }))),
  );
  if (cs.length) acts.appendChild(btn(tx("export"), "", () => download(d)));
  acts.append(
    btn(tx("rename"), "", () => {
      const n = prompt(tx("deckName"), d.name);
      if (n && S.renameDeck(id, n)) again();
    }),
    btn(tx("del"), "danger", () => {
      if (confirm(tx("delAsk", { n: d.name, c: cs.length }))) (S.deleteDeck(id), C.upTabs(), back());
    }),
  );
  v.append(acts, slot);
  if (!cs.length) v.appendChild(el("p", "vs-none", tx("empty")));
  const ul = el("ul", "dk-cards");
  cs.forEach((e) => {
    const li = el("li", "dk-card"),
      t = el("div", "dk-ct"),
      w = el("b", "", e.w);
    w.lang = e.lang;
    t.append(w, el("span", "", e.vi || e.gloss || ""));
    if (e.ex) t.appendChild(el("small", "", e.ex));
    if (e.note) t.appendChild(el("small", "dk-n", e.note));
    const r = el("div", "dk-ca");
    r.append(
      btn(tx("edit"), "sm", () => li.replaceWith(cardForm({ edit: e, done: again }))),
      btn(tx("remove"), "sm danger", () => (S.removeCard(e.id), C.upTabs(), again())),
    );
    li.append(t, r);
    ul.appendChild(li);
  });
  v.append(ul, usageLine());
}
function result(r) {
  const p = el("p", "dk-res", tx("done", { a: r.added }) + (r.truncated ? " " + tx("trunc", { n: r.truncated }) : ""));
  p.setAttribute("role", "status");
  return p;
}
function download(d) {
  const csv = toCsv(S.exportRows(d.id)),
    a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = (d.name.replace(/[^\p{L}\p{N}_-]+/gu, "-").slice(0, 40) || "deck") + ".csv";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 500);
}
