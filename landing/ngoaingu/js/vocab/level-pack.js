/* Khung "từ vựng theo cấp" dùng chung: CEFR (en), JLPT (ja), TOPIK (ko). Mỗi bộ là một cấu hình `pack`:
   { id, dir, levels, icon, lang, st, tx(ui) -> {title,hint,words,find,more,empty,listen}, info(ui,l) -> [tên, mô tả], row(e,ui,pack) -> <li>, match(e,q) }
   Dữ liệu: data/vocab/<dir>/index.json (+ shard); xem docs/PLAN-NGOAINGU-JLPT-TOPIK-CHOT.md. */
import { el } from "./vocab-dom.js";
import { icon } from "../icons.js";
import * as Speech from "../learn/speech.js";
import { drawPager } from "../pager.js";
import { hlWord, hlViet } from "./hl.js";
import { allBtn, loadAll } from "./all-levels.js";
const D = "/ngoaingu/data/vocab/";
const cache = {};
export const get = (p) => cache[p] || (cache[p] = fetch(D + p).then((r) => (r.ok ? r.json() : Promise.reject(r.status))));
export function css() {
  if (document.getElementById("vcefr-css")) return;
  const l = el("link");
  l.id = "vcefr-css";
  l.rel = "stylesheet";
  l.href = "/ngoaingu/css/vocab-cefr.css";
  document.head.appendChild(l);
}
export const hero = (ic, title, text) => {
  const h = el("div", "vcf-hero"),
    t = el("div", "vcf-hero-t");
  t.append(el("b", "", title), el("span", "", text));
  h.append(icon(ic, 56), t);
  return h;
};
/* nút nghe: chỉ phát khi bấm (không tự phát) */
export function listen(w, lang, label) {
  const b = el("button", "vcf-say");
  b.type = "button";
  b.appendChild(icon("speaker", 22));
  b.setAttribute("aria-label", label + " " + w);
  b.onclick = () => Speech.speak(w, lang);
  return b;
}
/* dòng từ chuẩn: từ + phiên âm + loại từ + nút nghe, nghĩa, ví dụ, dịch ví dụ */
export function row(w, ex, exVi, meta, vi, pack, ui, say) {
  const li = el("li", "vcf-row"),
    h = el("div", "vcf-h");
  h.append(el("b", "vcf-w", w), el("span", "vcf-ipa", meta[0]), el("span", "vcf-pos", meta[1]), listen(say || w, pack.lang, pack.tx(ui).listen));
  const exEl = el("div", "vcf-ex", ex),
    exViEl = el("div", "vcf-exvi", exVi);
  hlWord(exEl, w, pack.lang); /* tô từ đang học trong câu ví dụ */
  hlViet(exViEl, vi);
  li.append(h, el("div", "vcf-vi", vi), exEl, exViEl);
  return li;
}
const PAGE = 50;
export async function levelView(C, host, pack) {
  const { ui } = C,
    T = pack.tx(ui),
    st = pack.st;
  host.replaceChildren(hero(pack.icon, T.title, T.hint));
  const idx = await get(pack.dir + "/index.json");
  const chips = el("div", "vcf-lvcards");
  pack.levels.filter((l) => idx.levels[l]).forEach((l) => {
    const info = pack.info(ui, l),
      b = el("button", "vcf-lvcard" + (st.lvl === l ? " on" : ""));
    b.type = "button";
    b.setAttribute("aria-pressed", st.lvl === l);
    b.dataset.l = l;
    b.append(el("b", "vcf-lv", l), el("span", "vcf-lvn", info[0]), el("span", "vcf-lvd", info[1]), el("small", "", idx.levels[l].n + " " + T.words));
    b.onclick = () => {
      st.lvl = l;
      st.page = 0;
      levelView(C, host, pack);
    };
    chips.appendChild(b);
  });
  const inp = el("input", "vcf-find");
  inp.type = "search";
  inp.placeholder = T.find;
  inp.setAttribute("aria-label", T.find);
  inp.value = st.q;
  const list = el("ul", "vcf-list"),
    pager = el("nav", "vcf-pager");
  const ex = pack.extra ? pack.extra(C, host, pack, () => draw()) : null;
  host.append(...[chips, ex, inp, pager, list].filter(Boolean));
  let all = (await Promise.all(idx.levels[st.lvl].shards.map((s) => get(pack.dir + "/" + s.file)))).flat(),
    wide = false;
  const draw = (keepTop) => {
    const q = st.q.trim().toLowerCase(),
      f = q ? all.filter((e) => pack.match(e, q)) : all,
      pages = Math.max(1, Math.ceil(f.length / PAGE));
    st.page = Math.min(st.page || 0, pages - 1);
    list.replaceChildren(...f.slice(st.page * PAGE, (st.page + 1) * PAGE).map((e) => pack.row(e, ui, pack)));
    if (!f.length) {
      list.appendChild(el("li", "ng-hint", T.empty));
      if (q && !wide) list.appendChild(allBtn(ui, async () => ((all = await loadAll(get, pack)), (wide = true), draw())));
    }
    drawPager(pager, st.page, pages, ui, (n) => {
      st.page = n;
      draw();
      pager.scrollIntoView({ block: "nearest" });
    });
  };
  inp.oninput = () => {
    st.q = inp.value;
    st.page = 0;
    draw();
  };
  draw();
}
