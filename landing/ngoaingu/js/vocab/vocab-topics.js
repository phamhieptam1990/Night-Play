/* Màn chủ đề: lưới chủ đề, một chủ đề (trượt/lưới thẻ), thống kê số từ. C = ngữ cảnh dùng chung từ vocab-ui.js. */
import * as Dict from "./dict.js";
import * as NB from "./notebook.js";
import { card } from "./card.js";
import { flash } from "./flash.js";
import { dueBox } from "./due-btn.js";
import { sitLink } from "./topic-link.js";
import { topicProgress, quickDeck } from "./topic-progress.js";
import { langTabs, viewToggle, slider } from "./vocab-slider.js";
import { icon } from "../icons.js";
import { el } from "./vocab-dom.js";
import { fillList } from "./compact-list.js";
function statsRow(C) {
  const { t, ui } = C;
  const row = el("div", "vp-stat-row vp-stats"),
    nums = {};
  ["en", "ja", "ko"].forEach((l) => {
    const d = el("div", "vp-stat vp-stat-" + l),
      n = el("b", "", "—");
    nums[l] = n;
    d.append(n, el("span", "", t("v.stat." + l)));
    row.appendChild(d);
  });
  Dict.counts().then((c) => ["en", "ja", "ko"].forEach((l) => (nums[l].textContent = (c[l] || 0).toLocaleString(ui === "vi" ? "vi-VN" : "en-US"))));
  return row;
}
export function topicsView(C) {
  const { S, t, ui, view, topics, P } = C;
  view.replaceChildren();
  if (NB.list().length) view.appendChild(dueBox(view, S.filter, { t, ui }, C.refresh));
  if (P) view.appendChild(statsRow(C));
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
    const pg = topicProgress(tp);
    if (pg.saved) {
      const bar = el("span", "vs-bar"),
        fill = el("i");
      fill.style.width = Math.round((pg.saved / pg.total) * 100) + "%";
      bar.append(fill);
      b.append(bar, el("em", "", "♥ " + t("v.topicProg", { a: pg.saved, b: pg.total }) + (pg.mastered ? " · " + t("v.topicMast", { n: pg.mastered }) : "")));
    }
    b.onclick = () => {
      S.topic = tp.id;
      S.sidx = 0;
      if (S.filter !== "all") S.slang = S.filter;
      C.refresh();
    };
    g.appendChild(b);
  });
  view.appendChild(g);
}
function titleWith(C, tp) {
  const { S, t, ui, view, topics } = C;
  const h = el("h3", "vs-ttl");
  h.append(icon(tp.id, 40), document.createTextNode(tp.title[ui] || tp.title.en));
  return h;
}
export function topicView(C) {
  const { S, t, ui, view, topics } = C;
  const tp = topics.find((x) => x.id === S.topic);
  view.replaceChildren();
  const head = el("div", "vs-head"),
    back = el("button", "ng-link", "← " + t("v.tabTopics"));
  back.type = "button";
  back.onclick = () => {
    S.topic = null;
    C.refresh();
  };
  head.append(back, titleWith(C, tp));
  const words = tp.concepts.map((c) => Dict.entryOf(c, S.slang)).filter(Boolean),
    st = el("button", "ng-btn go");
  st.append(icon("cards", 24), el("span", "", t("v.study")));
  st.type = "button";
  st.onclick = () =>
    flash(view, words, C.ctx, () => {
      C.refresh();
    });
  head.appendChild(st);
  const q = el("button", "ng-btn");
  q.append(icon("bolt", 24), el("span", "", t("v.study10")));
  q.type = "button";
  q.onclick = () =>
    flash(view, quickDeck(words, 10), C.ctx, () => {
      C.refresh();
    });
  if (words.length > 10) head.appendChild(q);
  view.appendChild(head);
  view.appendChild(sitLink(tp.id, ui, t));
  const bar = el("div", "vt-bar");
  bar.append(
    langTabs(S.slang, t, (l) => {
      S.slang = l;
      topicView(C);
    }),
    viewToggle(S.tview, t, (k) => {
      S.tview = k;
      try {
        localStorage.setItem("ng-tview", k);
      } catch (e) {}
      topicView(C);
    }),
  );
  view.appendChild(bar);
  if (S.tview === "slide") {
    view.appendChild(slider(words, C.ctx, S.sidx, (i) => (S.sidx = i)));
  } else {
    const g = el("div", "vs-grid");
    fillList(g, S.tview, words, C.ctx);
    view.appendChild(g);
  }
}
