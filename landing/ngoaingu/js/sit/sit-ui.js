/* Kho tình huống: lọc theo chủ đề/trình độ/từ khoá, chọn ngẫu nhiên, mở một tình huống để nhập vai (có ĐỔI VAI và CHẾ ĐỘ KHÓ), lưu điểm cao nhất. */
import { focusTo } from "../focus-to.js";
import * as Speech from "../learn/speech.js";
import { roleplay } from "../plan/roleplay.js";
import { romaji } from "../learn/lang-rules/ja.js";
import { icon } from "../icons.js";
import { loader, loadError } from "../loader.js";
import * as Progress from "../learn/progress.js";
import { saveBox } from "./save-words.js";
import { fsMore } from "../m-fs-more.js";
/* dòng "điểm cao nhất" có dấu tích SVG */
const best = (tag, txt) => {
  const e = document.createElement(tag);
  e.className = "st-best";
  e.append(icon("check", 14), document.createTextNode(" " + txt));
  return e;
};
/* tiêu đề thẻ có icon SVG: [icon] [h3] */
function cardHead(name, text) {
  const hd = document.createElement("div"),
    h = document.createElement("h3");
  hd.className = "pl-h";
  h.textContent = text;
  hd.append(icon(name, 40), h);
  return hd;
}
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const KEY = "ng-sit";
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch (e) {
    return {};
  }
};
const rec = (lang, id) => (load()[lang] || {})[id] || { best: 0, n: 0 };
function addRec(lang, id, score) {
  const d = load();
  d[lang] = d[lang] || {};
  const r = d[lang][id] || { best: 0, n: 0 };
  r.best = Math.max(r.best, score);
  r.n++;
  d[lang][id] = r;
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch (e) {}
}
export async function mount(root, T, ui, loadData) {
  const t = (k, v) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
  const h = /^#(?:(en|ja|ko)-)?([a-z]+)$/.exec(location.hash);
  let lang = h && h[1] ? h[1] : "en",
    DATA = await loadData(lang),
    cur = h ? h[2] : null,
    topic = new URLSearchParams(location.search).get("topic") || "all",
    level = "all",
    q = "",
    swap = false,
    hard = false,
    showRead = true;
  const T_ = (s) => (ui === "vi" ? s.t : s.te),
    S_ = (s) => (ui === "vi" ? s.st : s.ste);
  const find = (id) => DATA.list.find((s) => s.id === id);
  function langTabs() {
    const box = el("div", "vt-tabs");
    box.setAttribute("role", "tablist");
    [
      ["en", "English"],
      ["ja", "日本語"],
      ["ko", "한국어"],
    ].forEach(([l, n]) => {
      const on = l === lang,
        b = el("button", "vt-tab" + (on ? " on" : ""), n);
      b.type = "button";
      b.lang = l;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", on);
      b.onclick = async () => {
        if (on) return;
        const run = async () => {
          root.replaceChildren(loader(t("loading")));
          try {
            DATA = await loadData(l);
          } catch (e) {
            root.replaceChildren(loadError(t("loadFail"), t("retry"), run));
            return;
          }
          lang = l;
          go(null);
        };
        run();
      };
      box.appendChild(b);
    });
    return box;
  }
  const chip = (label, on, fn, ic) => {
    const b = el("button", "st-chip" + (on ? " on" : ""));
    b.type = "button";
    b.setAttribute("aria-pressed", on);
    if (ic) b.appendChild(icon(ic, 22));
    b.appendChild(el("span", "", label));
    b.onclick = fn;
    return b;
  };
  function listView() {
    const w = el("div", "st-list");
    const done = DATA.list.filter((s) => rec(lang, s.id).n > 0).length,
      top = el("div", "st-top"),
      sum = el("div", "pl-sum"),
      m = el("div", "ng-meter"),
      mi = el("i");
    mi.style.width = (done / DATA.list.length) * 100 + "%";
    m.appendChild(mi);
    sum.append(el("b", "", t("st.progress", { a: done, b: DATA.list.length })), m);
    const rnd = el("button", "ng-btn go");
    rnd.type = "button";
    rnd.append(icon("cards", 22), el("span", "", t("st.random")));
    rnd.onclick = () => go(pickRandom());
    const mob = window.mFs && mFs.isMobile(); /* mobile: nút ngẫu nhiên là icon cạnh ô tìm, tiến độ là chữ nhỏ "n/N" */
    if (mob) {
      rnd.setAttribute("aria-label", t("st.random"));
      rnd.classList.add("st-rnd");
      const dice = document.createElementNS("http://www.w3.org/2000/svg", "svg"); /* icon xúc xắc nét đơn sắc */
      dice.setAttribute("viewBox", "0 0 24 24");
      dice.setAttribute("width", "24");
      dice.setAttribute("height", "24");
      dice.setAttribute("aria-hidden", "true");
      dice.innerHTML =
        '<rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><g fill="currentColor"><circle cx="8.5" cy="8.5" r="1.4"/><circle cx="15.5" cy="8.5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="8.5" cy="15.5" r="1.4"/><circle cx="15.5" cy="15.5" r="1.4"/></g>';
      rnd.replaceChildren(dice, el("span", "", t("st.random")));
      top.append(langTabs());
    } else top.append(langTabs(), sum, rnd);
    w.appendChild(top);
    const topics = [...new Set(DATA.list.map((s) => s.ic))],
      fb = el("div", "st-filters"),
      tb = el("div", "st-row"),
      lb = el("div", "st-row");
    if (topic !== "all" && topics.indexOf(topic) < 0) topic = "all"; /* ?topic= lạ thì bỏ lọc */
    tb.appendChild(chip(t("st.all"), topic === "all", () => ((topic = "all"), draw())));
    topics.forEach((ic) => tb.appendChild(chip(t("st.topic." + ic), topic === ic, () => ((topic = ic), draw()), ic)));
    ["all", "A1", "A2", "B1"].forEach((lv) =>
      lb.appendChild(chip(lv === "all" ? t("st.allLevels") : lv, level === lv, () => ((level = lv), draw()))),
    );
    const sr = el("input", "st-search");
    sr.type = "search";
    sr.placeholder = t("st.search");
    sr.setAttribute("aria-label", t("st.search"));
    sr.value = q;
    sr.oninput = () => {
      q = sr.value;
      cards.replaceChildren(...cardList());
    };
    if (mob) {
      const srow = el("div", "st-srow"),
        cnt = el("span", "st-cnt", done + "/" + DATA.list.length);
      cnt.title = t("st.progress", { a: done, b: DATA.list.length });
      srow.append(sr, cnt, rnd);
      tb.append(...lb.children); /* mobile: chủ đề + trình độ gộp 1 hàng cuộn ngang */
      fb.append(srow, tb);
    } else fb.append(sr, tb, lb);
    w.appendChild(fb);
    const cards = el("div", "st-grid");
    cards.append(...cardList());
    w.appendChild(cards);
    return w;
  }
  function cardList() {
    const k = q.trim().toLowerCase();
    const items = DATA.list.filter(
      (s) =>
        (topic === "all" || s.ic === topic) && (level === "all" || s.lv === level) && (!k || (T_(s) + " " + S_(s)).toLowerCase().indexOf(k) >= 0),
    );
    if (!items.length) return [el("p", "ng-hint", t("st.none"))];
    return items.map((s) => {
      const r = rec(lang, s.id),
        c = el("button", "st-card" + (r.n ? " done" : ""));
      c.type = "button";
      c.appendChild(icon(s.ic, 56, "st-ic"));
      const tx = el("div", "st-tx");
      tx.append(el("b", "", T_(s)), el("span", "", S_(s)));
      const meta = el("div", "st-meta");
      meta.append(el("em", "st-lv", s.lv), el("small", "", t("st.turns", { n: s.d.length })));
      if (r.n) meta.appendChild(best("small", t("st.best", { n: r.best })));
      tx.appendChild(meta);
      c.appendChild(tx);
      c.onclick = () => go(s.id);
      return c;
    });
  }
  function pickRandom() {
    const pool = DATA.list.filter((s) => s.id !== cur);
    const fresh = pool.filter((s) => !rec(lang, s.id).n);
    const from = fresh.length ? fresh : pool;
    return from[Math.floor(Math.random() * from.length)].id;
  }
  function detail(s) {
    const w = el("div", "st-detail");
    const back = el("button", "ng-btn st-back");
    back.type = "button";
    back.textContent = "← " + t("st.back");
    back.onclick = () => go(null);
    const hero = el("div", "pl-hero");
    hero.appendChild(icon(s.ic, 64, "pl-ic"));
    const tx = el("div", "pl-ht"),
      r = rec(lang, s.id);
    tx.append(el("small", "", s.lv + " · " + t("st.topic." + s.ic)), el("h2", "", T_(s)), el("p", "", S_(s)));
    if (r.n) tx.appendChild(best("p", t("st.best", { n: r.best })));
    hero.appendChild(tx);
    const tips = el("div", "pl-card");
    tips.appendChild(cardHead("bulb", t("st.tips")));
    s.tips.forEach(([txt, vi, rd]) => {
      const row = el("div", "pl-row"),
        b = el("button", "ng-ico pl-sp");
      b.type = "button";
      b.setAttribute("aria-label", t("hear"));
      b.appendChild(icon("speaker", 26));
      b.onclick = () => Speech.speak(txt, lang);
      const x = el("div", "pl-tx"),
        e = el("b", "", txt);
      e.lang = lang;
      x.appendChild(e);
      if (lang !== "en" && showRead && rd) x.appendChild(el("small", "pl-rd", lang === "ja" ? rd + " · " + romaji(rd) : rd));
      if (ui === "vi" && !hard && vi) x.appendChild(el("small", "", vi));
      row.append(b, x);
      tips.appendChild(row);
    });
    const modes = el("div", "st-modes");
    const tog = (label, hint, on, fn, ic) => {
      const b = el("button", "st-mode" + (on ? " on" : ""));
      b.type = "button";
      b.dataset.ic = ic; /* icon của hàng trong menu ⋯ (js/m-fs-more.js) */
      b.setAttribute("aria-pressed", on);
      b.append(el("b", "", label), el("span", "", hint));
      b.onclick = fn;
      return b;
    };
    modes.append(
      tog(t("st.swap"), t("st.swapHint"), swap, () => ((swap = !swap), draw()), "swap"),
      tog(t("st.hard"), t("st.hardHint"), hard, () => ((hard = !hard), draw()), "hard"),
    );
    const rp = el("div", "pl-card");
    rp.appendChild(cardHead("smalltalk", t("p.s4")));
    const stage = el("div", "st-stage"),
      after = el("div", "st-after");
    stage.appendChild(
      roleplay(
        s.d,
        t,
        ui,
        lang,
        (avg) => {
          addRec(lang, s.id, avg);
          if (avg >= 40) Progress.record("sit", 1);
          const again = el("button", "ng-btn"),
            nx = el("button", "ng-btn go"),
            rd = el("button", "ng-btn");
          again.type = nx.type = rd.type = "button";
          again.textContent = "↺ " + t("st.again");
          nx.append(icon("cards", 22), el("span", "", t("st.random")));
          rd.textContent = t("st.next");
          again.onclick = () => draw();
          nx.onclick = () => go(pickRandom());
          const i = DATA.list.findIndex((x) => x.id === s.id);
          rd.onclick = () => go(DATA.list[(i + 1) % DATA.list.length].id);
          after.replaceChildren(again, rd, nx);
          const sv = saveBox(s, lang, t);
          if (sv) after.appendChild(sv);
          focusTo(after, "nearest");
        },
        { swap, hard },
      ),
    );
    rp.append(stage, after);
    w.append(back, hero, tips, modes, rp);
    if (lang !== "en") {
      const tg = el("button", "ng-btn" + (showRead ? " on" : ""), t("readTog"));
      tg.type = "button";
      tg.onclick = () => {
        showRead = !showRead;
        draw();
      };
      modes.appendChild(tg);
    }
    return w;
  }
  function draw() {
    const y = window.scrollY,
      s = cur && find(cur);
    const mfs = window.mFs && mFs.isMobile();
    if (mfs && s) {
      /* mobile: tình huống mở bằng mFs (toàn màn hình, Back/Esc đóng, trả vị trí cuộn); danh sách giữ nguyên bên dưới */
      const d = detail(s);
      if (mFs.isOpen() && fsEl) fsEl.replaceWith(d);
      else {
        root.replaceChildren(listView(), d);
        mFs.open(d, { title: T_(s), onClose: () => cur && go(null) });
      }
      fsMore(d.querySelector(".st-modes")); /* Đổi vai / Chế độ khó → nút ⋯ */
      fsEl = d;
      return;
    }
    fsEl = null;
    root.replaceChildren(s ? detail(s) : listView());
    window.scrollTo(0, y); /* bấm chip lọc / công tắc không được nhảy lên đầu trang */
  }
  let fsEl = null; /* khối chi tiết đang nằm trong màn mFs */
  function go(id) {
    cur = id;
    if (window.speechSynthesis) speechSynthesis.cancel();
    try {
      history.replaceState(null, "", id ? "#" + (lang === "en" ? "" : lang + "-") + id : location.pathname + location.search);
    } catch (e) {}
    draw();
    if (!(window.mFs && mFs.isMobile())) root.scrollIntoView({ block: "start" }); /* vào chi tiết hoặc về danh sách: đưa khối lên đầu khung nhìn */
  }
  addEventListener("hashchange", async () => {
    const m = /^#(?:(en|ja|ko)-)?([a-z]+)$/.exec(location.hash);
    if (!m) return;
    if (m[1] && m[1] !== lang) {
      DATA = await loadData(m[1]);
      lang = m[1];
    }
    if (find(m[2])) go(m[2]);
  });
  if (cur && !find(cur)) cur = null;
  draw();
}
