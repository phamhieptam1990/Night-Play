/* Biểu mẫu thêm/sửa một thẻ trong bộ (mặt trước, mặt sau, ví dụ, ghi chú). */
import { addCard, updateCard } from "./deck-store.js";
import { tx, el } from "./deck-base.js";
function field(label, name, val, multi, lang) {
  const w = el("label", "dk-f"),
    i = el(multi ? "textarea" : "input");
  w.appendChild(el("span", "", label));
  i.name = name;
  i.value = val || "";
  if (multi) i.rows = 2;
  else i.type = "text";
  i.maxLength = name === "front" ? 120 : 300;
  if (lang && name !== "note") i.lang = lang;
  w.appendChild(i);
  return w;
}
/* edit = bản ghi sổ từ khi sửa; deck = bộ khi thêm mới. done() gọi sau khi lưu xong/huỷ */
export function cardForm({ deck, edit, done }) {
  const f = el("form", "dk-form"),
    lang = edit ? edit.lang : deck.lang,
    msg = el("p", "dk-msg");
  msg.setAttribute("role", "status");
  const v = edit ? { front: edit.w, back: edit.vi || edit.gloss, ex: edit.ex, note: edit.note } : {};
  f.append(field(tx("front"), "front", v.front, false, lang), field(tx("back2"), "back", v.back, false), field(tx("ex"), "ex", v.ex, true, lang), field(tx("note"), "note", v.note, true), msg);
  const row = el("div", "dk-row"),
    ok = el("button", "dk-btn go", tx("save")),
    no = el("button", "dk-btn", tx("cancel"));
  ok.type = "submit";
  no.type = "button";
  no.onclick = () => done(false);
  row.append(ok, no);
  f.appendChild(row);
  f.onsubmit = (ev) => {
    ev.preventDefault();
    const o = Object.fromEntries(new FormData(f).entries()),
      r = edit ? updateCard(edit.id, o) : addCard({ ...o, lang, deck: deck.id, source: "custom" });
    if (r.ok) return done(true, !edit && r.warn);
    msg.textContent = tx(r.dup ? "dup" : r.full ? "full" : "bad");
    msg.classList.add("err");
  };
  setTimeout(() => f.querySelector("input")?.focus(), 30);
  return f;
}
