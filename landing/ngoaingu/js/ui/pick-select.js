/* Bộ chọn thay <select> gốc ở mọi màn (hộp chọn gốc của trình duyệt rỗng/lệch tông trên điện thoại): dùng lại pickerBtn của trang Công cụ.
   pickSelect({ id, label, items[{v,t}], value, onChange(v), hideLabel, cls }) → { root, btn, value(), set(v), setDisabled(b) }. v luôn là chuỗi. CSS: tools-pick.css + pick-select.css */
import { pickerBtn } from "../tools/t-pick.js";
for (const f of ["tools-pick.css", "pick-select.css"]) {
  if (!document.querySelector('link[href$="/' + f + '"]')) {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = "/ngoaingu/css/" + f; document.head.appendChild(l);
  }
}
export function pickSelect(o) {
  const norm = (a) => a.map((x) => ({ v: String(x.v), t: x.t })); let items = norm(o.items);
  const p = pickerBtn({ id: o.id, label: o.label, hideLabel: o.hideLabel !== false, cls: o.cls, onPick: (v) => o.onChange && o.onChange(v) });
  p.set(items, String(o.value != null ? o.value : items[0].v));
  return { root: p.root, btn: p.btn, value: p.value, set: (v) => p.set(items, String(v)), setItems: (a, v) => { items = norm(a); p.set(items, String(v)); }, setDisabled: (b) => { p.btn.disabled = !!b; } };
}
