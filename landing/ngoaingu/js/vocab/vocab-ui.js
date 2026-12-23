/* Mục Từ vựng (điều phối): ô tìm kiếm + bộ lọc EN/JA/KO + thanh tab/điều hướng. Màn hình con: vocab-search/results/topics/note.js. */
import { watchTabsFade } from "./tabs-fade.js";
import { initFsDetail } from "./fs-detail.js";
import * as Dict from "./dict.js";
import * as NB from "./notebook.js";
import { createSearch } from "./vocab-search.js";
import { results } from "./vocab-results.js";
import { topicsView, topicView } from "./vocab-topics.js";
import { grammarView } from "./grammar-view.js";
import { gramLibView } from "./gram-lib-view.js";
import { noteView } from "./vocab-note.js";
import { cefrView, tx as cefrTx } from "./vocab-cefr.js";
import { packView, packTitle } from "./level-packs-jako.js";
import { icon } from "../icons.js";
import { loader } from "../loader.js";
import { el } from "./vocab-dom.js";
/* tab "Theo cấp" theo bộ lọc ngôn ngữ: en/all → CEFR + IELTS, ja → JLPT, ko → TOPIK */
const LEVEL_TABS = { all: ["cefr", "ielts"], en: ["cefr", "ielts"], ja: ["jlpt"], ko: ["topik"] };
const LEVEL_ICON = { cefr: "lv-cefr", ielts: "lv-ielts", jlpt: "lv-cefr", topik: "lv-cefr" };
const FILTERS = [
  ["all", "all"],
  ["en", "EN"],
  ["ja", "日本語"],
  ["ko", "한국어"],
];
export async function mountVocab(root, T, ui, opts) {
  const P = !!(opts && opts.page);
  const t = (k, v) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
  const topics = await Dict.loadTopics();
  const S = { filter: "all", tab: "topics", topic: null, q: "", sug: [], act: -1, slang: "en", tview: "slide", sidx: 0 };
  try {
    const tv = localStorage.getItem("ng-tview");
    S.tview = tv === "grid" || tv === "compact" ? tv : "slide";
  } catch (e) {}
  const ctx = {
    t,
    ui,
    onChange: () => {
      upTabs();
    },
  };
  root.replaceChildren();
  const C = { S, t, ui, P, topics, ctx, run, refresh, upTabs };
  const { box, inp, clr, hideSug, ask, sync } = createSearch(C);
  Object.assign(C, { inp, clr, hideSug });
  const chips = el("div", "vs-filters");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", t("v.filter"));
  const tabs = el("div", "vs-tabs");
  tabs.setAttribute("role", "tablist");
  const view = el("div", "vs-view");
  view.setAttribute("aria-live", "polite");
  C.view = view;
  if (P) {
    opts.searchHost.append(box, chips);
    tabs.classList.add("vp-nav");
    tabs.removeAttribute("role");
    opts.sideHost.appendChild(tabs);
    watchTabsFade(tabs);
    initFsDetail(C);
    root.append(view);
  } else root.append(box, chips, tabs, view);
  const levelLabel = (k) => (k === "jlpt" || k === "topik" ? packTitle(k, ui) : cefrTx(ui)[k]);
  function upChips() {
    chips.replaceChildren();
    FILTERS.forEach(([k, n]) => {
      const b = el("button", "vs-chip" + (S.filter === k ? " on" : ""), k === "all" ? t("v.all") : n);
      b.type = "button";
      b.setAttribute("aria-pressed", S.filter === k);
      if (k !== "all") b.lang = k;
      b.onclick = () => {
        S.filter = k;
        if (/^(cefr|ielts|jlpt|topik)$/.test(S.tab) && LEVEL_TABS[k].indexOf(S.tab) < 0) (S.tab = "topics"), (S.topic = null);
        upChips();
        refresh();
      };
      chips.appendChild(b);
    });
  }
  function pick(fn) {
    S.q = "";
    inp.value = ""; sync();
    clr.hidden = true;
    hideSug();
    fn();
    refresh();
    if (P && matchMedia("(max-width:899px)").matches) view.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  function upNav() {
    tabs.replaceChildren();
    const item = (ico, label, on, fn, extra) => {
      const b = el("button", "vp-item" + (on ? " on" : ""));
      b.type = "button";
      b.setAttribute("aria-current", on ? "page" : "false");
      const ic = el("span", "vp-ic");
      ic.appendChild(icon(ico, 26));
      b.appendChild(ic);
      b.appendChild(el("span", "vp-lb", label));
      if (extra) b.appendChild(el("em", "", extra));
      b.onclick = () => pick(fn);
      tabs.appendChild(b);
    };
    const free = !S.q;
    item("home", t("v.overview"), free && S.tab === "topics" && !S.topic, () => {
      S.tab = "topics";
      S.topic = null;
    });
    item("heart", t("v.tabNote", { n: NB.list().length }), free && S.tab === "notebook", () => {
      S.tab = "notebook";
      S.topic = null;
    }, NB.due().length ? String(NB.due().length) : "");
    item("pencil", t("g.tab"), free && S.tab === "grammar", () => {
      S.tab = "grammar";
      S.topic = null;
    });
    item("verbs", t("gl.tab"), free && S.tab === "gramlib", () => {
      S.tab = "gramlib";
      S.topic = null;
    });
    LEVEL_TABS[S.filter].forEach((k) => item(LEVEL_ICON[k], levelLabel(k), free && S.tab === k, () => ((S.tab = k), (S.topic = null))));
    tabs.appendChild(el("div", "vp-sep", t("v.topicsLabel")));
    topics.forEach((tp) => {
      const saved = tp.concepts.filter((c) => NB.has(Dict.entryOf(c, "en"))).length;
      item(
        tp.id,
        tp.title[ui] || tp.title.en,
        free && S.tab === "topics" && S.topic === tp.id,
        () => {
          S.tab = "topics";
          S.topic = tp.id;
        },
        saved ? String(saved) : "",
      );
    });
  }
  function upTabs() {
    if (P) return upNav();
    tabs.replaceChildren();
    [
      ["topics", t("v.tabTopics")],
      ["notebook", t("v.tabNote", { n: NB.list().length })],
      ["grammar", t("g.tab")],
      ["gramlib", t("gl.tab")],
      ...LEVEL_TABS[S.filter].map((k) => [k, levelLabel(k)]),
    ]
      .forEach(([k, n]) => {
      const b = el("button", "vs-tab" + (S.tab === k && !S.q ? " on" : ""), n);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", S.tab === k && !S.q);
      b.onclick = () => {
        S.tab = k;
        S.topic = null;
        S.q = "";
        inp.value = ""; sync();
        clr.hidden = true;
        hideSug();
        refresh();
      };
      tabs.appendChild(b);
    });
  }
  async function run(q) {
    q = q.trim();
    hideSug();
    S.q = q;
    if (!q) return refresh();
    upTabs();
    view.replaceChildren(loader(t("loading")));
    const r = await Dict.lookup(q, S.filter);
    if (S.q !== q) return;
    results(C, q, r);
  }
  function refresh() {
    upTabs();
    if (S.q) return run(S.q);
    if (S.tab === "grammar") grammarView(C);
    else if (S.tab === "gramlib") gramLibView(C);
    else if (S.tab === "notebook") noteView(C);
    else if (S.tab === "cefr" || S.tab === "ielts") cefrView(C);
    else if (S.tab === "jlpt" || S.tab === "topik") packView(C);
    else if (S.topic) topicView(C);
    else topicsView(C);
  }
  upChips();
  refresh();
  if (P) document.addEventListener("ng-lookup", (ev) => { inp.value = ev.detail; clr.hidden = false; sync(); run(ev.detail); });   /* chip đồng/trái nghĩa trên thẻ */
  if (P) {
    const u = new URLSearchParams(location.search),
      q0 = u.get("q"),
      f0 = u.get("lang"),
      t0 = u.get("topic");
    if (f0 && ["en", "ja", "ko"].indexOf(f0) >= 0) {
      S.filter = f0;
      S.slang = f0; /* mở thẻ chủ đề đúng ngôn ngữ (từ Lộ trình) */
      upChips();
    }
    if (t0 && topics.some((x) => x.id === t0)) {
      S.topic = t0;
      refresh();
    }
    if (u.get("tab") === "note") {
      S.tab = "notebook";
      refresh();
    }
    if (q0) {
      inp.value = q0;
      clr.hidden = false;
      ask(q0);
    }
  }
  return {
    search: (q) => {
      inp.value = q; sync();
      run(q);
    },
  };
}
