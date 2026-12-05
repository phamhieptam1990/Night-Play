/* Mục Từ vựng: ô tìm kiếm có gợi ý + bộ lọc EN/JA/KO + duyệt chủ đề + Sổ từ + ôn thẻ ghi nhớ. */
import * as Dict from "./dict.js";
import * as NB from "./notebook.js";
import { card } from "./card.js";
import { flash } from "./flash.js";
import { langTabs, viewToggle, slider } from "./vocab-slider.js";
import { icon } from "../icons.js";
import { tuneInput } from "../kbd-attrs.js";
import * as Speech from "../learn/speech.js";
import { loader } from "../loader.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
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
    S.tview = localStorage.getItem("ng-tview") === "grid" ? "grid" : "slide";
  } catch (e) {}
  let timer = 0,
    comp = false,
    seq = 0;
  const ctx = {
    t,
    ui,
    onChange: () => {
      upTabs();
    },
  };
  root.replaceChildren();
  const box = el("div", "vs-box"),
    form = el("form", "vs-form"),
    inp = el("input", "vs-input"),
    clr = el("button", "vs-clear", "✕"),
    list = el("ul", "vs-sug");
  inp.type = "search";
  inp.placeholder = t("v.ph");
  inp.setAttribute("aria-label", t("v.ph"));
  tuneInput(inp, "search");
  inp.setAttribute("role", "combobox");
  inp.setAttribute("aria-expanded", "false");
  inp.setAttribute("aria-controls", "vsSug");
  list.id = "vsSug";
  list.setAttribute("role", "listbox");
  list.hidden = true;
  clr.type = "button";
  clr.hidden = true;
  clr.setAttribute("aria-label", t("v.clear"));
  const go = el("button", "vs-go", t("v.search"));
  go.type = "submit";
  /* tra bằng giọng nói: bấm micro, nói một từ, tự tra (tiếng theo bộ lọc; "Tất cả" dùng tiếng Anh) */
  const mic = el("button", "vs-mic");
  mic.type = "button";
  mic.setAttribute("aria-label", t("mic"));
  mic.title = t("mic");
  mic.appendChild(icon("mic", 24));
  mic.hidden = !Speech.canListen();
  let stopMic = null;
  mic.onclick = () => {
    if (stopMic) {
      stopMic();
      return;
    }
    const keep = inp.placeholder;
    mic.classList.add("rec");
    stopMic = Speech.listen(S.filter === "all" ? "en" : S.filter, {
      mixed: S.filter === "all",   // tìm từ không chọn ngôn ngữ: Whisper tự nhận (Việt/Anh/Nhật/Hàn)
      onText: (x) => {
        inp.value = x.replace(/[.。!?？！]+$/, "").trim();
        clr.hidden = !inp.value;
        run(inp.value);
      },
      onEnd: () => {
        stopMic = null;
        mic.classList.remove("rec");
      },
      onError: (c) => {
        inp.placeholder = c === "denied" ? t("micDenied") : t("nospeech");
        setTimeout(() => (inp.placeholder = keep), 3500);
      },
    });
  };
  form.append(inp, clr, mic, go);
  box.append(form, list);
  const chips = el("div", "vs-filters");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", t("v.filter"));
  const tabs = el("div", "vs-tabs");
  tabs.setAttribute("role", "tablist");
  const view = el("div", "vs-view");
  view.setAttribute("aria-live", "polite");
  if (P) {
    opts.searchHost.append(box, chips);
    tabs.classList.add("vp-nav");
    tabs.removeAttribute("role");
    opts.sideHost.appendChild(tabs);
    root.append(view);
  } else root.append(box, chips, tabs, view);
  function upChips() {
    chips.replaceChildren();
    FILTERS.forEach(([k, n]) => {
      const b = el("button", "vs-chip" + (S.filter === k ? " on" : ""), k === "all" ? t("v.all") : n);
      b.type = "button";
      b.setAttribute("aria-pressed", S.filter === k);
      if (k !== "all") b.lang = k;
      b.onclick = () => {
        S.filter = k;
        upChips();
        refresh();
      };
      chips.appendChild(b);
    });
  }
  function pick(fn) {
    S.q = "";
    inp.value = "";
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
        saved ? "♥ " + saved : "",
      );
    });
    tabs.appendChild(el("div", "vp-sep", ""));
    item("heart", t("v.tabNote", { n: NB.list().length }), free && S.tab === "notebook", () => {
      S.tab = "notebook";
      S.topic = null;
    });
  }
  function upTabs() {
    if (P) return upNav();
    tabs.replaceChildren();
    [
      ["topics", t("v.tabTopics")],
      ["notebook", t("v.tabNote", { n: NB.list().length })],
    ].forEach(([k, n]) => {
      const b = el("button", "vs-tab" + (S.tab === k && !S.q ? " on" : ""), n);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", S.tab === k && !S.q);
      b.onclick = () => {
        S.tab = k;
        S.topic = null;
        S.q = "";
        inp.value = "";
        clr.hidden = true;
        hideSug();
        refresh();
      };
      tabs.appendChild(b);
    });
  }
  function hideSug() {
    list.hidden = true;
    inp.setAttribute("aria-expanded", "false");
    S.act = -1;
  }
  function showSug() {
    list.replaceChildren();
    if (!S.sug.length) return hideSug();
    S.sug.forEach((s, i) => {
      const li = el("li", "vs-opt" + (i === S.act ? " act" : ""));
      li.setAttribute("role", "option");
      li.id = "vso" + i;
      const w = el("b", "", s.w);
      w.lang = s.lang;
      li.appendChild(w);
      li.appendChild(el("span", "", (s.r ? s.r + " · " : "") + s.gloss));
      li.appendChild(el("em", "", s.lang.toUpperCase()));
      li.onmousedown = (e) => {
        e.preventDefault();
        inp.value = s.w;
        run(s.w);
      };
      list.appendChild(li);
    });
    list.hidden = false;
    inp.setAttribute("aria-expanded", "true");
  }
  async function typed() {
    const my = ++seq,
      q = inp.value.trim();
    clr.hidden = !q;
    if (!q) {
      S.sug = [];
      hideSug();
      return;
    }
    S.sug = await Dict.suggest(q, S.filter);
    if (my === seq) showSug();
  }
  inp.addEventListener("compositionstart", () => {
    comp = true;
  });
  inp.addEventListener("compositionend", () => {
    comp = false;
    clearTimeout(timer);
    timer = setTimeout(typed, 150);
  });
  inp.addEventListener("input", () => {
    if (comp) return;
    clearTimeout(timer);
    timer = setTimeout(typed, 150);
  });
  inp.addEventListener("keydown", (e) => {
    if (comp || e.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!S.sug.length) return;
      e.preventDefault();
      S.act = (S.act + (e.key === "ArrowDown" ? 1 : -1) + S.sug.length) % S.sug.length;
      showSug();
      inp.setAttribute("aria-activedescendant", "vso" + S.act);
    } else if (e.key === "Enter" && S.act >= 0) {
      e.preventDefault();
      inp.value = S.sug[S.act].w;
      run(inp.value);
    } else if (e.key === "Escape") hideSug();
  });
  inp.addEventListener("blur", () => setTimeout(hideSug, 120));
  clr.onclick = () => {
    inp.value = "";
    clr.hidden = true;
    S.q = "";
    hideSug();
    refresh();
    inp.focus();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (comp) return;
    run(inp.value);
  };
  async function run(q) {
    q = q.trim();
    hideSug();
    S.q = q;
    if (!q) return refresh();
    upTabs();
    view.replaceChildren(loader(t("loading")));
    const r = await Dict.lookup(q, S.filter);
    if (S.q !== q) return;
    results(q, r);
  }
  function results(q, r) {
    view.replaceChildren();
    const head = el("div", "vs-head");
    head.appendChild(el("h3", "", r.list.length ? t("v.resFor", { n: r.list.length, q }) : t("v.noneFor", { q })));
    view.appendChild(head);
    if (r.kind === "reverse") view.appendChild(el("p", "ng-hint", t("v.reverse")));
    if (r.kind === "prefix") view.appendChild(el("p", "ng-hint", t("v.prefix")));
    if (!r.list.length) {
      const b = el("div", "vs-none");
      b.appendChild(el("p", "", t("v.noneHelp")));
      if (r.near.length) {
        b.appendChild(el("p", "ng-hint", t("v.didYouMean")));
        const row = el("div", "vs-near");
        r.near.forEach((w) => {
          const c = el("button", "vs-chip", w);
          c.type = "button";
          c.onclick = () => {
            inp.value = w;
            run(w);
          };
          row.appendChild(c);
        });
        b.appendChild(row);
      }
      const rep = el("button", "ng-btn", t("v.report"));
      rep.type = "button";
      rep.onclick = () => {
        NB.reportMissing(q);
        rep.textContent = t("v.reported");
        rep.disabled = true;
      };
      b.appendChild(rep);
      view.appendChild(b);
      return;
    }
    const g = el("div", "vs-grid" + (r.list.length === 1 ? " single" : " has-feat"));
    r.list.forEach((e) => g.appendChild(card(e, ctx, { auto: r.list.length <= 6 })));
    view.appendChild(g);
  }
  const base = () => (S.filter === "all" ? "en" : S.filter);
  function statsRow() {
    const row = el("div", "vp-stat-row vp-stats"),
      nums = {};
    ["en", "ja", "ko"].forEach((l) => {
      const d = el("div", "vp-stat"),
        n = el("b", "", "—");
      nums[l] = n;
      d.append(n, el("span", "", t("v.stat." + l)));
      row.appendChild(d);
    });
    Dict.counts().then((c) => ["en", "ja", "ko"].forEach((l) => (nums[l].textContent = (c[l] || 0).toLocaleString(ui === "vi" ? "vi-VN" : "en-US"))));
    return row;
  }
  function topicsView() {
    view.replaceChildren();
    if (P) view.appendChild(statsRow());
    view.appendChild(el("p", "ng-hint", t("v.topicsHint")));
    const g = el("div", "vs-topics");
    topics.forEach((tp) => {
      const b = el("button", "vs-topic");
      b.type = "button";
      const ic = el("span", "vs-ic");
      ic.appendChild(icon(tp.id, 52));
      b.appendChild(ic);
      b.appendChild(el("b", "", tp.title[ui] || tp.title.en));
      b.appendChild(el("small", "", t("v.nWords", { n: tp.concepts.length })));
      const saved = tp.concepts.filter((c) => NB.has(Dict.entryOf(c, "en"))).length;
      if (saved) b.appendChild(el("em", "", "♥ " + saved));
      b.onclick = () => {
        S.topic = tp.id;
        S.sidx = 0;
        if (S.filter !== "all") S.slang = S.filter;
        refresh();
      };
      g.appendChild(b);
    });
    view.appendChild(g);
  }
  function titleWith(tp) {
    const h = el("h3", "vs-ttl");
    h.append(icon(tp.id, 40), document.createTextNode(tp.title[ui] || tp.title.en));
    return h;
  }
  function topicView() {
    const tp = topics.find((x) => x.id === S.topic);
    view.replaceChildren();
    const head = el("div", "vs-head"),
      back = el("button", "ng-link", "← " + t("v.tabTopics"));
    back.type = "button";
    back.onclick = () => {
      S.topic = null;
      refresh();
    };
    head.append(back, titleWith(tp));
    const words = tp.concepts.map((c) => Dict.entryOf(c, S.slang)).filter(Boolean),
      st = el("button", "ng-btn go");
    st.append(icon("cards", 24), el("span", "", t("v.study")));
    st.type = "button";
    st.onclick = () =>
      flash(view, words, ctx, () => {
        refresh();
      });
    head.appendChild(st);
    view.appendChild(head);
    const bar = el("div", "vt-bar");
    bar.append(
      langTabs(S.slang, t, (l) => {
        S.slang = l;
        topicView();
      }),
      viewToggle(S.tview, t, (k) => {
        S.tview = k;
        try {
          localStorage.setItem("ng-tview", k);
        } catch (e) {}
        topicView();
      }),
    );
    view.appendChild(bar);
    if (S.tview === "slide") {
      view.appendChild(slider(words, ctx, S.sidx, (i) => (S.sidx = i)));
    } else {
      const g = el("div", "vs-grid");
      words.forEach((e) => g.appendChild(card(e, ctx)));
      view.appendChild(g);
    }
  }
  function noteView() {
    view.replaceChildren();
    const all = NB.list().filter((e) => S.filter === "all" || e.lang === S.filter),
      head = el("div", "vs-head");
    head.appendChild(el("h3", "", t("v.noteTitle")));
    if (all.length) {
      const st = el("button", "ng-btn go");
      st.append(icon("cards", 24), el("span", "", t("v.studyNote")));
      st.type = "button";
      st.onclick = () =>
        flash(view, all, ctx, () => {
          refresh();
        });
      head.appendChild(st);
    }
    view.appendChild(head);
    if (!all.length) {
      view.appendChild(el("p", "vs-none", t("v.noteEmpty")));
      return;
    }
    const g = el("div", "vs-grid");
    all.forEach((e) =>
      g.appendChild(
        card(e, {
          t,
          ui,
          onChange: () => {
            upTabs();
            noteView();
          },
        }),
      ),
    );
    view.appendChild(g);
  }
  function refresh() {
    upTabs();
    if (S.q) return run(S.q);
    if (S.tab === "notebook") noteView();
    else if (S.topic) topicView();
    else topicsView();
  }
  upChips();
  refresh();
  if (P) {
    const u = new URLSearchParams(location.search),
      q0 = u.get("q"),
      f0 = u.get("lang"),
      t0 = u.get("topic");
    if (f0 && ["en", "ja", "ko"].indexOf(f0) >= 0) {
      S.filter = f0;
      upChips();
    }
    if (t0 && topics.some((x) => x.id === t0)) {
      S.topic = t0;
      refresh();
    }
    if (q0) {
      inp.value = q0;
      clr.hidden = false;
      run(q0);
    }
  }
  return {
    search: (q) => {
      inp.value = q;
      run(q);
    },
  };
}
