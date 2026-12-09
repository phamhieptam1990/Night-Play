/* Dán hàng loạt từ bảng tính / nhập tệp CSV: xem trước + báo dòng lỗi + loại trùng, rồi mới nhập. */
import { parseCards, dedupe } from "./deck-csv.js";
import { importCards, haveSet, usage } from "./deck-store.js";
import { tx, el, kb } from "./deck-base.js";
export function importPanel({ deck, done }) {
  const p = el("section", "dk-imp"),
    ta = el("textarea", "dk-ta"),
    prev = el("div", "dk-prev"),
    st = { fresh: [] };
  ta.rows = 6;
  ta.placeholder = "apple\tquả táo\tI ate an apple.\tfruit";
  ta.setAttribute("aria-label", tx("pasteH"));
  ta.lang = deck.lang;
  const file = el("input");
  file.type = "file";
  file.accept = ".csv,.tsv,.txt,text/csv,text/plain";
  file.setAttribute("aria-label", tx("file"));
  const lab = el("label", "dk-file");
  lab.append(el("span", "", tx("file")), file);
  const go = el("button", "dk-btn go", tx("pasteBtn")),
    ok = el("button", "dk-btn go", ""),
    cancel = el("button", "dk-btn", tx("cancel"));
  go.type = ok.type = cancel.type = "button";
  ok.hidden = true;
  function render() {
    prev.replaceChildren();
    ok.hidden = true;
    const r = parseCards(ta.value);
    const d = dedupe(r.cards, haveSet(deck.lang));
    st.fresh = d.fresh;
    if (!ta.value.trim()) return;
    const sum = el("p", "dk-sum");
    sum.append(el("b", "", tx("fresh", { n: d.fresh.length })));
    [["errs", r.errors.length], ["dupFile", d.dupFile.length], ["dupHave", d.dupHave.length]].forEach(([k, n]) => {
      if (n) sum.append(el("span", k === "errs" ? "dk-bad" : "dk-dupl", " · " + tx(k, { n })));
    });
    prev.appendChild(sum);
    const t = el("table", "dk-tab"),
      body = el("tbody");
    d.fresh.slice(0, 8).forEach((c) => {
      const tr = el("tr");
      tr.append(el("td", "", c.front), el("td", "", c.back), el("td", "dk-x", c.ex || ""));
      body.appendChild(tr);
    });
    t.appendChild(body);
    if (d.fresh.length) prev.appendChild(t);
    if (d.fresh.length > 8) prev.appendChild(el("p", "dk-more", "… +" + (d.fresh.length - 8)));
    if (r.errors.length) {
      const ul = el("ul", "dk-errs");
      r.errors.slice(0, 20).forEach((e) => ul.appendChild(el("li", "", tx("line", { n: e.line }) + ": " + tx("r." + e.reason) + " — " + e.text)));
      prev.appendChild(ul);
    }
    const u = usage();
    if (u.warn) prev.appendChild(el("p", "dk-msg err", tx("near", { k: kb(u.bytes), m: kb(u.cap) })));
    ok.textContent = d.fresh.length ? tx("ok", { n: d.fresh.length }) : tx("okNone");
    ok.disabled = !d.fresh.length;
    ok.hidden = false;
  }
  go.onclick = render;
  ta.oninput = () => (ok.hidden = true);
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    if (f.size > 2e6) return void (prev.textContent = tx("bad"));
    ta.value = new TextDecoder("utf-8").decode(await f.arrayBuffer()).replace(/^﻿/, "");
    render();
  };
  ok.onclick = () => {
    const r = importCards(deck.id, deck.lang, st.fresh);
    done(r);
  };
  cancel.onclick = () => done(null);
  const row = el("div", "dk-row");
  row.append(go, ok, cancel);
  p.append(el("h4", "", tx("pasteH")), el("p", "dk-hint", tx("pasteHint")), ta, lab, row, prev);
  return p;
}
