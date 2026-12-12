/* Bộ chọn tuỳ biến thay <select> (đề bài IELTS): nút viên thuốc "tên đề ▾" mở tấm chọn đáy (điện thoại) / bảng neo dưới nút (máy tính). Cùng kiểu .m-lang-sheet.
   pickerBtn({ id, label, ownLabel?, hideLabel?, cls?, onPick }) → { root, set(items[{v,t}], value), value() }. role=dialog > listbox > option; Esc, ↑↓, Home/End, Tab giữ trong tấm. CSS: css/tools-pick.css */
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const mq = matchMedia("(max-width: 600px)");
let open = null;
function close(back) {
  if (!open) return;
  const o = open; open = null;
  o.root.remove(); document.removeEventListener("keydown", o.key, true); window.removeEventListener("resize", o.rs); o.btn.setAttribute("aria-expanded", "false");
  if (back) o.btn.focus();
}
export function pickerBtn(o) {
  const root = el("div", "tw-pick" + (o.cls ? " " + o.cls : "")), lab = el("span", "tw-pick-l" + (o.hideLabel ? " tw-pick-sr" : ""), o.label), btn = el("button", "tw-pick-b"), tx = el("span", "tw-pick-t"), car = el("i", "tw-pick-c", "▾");
  let items = [], val = "";
  lab.id = o.id + "L"; btn.type = "button"; btn.id = o.id; car.setAttribute("aria-hidden", "true");
  btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-labelledby", lab.id + " " + o.id + "T"); tx.id = o.id + "T";
  btn.append(tx, car); root.append(lab, btn);
  const paint = () => { const it = items.find((x) => x.v === val); tx.textContent = it ? it.t : val === "own" && o.ownLabel ? "✎ " + o.ownLabel : ""; };
  function show() {
    close(false);
    const sheet = el("div", "tw-pick-sheet"), box = el("div", "tw-pick-box"), h = el("p", "tw-pick-h", o.label), list = el("div", "tw-pick-list");
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); h.id = o.id + "H"; box.setAttribute("aria-labelledby", h.id);
    list.setAttribute("role", "listbox"); list.setAttribute("aria-labelledby", h.id);
    const all = o.ownLabel ? items.concat([{ v: "own", t: "✎ " + o.ownLabel, own: true }]) : items;
    all.forEach((it) => {
      const on = it.v === val, r = el("button", "tw-pick-it" + (on ? " on" : "") + (it.own ? " own" : ""));
      r.type = "button"; r.setAttribute("role", "option"); r.setAttribute("aria-selected", on ? "true" : "false"); r.tabIndex = -1;
      r.append(el("span", "", it.t), Object.assign(el("em", "", on ? "✓" : ""), { ariaHidden: "true" }));
      r.onclick = () => { close(true); if (it.v !== val) { val = it.v; paint(); o.onPick(val); } };
      list.append(r);
    });
    box.append(h, list); sheet.append(box);
    sheet.addEventListener("click", (e) => { if (e.target === sheet) close(true); });
    const rows = () => [...list.querySelectorAll(".tw-pick-it")];
    const key = (e) => {
      const rs = rows(), i = rs.indexOf(document.activeElement);
      if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); close(true); return; }
      if (e.key === "Tab") { e.preventDefault(); rs[(Math.max(i, 0) + (e.shiftKey ? -1 : 1) + rs.length) % rs.length].focus(); return; }
      const nx = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? rs.length - 1 : null;
      if (nx !== null) { e.preventDefault(); rs[(nx + rs.length) % rs.length].focus(); }
    };
    const place = () => {
      if (mq.matches) { box.style.cssText = ""; return; }
      const r = btn.getBoundingClientRect(), below = innerHeight - r.bottom - 12, above = r.top - 12, up = below < 240 && above > below;
      box.style.cssText = "left:" + Math.max(8, Math.min(r.left, innerWidth - r.width - 8)) + "px;width:" + r.width + "px;max-height:" + Math.min(420, up ? above : below) + "px;" +
        (up ? "bottom:" + (innerHeight - r.top + 6) + "px" : "top:" + (r.bottom + 6) + "px");
    };
    document.body.append(sheet); place(); btn.setAttribute("aria-expanded", "true");
    open = { root: sheet, key, btn, rs: () => { place(); } };
    document.addEventListener("keydown", key, true); window.addEventListener("resize", open.rs);
    const on = list.querySelector(".tw-pick-it.on") || rows()[0]; on.focus(); on.scrollIntoView({ block: "nearest" });
  }
  btn.onclick = show;
  return { root, btn, value: () => val, set(list, v) { items = list; val = v; paint(); } };
}
