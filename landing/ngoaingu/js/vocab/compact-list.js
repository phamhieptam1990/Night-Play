/* Danh sách "Chỉ từ": mỗi mục là một dòng gọn (từ · nghĩa ngắn · 🔊 · ⌄), bấm mới mở thẻ đầy đủ ngay dưới dòng (thẻ dựng lười).
   Hai kiểu mở: "one" (mở thẻ này thì thẻ cũ tự đóng) | "all" (mở nhiều thẻ, có công tắc Mở tất cả / Thu gọn). Kiểu mở lưu ng-texp.
   compactList(container, items, { renderCard(item) -> Element, label(item) -> {w, sub, lang}, speak(item), t }) — gắn dòng + thẻ vào container.
   Dòng và thẻ là anh em trong container (thẻ .vc vẫn là con trực tiếp của .vs-grid nên ăn CSS bố cục Danh sách sẵn có). */
import { card } from "./card.js";
import { bindSpeak } from "../ui/speak-btn.js";
import { viewToggle } from "./vocab-slider.js";
import { icon } from "../icons.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
let uid = 0;
export const getExp = () => {
  try {
    return localStorage.getItem("ng-texp") === "all" ? "all" : "one";
  } catch (e) {
    return "one";
  }
};
const setExp = (v) => {
  try {
    localStorage.setItem("ng-texp", v);
  } catch (e) {}
};
function bar(t, mode, onMode, onAll) {
  const box = el("div", "cl-bar"),
    seg = el("div", "vt-seg cl-seg");
  seg.setAttribute("role", "group");
  [
    ["one", t("v.expOne")],
    ["all", t("v.expAll")],
  ].forEach(([k, n]) => {
    const b = el("button", "vt-segb" + (mode === k ? " on" : ""), n);
    b.type = "button";
    b.setAttribute("aria-pressed", mode === k);
    b.onclick = () => onMode(k);
    seg.appendChild(b);
  });
  box.appendChild(seg);
  const sw = el("button", "cl-all");
  sw.type = "button";
  sw.setAttribute("role", "switch");
  sw.setAttribute("aria-checked", "false");
  const knob = el("span", "pn-sw"),
    lab = el("span", "cl-all-t", t("v.openAll"));
  sw.append(knob, lab);
  sw.hidden = mode !== "all";
  sw.onclick = () => onAll(sw.getAttribute("aria-checked") !== "true");
  box.appendChild(sw);
  return { box, sw, knob, lab };
}
/* dấu "đã học" ở đầu dòng (tuỳ chọn): mark = { has(item), toggle(item) -> bool, label(item) } */
function markBtn(row, it, mark) {
  const b = el("button", "cl-chk");
  b.type = "button";
  b.setAttribute("role", "checkbox");
  const sync = () => {
    const on = !!mark.has(it);
    b.setAttribute("aria-checked", on);
    b.setAttribute("aria-label", mark.label(it, on));
    row.classList.toggle("done", on);
  };
  b.onclick = () => {
    mark.toggle(it);
    sync();
  };
  sync();
  return b;
}
export function compactList(container, items, o) {
  const { t, renderCard, label, speak, mark } = o;
  let mode = getExp();
  const rows = [], opened = new Set();
  const cards = [];
  const mkRow = (it, i) => {
    const lb = label(it),
      id = "cl" + ++uid,
      row = el("div", "cl-row"),
      main = el("button", "cl-main");
    main.type = "button";
    main.id = id + "-b";
    main.setAttribute("aria-expanded", "false");
    main.setAttribute("aria-controls", id);
    const w = el("b", "cl-w", lb.w);
    w.lang = lb.lang || "";
    const txt = el("span", "cl-txt");
    txt.append(w, el("span", "cl-sub", lb.sub || ""));
    main.append(txt, el("i", "cl-chev"));
    if (mark) row.appendChild(markBtn(row, it, mark));
    row.appendChild(main);
    if (speak) {
      const h = el("button", "cl-hear");
      h.type = "button";
      h.setAttribute("aria-label", t("v.hear"));
      h.appendChild(icon("speaker", 22));
      bindSpeak(h, () => speak(it).w, () => speak(it).lang);   // speak(it) → { w, lang }
      row.appendChild(h);
    }
    main.onclick = () => toggle(i);
    rows.push({ row, main, id });
    return row;
  };
  function setOpen(i, on, scroll) {
    const r = rows[i];
    if (on === opened.has(i)) return;
    if (on) {
      if (!cards[i]) {
        cards[i] = renderCard(items[i]);
        cards[i].id = r.id;
        cards[i].classList.add("cl-card");
        r.row.after(cards[i]);
      }
      cards[i].hidden = false;
      opened.add(i);
    } else {
      if (cards[i]) cards[i].hidden = true;
      opened.delete(i);
    }
    r.row.classList.toggle("open", on);
    r.main.setAttribute("aria-expanded", on);
    if (on && scroll) r.row.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function toggle(i) {
    const on = !opened.has(i);
    if (on && mode === "one") [...opened].forEach((j) => setOpen(j, false));
    setOpen(i, on, on && mode === "one");
    syncAll();
  }
  const ctl = bar(
    t,
    mode,
    (k) => {
      if (k === mode) return;
      mode = k;
      setExp(k);
      [...ctl.box.querySelectorAll(".vt-segb")].forEach((b, n) => {
        b.classList.toggle("on", ["one", "all"][n] === k);
        b.setAttribute("aria-pressed", ["one", "all"][n] === k);
      });
      ctl.sw.hidden = k !== "all";
      if (k === "one") [...opened].slice(1).forEach((j) => setOpen(j, false));
      syncAll();
    },
    (on) => {
      items.forEach((_, i) => setOpen(i, on, false));
      syncAll();
    },
  );
  function syncAll() {
    const all = items.length > 0 && opened.size === items.length;
    ctl.sw.setAttribute("aria-checked", all);
    ctl.knob.classList.toggle("on", all);
    ctl.lab.textContent = all ? t("v.closeAll") : t("v.openAll");
  }
  container.classList.add("cl-list");
  (o.barHost || container).appendChild(ctl.box);
  items.forEach((it, i) => container.appendChild(mkRow(it, i)));
}
/* dùng chung cho mọi trang: view "compact" → danh sách chỉ từ, còn lại → lưới thẻ đầy đủ. opts = tuỳ chọn truyền cho card() */
export function fillList(g, view, items, ctx, opts) {
  if (view !== "compact" || items.length < 2) {
    items.forEach((e) => g.appendChild(card(e, ctx, opts)));
    return;
  }
  const { t, ui } = ctx;
  compactList(g, items, {
    t,
    renderCard: (e) => card(e, ctx, opts),
    speak: (e) => ({ w: e.w, lang: e.lang }),
    label: (e) => ({ w: e.w, lang: e.lang, sub: (ui === "vi" && e.vi ? e.vi : String(e.gloss || e.vi || "").split("; ")[0]) }),
  });
}
/* thanh chọn kiểu xem cho trang không có Slide (Sổ từ, kết quả tra): Danh sách | Chỉ từ; lưu ng-tview chung */
export function listToggle(S, t, redraw) {
  const b = el("div", "cl-vbar");
  b.appendChild(
    viewToggle(
      S.tview === "compact" ? "compact" : "grid",
      t,
      (k) => {
        S.tview = k;
        try {
          localStorage.setItem("ng-tview", k);
        } catch (e) {}
        redraw();
      },
      ["grid", "compact"],
    ),
  );
  return b;
}
