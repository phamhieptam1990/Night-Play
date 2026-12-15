/* Màn "Theo cấp CEFR" + phần dùng chung với IELTS: bộ lọc Tất cả/Chưa học/Đã học, danh sách "chỉ từ" bấm mở thẻ (compact-list.js),
   dấu đã học (learned.js), thanh trang to ở vùng ngón cái (cefr-pager.js). CSS: css/m-cefr.css. */
import { el } from "./vocab-dom.js";
import * as LP from "./level-pack.js";
import * as Speech from "../learn/speech.js";
import { compactList } from "./compact-list.js";
import { pagerBar } from "./cefr-pager.js";
import * as LR from "./learned.js";
import { allBtn, loadAll } from "./all-levels.js";
const PAGE = 50;
/* thẻ đầy đủ của một từ: dùng lại LP.row (li) nhưng là div để nằm cạnh dòng gọn */
export function cardOf(li) {
  const d = el("div", "vcf-row");
  d.append(...li.childNodes);
  return d;
}
/* thanh lọc 3 nút + nút ⋯ (mở bảng: đếm, kiểu mở thẻ, việc thêm). Trả {box, menu (chỗ chứa mục thêm), barHost, setCount(done,total)} */
export function filterBar(T, st, onChange) {
  const box = el("div", "cf-filter"),
    seg = el("div", "vt-seg cf-seg"),
    cnt = el("p", "cf-count"),
    more = el("button", "cf-more", "⋯"),
    panel = el("div", "cf-menu"),
    barHost = el("div", "cf-bar"),
    menu = el("div", "cf-extra");
  seg.setAttribute("role", "group");
  let doneBtn = null;
  [["all", T.fAll], ["todo", T.fTodo], ["done", T.fDone]].forEach(([k, n]) => {
    const b = el("button", "vt-segb" + (st.f === k ? " on" : ""), n);
    b.type = "button";
    b.dataset.f = k;
    b.setAttribute("aria-pressed", st.f === k);
    if (k === "done") doneBtn = b;
    b.onclick = () => {
      if (st.f === k) return;
      st.f = k;
      seg.querySelectorAll(".vt-segb").forEach((x) => {
        x.classList.toggle("on", x.dataset.f === k);
        x.setAttribute("aria-pressed", x.dataset.f === k);
      });
      onChange(k);
    };
    seg.appendChild(b);
  });
  more.type = "button";
  more.setAttribute("aria-haspopup", "true");
  more.setAttribute("aria-expanded", "false");
  more.setAttribute("aria-label", T.more);
  panel.hidden = true;
  const toggle = (on) => {
    panel.hidden = !on;
    more.setAttribute("aria-expanded", on);
  };
  more.onclick = (ev) => {
    ev.stopPropagation();
    toggle(panel.hidden);
  };
  document.addEventListener("click", (ev) => {
    if (!panel.hidden && !panel.contains(ev.target)) toggle(false);
  });
  panel.append(cnt, barHost, menu);
  box.append(seg, more, panel);
  return {
    box,
    menu,
    barHost,
    setCount: (d, n) => {
      cnt.textContent = d + "/" + n + " " + T.learned;
      doneBtn.textContent = T.fDone + " " + d;
    },
  };
}
export const passF = (f, done) => f === "all" || (f === "done" ? done : !done);
/* danh sách chỉ từ có dấu đã học. items: mảng; id(it); label(it) -> {w, sub}; card(it) -> Element; onMark() sau mỗi lần bấm */
export function learnedList(C, list, items, o, T) {
  const lang = o.lang || "en";
  if (o.barHost) o.barHost.replaceChildren();
  compactList(list, items, {
    barHost: o.barHost,
    t: C.t,
    renderCard: o.card,
    label: (e) => ({ ...o.label(e), lang }),
    speak: (e) => Speech.speak(e.w, lang),
    mark: {
      has: (e) => LR.has(o.id(e)),
      toggle: (e) => {
        const on = LR.toggle(o.id(e));
        if (o.onMark) o.onMark();
        return on;
      },
      label: (e, on) => (on ? T.unmark : T.mark) + " " + e.w,
    },
  });
}
export async function levelView(C, host, pack) {
  const { ui } = C,
    T = pack.tx(ui),
    st = pack.st;
  st.f = st.f || "all";
  host.replaceChildren(LP.hero(pack.icon, T.title, T.hint));
  const idx = await LP.get(pack.dir + "/index.json");
  const cards = el("div", "vcf-lvcards");
  const lvSmall = {};
  const lvText = (l) => LR.count("c:" + l + ":") + "/" + idx.levels[l].n + " " + T.learned;
  pack.levels.filter((l) => idx.levels[l]).forEach((l) => {
    const info = pack.info(ui, l),
      b = el("button", "vcf-lvcard" + (st.lvl === l ? " on" : "")),
      sm = el("small", "", lvText(l));
    lvSmall[l] = sm;
    b.type = "button";
    b.setAttribute("aria-pressed", st.lvl === l);
    b.append(el("b", "vcf-lv", l), el("span", "vcf-lvn", info[0]), el("span", "vcf-lvd", info[1]), sm);
    b.onclick = () => {
      st.lvl = l;
      st.page = 0;
      levelView(C, host, pack);
    };
    cards.appendChild(b);
  });
  const inp = el("input", "vcf-find");
  inp.type = "search";
  inp.placeholder = T.find;
  inp.setAttribute("aria-label", T.find);
  inp.value = st.q;
  const fb = filterBar(T, st, () => {
    st.page = 0;
    draw(true);
  });
  const list = el("div", "vcf-list cf-list"),
    pager = el("nav", "cf-pager");
  host.append(cards, inp, fb.box, list, pager);
  let all = (await Promise.all(idx.levels[st.lvl].shards.map((s) => LP.get(pack.dir + "/" + s.file)))).flat(),
    wide = false;
  const lvl = st.lvl,
    n = all.length,
    idOf = (e) => LR.cefrId(wide ? e.lvl : lvl, e);
  const stats = () => {
    const d = LR.count("c:" + lvl + ":");
    fb.setCount(d, n);
    lvSmall[lvl].textContent = lvText(lvl);
  };
  const draw = (toTop) => {
    const q = st.q.trim().toLowerCase();
    const f = all.filter((e) => (!q || pack.match(e, q)) && passF(st.f, LR.has(idOf(e)))),
      pages = Math.max(1, Math.ceil(f.length / PAGE));
    st.page = Math.min(st.page || 0, pages - 1);
    list.replaceChildren();
    const items = f.slice(st.page * PAGE, (st.page + 1) * PAGE);
    if (items.length) {
      learnedList(C, list, items, { barHost: fb.barHost, id: idOf, onMark: stats, label: (e) => ({ w: e.w, sub: e.vi }), card: (e) => cardOf(pack.row(e, ui, pack)) }, T);
    } else {
      list.appendChild(el("p", "ng-hint", T.empty));
      if (q && !wide) list.appendChild(allBtn(ui, async () => ((all = await loadAll(LP.get, pack)), (wide = true), draw())));
    }
    pagerBar(pager, st.page, pages, T, (n) => {
      st.page = n;
      draw(true);
    });
    stats();
    if (toTop) fb.box.scrollIntoView({ block: "start" });
  };
  inp.oninput = () => {
    st.q = inp.value;
    st.page = 0;
    draw();
  };
  draw();
}
