/* Từ vựng theo cấp CEFR (EN, 5.000 từ) + 25 chủ đề IELTS. Màn con của vocab-ui.js: C.S.tab = "cefr" | "ielts".
   Dữ liệu: data/vocab/en-cefr/ (tải theo cấp) và data/vocab/ielts-topics/. Bản nháp chờ người rà (review:"draft"). */
import { el } from "./vocab-dom.js";
import { icon } from "../icons.js";
import * as Speech from "../learn/speech.js";
import { TOPIC_ICON, TOPIC_DESC, LEVEL_INFO } from "./vocab-icons.js";
const D = "/ngoaingu/data/vocab/";
const TXT = {
  vi: {
    cefr: "Theo cấp CEFR", ielts: "Chủ đề IELTS", hint: "Chọn cấp để xem từ tiếng Anh theo khung CEFR (A1 dễ nhất, C2 khó nhất).",
    ihint: "25 chủ đề IELTS: từ và cụm band 6–8, câu mẫu, ý tưởng và câu mở đoạn cho Speaking/Writing.", words: "từ", items: "mục", find: "Lọc trong cấp này…",
    more: "Xem thêm", back: "← Chủ đề IELTS", all: "Tất cả", band: "Band", ideas: "Ý tưởng mẫu", openers: "Câu mở đoạn", speaking: "Nói", writing: "Viết",
    draft: "Bản nháp: nghĩa và ví dụ do AI soạn, đang chờ người rà.", empty: "Không có từ nào khớp.", fail: "Không tải được dữ liệu.", listen: "Nghe",
  },
  en: {
    cefr: "By CEFR level", ielts: "IELTS topics", hint: "Pick a level to browse English words by CEFR (A1 easiest, C2 hardest).",
    ihint: "25 IELTS topics: band 6–8 words and collocations, sample sentences, ideas and paragraph openers for Speaking/Writing.", words: "words", items: "items", find: "Filter this level…",
    more: "Show more", back: "← IELTS topics", all: "All", band: "Band", ideas: "Sample ideas", openers: "Paragraph openers", speaking: "Speaking", writing: "Writing",
    draft: "Draft: meanings and examples are AI-written, awaiting human review.", empty: "No matching words.", fail: "Could not load data.", listen: "Listen",
  },
};
export const tx = (ui) => TXT[ui === "vi" ? "vi" : "en"];
const cache = {};
const get = (p) => cache[p] || (cache[p] = fetch(D + p).then((r) => (r.ok ? r.json() : Promise.reject(r.status))));
function css() {
  if (document.getElementById("vcefr-css")) return;
  const l = el("link");
  l.id = "vcefr-css";
  l.rel = "stylesheet";
  l.href = "/ngoaingu/css/vocab-cefr.css";
  document.head.appendChild(l);
}
const hero = (ic, title, text) => {
  const h = el("div", "vcf-hero"),
    t = el("div", "vcf-hero-t");
  t.append(el("b", "", title), el("span", "", text));
  h.append(icon(ic, 56), t);
  return h;
};
const LVL = ["A1", "A2", "B1", "B2", "C1", "C2"];
const st = { lvl: "A1", n: 60, q: "", topic: null, band: 0 };
function listen(w, ui) {
  const b = el("button", "vcf-say");
  b.type = "button";
  b.appendChild(icon("speaker", 22));
  b.setAttribute("aria-label", tx(ui).listen + " " + w);
  b.onclick = () => Speech.speak(w, "en");
  return b;
}
function row(w, ex, exVi, meta, vi, ui) {
  const li = el("li", "vcf-row"),
    h = el("div", "vcf-h");
  h.append(el("b", "vcf-w", w), el("span", "vcf-ipa", meta[0]), el("span", "vcf-pos", meta[1]), listen(w, ui));
  li.append(h, el("div", "vcf-vi", vi), el("div", "vcf-ex", ex), el("div", "vcf-exvi", exVi));
  return li;
}
async function levelView(C, host) {
  const { ui } = C,
    T = tx(ui);
  host.replaceChildren(hero("lv-cefr", T.cefr, T.hint));
  const idx = await get("en-cefr/index.json");
  const chips = el("div", "vcf-lvcards");
  LVL.forEach((l) => {
    const info = LEVEL_INFO[ui === "vi" ? "vi" : "en"][l],
      b = el("button", "vcf-lvcard" + (st.lvl === l ? " on" : ""));
    b.type = "button";
    b.setAttribute("aria-pressed", st.lvl === l);
    b.dataset.l = l;
    b.append(el("b", "vcf-lv", l), el("span", "vcf-lvn", info[0]), el("span", "vcf-lvd", info[1]), el("small", "", idx.levels[l].n + " " + T.words));
    b.onclick = () => {
      st.lvl = l;
      st.n = 60;
      levelView(C, host);
    };
    chips.appendChild(b);
  });
  const inp = el("input", "vcf-find");
  inp.type = "search";
  inp.placeholder = T.find;
  inp.setAttribute("aria-label", T.find);
  inp.value = st.q;
  const list = el("ul", "vcf-list"),
    more = el("button", "ng-btn vcf-more", T.more);
  more.type = "button";
  const note = el("p", "ng-hint vcf-draft", T.draft);
  host.append(chips, inp, note, list, more);
  const all = (await Promise.all(idx.levels[st.lvl].shards.map((s) => get("en-cefr/" + s.file)))).flat();
  const draw = () => {
    const q = st.q.trim().toLowerCase(),
      f = q ? all.filter((e) => e.w.indexOf(q) === 0 || e.vi.toLowerCase().indexOf(q) >= 0) : all;
    list.replaceChildren(...f.slice(0, st.n).map((e) => row(e.w, e.ex, e.exVi, [e.ipa ? "/" + e.ipa + "/" : "", e.pos], e.vi, ui)));
    if (!f.length) list.appendChild(el("li", "ng-hint", T.empty));
    more.hidden = f.length <= st.n;
    more.textContent = T.more + " (" + Math.min(60, f.length - st.n) + "+)";
  };
  inp.oninput = () => {
    st.q = inp.value;
    st.n = 60;
    draw();
  };
  more.onclick = () => {
    st.n += 60;
    draw();
  };
  draw();
}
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
    tt.append(el("b", "", tp.title[L]), el("span", "vcf-td", TOPIC_DESC[L][tp.slug] || ""), el("small", "", tp.nWords + " " + T.items + " · " + tp.nIdeas + " " + T.ideas.toLowerCase()));
    b.append(icon(TOPIC_ICON[tp.slug] || "bulb", 44), tt);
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
    back = el("button", "ng-link", T.back);
  back.type = "button";
  back.onclick = () => {
    st.topic = null;
    ieltsView(C, host);
  };
  host.replaceChildren(back, el("h3", "vs-ttl", d.title[C.ui === "vi" ? "vi" : "en"]), el("p", "ng-hint vcf-draft", T.draft));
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
  const list = el("ul", "vcf-list");
  d.words.filter((w) => !st.band || w.band === st.band).forEach((w) => list.appendChild(row(w.w, w.ex, w.exVi, ["", w.pos + " · B" + w.band], w.vi, C.ui)));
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
  host.append(chips, list, sec(T.ideas, d.ideas), sec(T.openers, d.openers));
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
    else await levelView(C, host);
  } catch (e) {
    host.replaceChildren(el("p", "ng-hint", tx(C.ui).fail));
  }
}
