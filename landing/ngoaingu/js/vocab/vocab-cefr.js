/* Từ vựng theo cấp CEFR (EN, 5.000 từ) + 25 chủ đề IELTS. Màn con của vocab-ui.js: C.S.tab = "cefr" | "ielts".
   Dữ liệu: data/vocab/en-cefr/ (tải theo cấp) và data/vocab/ielts-topics/. Bản nháp chờ người rà (review:"draft"). */
import { el } from "./vocab-dom.js";
import * as LP from "./level-pack.js";
import { viHas } from "./all-levels.js";
import { icon } from "../icons.js";
import * as LR from "./learned.js";
import { levelView, filterBar, learnedList, cardOf, passF } from "./cefr-list.js";
import { TOPIC_ICON, TOPIC_DESC, LEVEL_INFO } from "./vocab-icons.js";
const TXT = {
  vi: {
    cefr: "Theo cấp CEFR", ielts: "Chủ đề IELTS", hint: "Chọn cấp để xem từ tiếng Anh theo khung CEFR (A1 dễ nhất, C2 khó nhất).",
    ihint: "25 chủ đề IELTS: từ và cụm band 6–8, câu mẫu, ý tưởng và câu mở đoạn cho Speaking/Writing.", words: "từ", items: "mục", find: "Lọc trong cấp này…",
    back: "← Chủ đề IELTS", all: "Tất cả", band: "Band", ideas: "Ý tưởng mẫu", openers: "Câu mở đoạn", speaking: "Nói", writing: "Viết",
    empty: "Không có từ nào khớp.", fail: "Không tải được dữ liệu.", listen: "Nghe",
    more: "Thêm tuỳ chọn", fAll: "Tất cả", fTodo: "Chưa học", fDone: "Đã học", learned: "đã học", mark: "Đánh dấu đã học", unmark: "Bỏ đánh dấu đã học",
    markAll: "Đánh dấu cả chủ đề", unmarkAll: "Bỏ đánh dấu cả chủ đề", page: "Trang", prev: "Trang trước", next: "Trang sau",
  },
  en: {
    cefr: "By CEFR level", ielts: "IELTS topics", hint: "Pick a level to browse English words by CEFR (A1 easiest, C2 hardest).",
    ihint: "25 IELTS topics: band 6–8 words and collocations, sample sentences, ideas and paragraph openers for Speaking/Writing.", words: "words", items: "items", find: "Filter this level…",
    back: "← IELTS topics", all: "All", band: "Band", ideas: "Sample ideas", openers: "Paragraph openers", speaking: "Speaking", writing: "Writing",
    empty: "No matching words.", fail: "Could not load data.", listen: "Listen",
    more: "More options", fAll: "All", fTodo: "To learn", fDone: "Learned", learned: "learned", mark: "Mark as learned", unmark: "Unmark learned",
    markAll: "Mark whole topic", unmarkAll: "Unmark whole topic", page: "Page", prev: "Previous page", next: "Next page",
  },
};
export const tx = (ui) => TXT[ui === "vi" ? "vi" : "en"];
const get = LP.get;
const css = LP.css;
const hero = LP.hero;
const st = { lvl: "A1", page: 0, q: "", topic: null, band: 0 };
/* bộ CEFR (en): cấu hình cho khung level-pack.js */
const CEFR = {
  id: "cefr", dir: "en-cefr", levels: ["A1", "A2", "B1", "B2", "C1", "C2"], icon: "lv-cefr", lang: "en", st,
  tx: (ui) => ({ ...tx(ui), title: tx(ui).cefr }),
  info: (ui, l) => LEVEL_INFO[ui === "vi" ? "vi" : "en"][l],
  match: (e, q) => e.w.indexOf(q) === 0 || viHas(e.vi, q),
  row: (e, ui, pack) => LP.row(e.w, e.ex, e.exVi, [e.ipa ? "/" + e.ipa + "/" : "", e.pos], e.vi, pack, ui),
};
const row = (w, ex, exVi, meta, vi, ui) => LP.row(w, ex, exVi, meta, vi, CEFR, ui);
async function topicListView(C, host) {
  const T = tx(C.ui),
    idx = await get("ielts-topics/index.json");
  host.replaceChildren(hero("lv-ielts", T.ielts, T.ihint));
  const g = el("div", "vcf-topics");
  idx.topics.forEach((tp) => {
    const b = el("button", "vcf-topic");
    b.type = "button";
    const L = C.ui === "vi" ? "vi" : "en",
      tt = el("span", "vcf-tt");
    tt.append(el("b", "", tp.title[L]), el("span", "vcf-td", TOPIC_DESC[L][tp.slug] || ""), el("small", "", tp.nWords + " " + T.items + " · " + LR.count("i:" + tp.slug + ":") + "/" + tp.nWords + " " + T.learned));
    b.append(icon(TOPIC_ICON[tp.slug] || "bulb", 44), tt);
    if (LR.count("i:" + tp.slug + ":") >= tp.nWords) b.classList.add("done");
    b.onclick = () => {
      st.topic = tp.slug;
      st.band = 0;
      ieltsView(C, host);
    };
    g.appendChild(b);
  });
  host.append(g);
}
async function topicDetail(C, host) {
  const T = tx(C.ui),
    d = await get("ielts-topics/" + st.topic + ".json"),
    back = el("button", "ng-link cf-back", T.back);
  back.type = "button";
  back.onclick = () => {
    st.topic = null;
    ieltsView(C, host);
  };
  const ttl = el("h3", "vs-ttl", d.title[C.ui === "vi" ? "vi" : "en"]);
  ttl.appendChild(el("small", "cf-ttl-n"));
  host.replaceChildren(back, ttl);
  const chips = el("div", "vs-filters");
  [0, 6, 7, 8].forEach((b) => {
    const c = el("button", "vs-chip" + (st.band === b ? " on" : ""), b ? T.band + " " + b : T.all);
    c.type = "button";
    c.setAttribute("aria-pressed", st.band === b);
    c.onclick = () => {
      st.band = b;
      topicDetail(C, host);
    };
    chips.appendChild(c);
  });
  st.f = st.f || "all";
  const words = d.words.filter((w) => !st.band || w.band === st.band),
    idOf = (w) => LR.ieltsId(st.topic, w),
    fb = filterBar(T, st, () => draw()),
    all = el("button", "cf-all"),
    list = el("div", "vcf-list cf-list"),
    nDone = () => words.filter((w) => LR.has(idOf(w))).length;
  all.type = "button";
  const stats = () => {
    fb.setCount(nDone(), words.length);
    ttl.querySelector("small").textContent = nDone() + "/" + words.length + " " + T.learned;
    all.textContent = nDone() >= words.length ? T.unmarkAll : T.markAll;
  };
  all.onclick = () => {
    LR.setMany(words.map(idOf), nDone() < words.length);
    draw();
  };
  const draw = () => {
    list.replaceChildren();
    const f = words.filter((w) => passF(st.f, LR.has(idOf(w))));
    if (f.length) {
      learnedList(C, list, f, { barHost: fb.barHost, id: idOf, onMark: stats, label: (w) => ({ w: w.w, sub: w.vi }),
        card: (w) => cardOf(row(w.w, w.ex, w.exVi, ["", w.pos + " · B" + w.band], w.vi, C.ui)) }, T);
    } else list.appendChild(el("p", "ng-hint", T.empty));
    stats();
  };
  draw();
  const sec = (h, items) => {
    const s = el("section", "vcf-sec");
    s.append(el("h4", "vcf-sh", h));
    const u = el("ul", "vcf-list");
    items.forEach((i) => {
      const li = el("li", "vcf-row");
      li.append(el("div", "vcf-ex", i.en), el("div", "vcf-exvi", i.vi));
      if (i.use) li.prepend(el("span", "vcf-pos", T[i.use]));
      u.appendChild(li);
    });
    s.appendChild(u);
    return s;
  };
  fb.menu.appendChild(all);
  host.append(chips, fb.box, list, sec(T.ideas, d.ideas), sec(T.openers, d.openers));
}
export async function ieltsView(C, host) {
  try {
    if (st.topic) await topicDetail(C, host);
    else await topicListView(C, host);
  } catch (e) {
    host.replaceChildren(el("p", "ng-hint", tx(C.ui).fail));
  }
}
export async function cefrView(C) {
  css();
  const host = el("div", "vcf");
  C.view.replaceChildren(host);
  try {
    if (C.S.tab === "ielts") await ieltsView(C, host);
    else await levelView(C, host, CEFR);
  } catch (e) {
    host.replaceChildren(el("p", "ng-hint", tx(C.ui).fail));
  }
}
