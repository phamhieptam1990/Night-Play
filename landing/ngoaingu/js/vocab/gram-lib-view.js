/* Chế độ "Tra ngữ pháp" độc lập (EN, A1–C2): lọc theo cấp, ô tìm tên/từ khoá, danh sách điểm, chuyển sang trang chi tiết + bài kiểm. */
import { el } from "./vocab-dom.js";
import { LEVELS, MODES, loadIndex, loadPoint, search, progress } from "./gram-lib-data.js";
import { detailView } from "./gram-lib-detail.js";
const st = { l: "all", q: "" };
function card(i, C, open) {
  const L = C.ui === "en" ? "en" : "vi",
    pr = progress()[i.id] || {},
    b = el("button", "gl-card");
  b.type = "button";
  const pips = el("span", "gl-pips");
  MODES.forEach((m) => {
    const s = pr[m],
      d = el("i", s ? (s.a === s.b ? "full" : "part") : "");
    pips.appendChild(d);
  });
  const n = MODES.filter((m) => pr[m]).length;
  pips.setAttribute("role", "img");
  pips.setAttribute("aria-label", C.t("gl.doneN", { a: n, b: 3 }));
  const top = el("span", "gl-top");
  top.append(el("span", "gl-lv gl-lv-" + i.l, i.l), pips);
  b.append(top, el("b", "gl-name", L === "vi" ? i.n[1] : i.n[0]), el("span", "gl-sub", L === "vi" ? i.n[0] : i.n[1]), el("span", "gl-fm", i.f.split(" · ")[0]));
  b.onclick = () => open(i);
  return b;
}
export async function gramLibView(C) {
  const { t, view } = C;
  view.replaceChildren(el("div", "ng-loader", t("loading")));
  let idx;
  try {
    idx = await loadIndex();
  } catch (e) {
    return view.replaceChildren(el("p", "vs-sub", t("gl.fail")));
  }
  const open = async (i) => {
    try {
      detailView(C, await loadPoint(i.id, i.l), () => gramLibView(C));
      view.scrollIntoView({ block: "start" });
    } catch (e) {
      view.prepend(el("p", "vs-sub", t("gl.fail")));
    }
  };
  const head = el("div", "gl-head"),
    find = el("input", "gl-find"),
    lvls = el("div", "vt-tabs gl-lvls"),
    grid = el("div", "gl-grid"),
    cnt = el("p", "gl-count");
  find.type = "search";
  find.placeholder = t("gl.find");
  find.setAttribute("aria-label", t("gl.find"));
  find.value = st.q;
  cnt.setAttribute("role", "status");
  const paint = () => {
    const rows = search(idx.items, st.q, st.l);
    grid.replaceChildren(...rows.map((i) => card(i, C, open)));
    cnt.textContent = rows.length ? t("gl.count", { n: rows.length }) : t("gl.empty");
    [...lvls.children].forEach((b) => {
      b.classList.toggle("on", b.dataset.l === st.l);
      b.setAttribute("aria-selected", b.dataset.l === st.l);
    });
  };
  ["all", ...LEVELS].forEach((l) => {
    const b = el("button", "vt-tab", l === "all" ? t("gl.all") : l + " · " + idx.levels[l]);
    b.type = "button";
    b.dataset.l = l;
    b.setAttribute("role", "tab");
    b.onclick = () => ((st.l = l), paint());
    lvls.appendChild(b);
  });
  lvls.setAttribute("role", "tablist");
  find.oninput = () => ((st.q = find.value), paint());
  head.append(el("h3", "", t("gl.title")), el("p", "vs-sub", t("gl.intro", { n: idx.items.length })), find, lvls, cnt);
  view.replaceChildren(head, grid);
  paint();
}
