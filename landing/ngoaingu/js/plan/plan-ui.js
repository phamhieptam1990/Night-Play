/* Trang Lộ trình: chọn 7 hoặc 30 ngày, dải chọn ngày, và mỗi ngày gồm 5 bước:
   1 câu ngắn cần nhớ (nghe) · 2 xây câu · 3 điền từ · 4 tình huống thực tế (nhập vai) · 5 nhiệm vụ nói (thu âm + tiêu chí tự chấm). */
import { record } from "./recorder.js";
import { bindSpeak } from "../ui/speak-btn.js";
import * as Store from "./store.js";
import { builder, filler } from "./builder.js";
import { openSitPop } from "../sit/sit-pop.js";
import { SIT_TOPIC, SIT_FIRST } from "./sit-map.js";
import * as Keep from "./keep.js";
import { taskCard } from "./plan-task.js";
import { fsMore } from "../m-fs-more.js";
import { playAll } from "./play-all.js";
import { tenseCard } from "./grammar-card.js";
import { vocabLink } from "./topic-links.js";
import { icon } from "../icons.js";
import { loader, loadError } from "../loader.js";
import { romaji } from "../learn/lang-rules/ja.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const STEPS = ["s", "b", "f", "r", "k"];
export async function mount(root, T, ui, load) {
  const t = (k, v) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
  const h = /^#(?:(en|ja|ko)-)?(7|30)-(\d+)$/.exec(location.hash),
    last = Store.getLast();
  let lang = h && h[1] ? h[1] : "en",
    DATA = await load(lang),
    plan = h ? (h[2] === "7" ? "seven" : "thirty") : last.plan,
    cur = h ? +h[3] : last.day,
    showRead = true,
    slow = false,
    showVi = ui === "vi";
  const recState = { stop: null };
  const list = () => DATA[plan];
  const kcx = () => ({ t, lang, plan, list: list(), root });
  const L = (d, k, ke) => (ui === "vi" ? d[k] : d[ke] || d[k]);
  const clamp = () => (cur = Math.max(1, Math.min(list().length, cur || 1)));
  function topBar() {
    const bar = el("div", "pl-top");
    const langs = el("div", "vt-tabs");
    langs.setAttribute("role", "tablist");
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
            DATA = await load(l);
          } catch (e) {
            root.replaceChildren(loadError(t("loadFail"), t("retry"), run));
            return;
          }
          lang = l;
          go(1);
        };
        run();
      };
      langs.appendChild(b);
    });
    const plans = el("div", "pl-plans");
    [
      ["seven", "p.plan7", "p.plan7d"],
      ["thirty", "p.plan30", "p.plan30d"],
    ].forEach(([k, a, d]) => {
      const b = el("button", "pl-plan" + (plan === k ? " on" : ""));
      b.type = "button";
      b.setAttribute("aria-pressed", plan === k);
      b.append(el("b", "", t(a)), el("span", "", t(d)));
      b.onclick = () => {
        plan = k;
        cur = Store.getLast().plan === k ? Store.getLast().day : 1;
        go(cur);
      };
      plans.appendChild(b);
    });
    const n = Store.doneCount(lang, plan),
      tot = list().length,
      sum = el("div", "pl-sum"),
      m = el("div", "ng-meter"),
      i = el("i");
    i.style.width = (n / tot) * 100 + "%";
    m.appendChild(i);
    const pb = el("b", "", t("p.progress", { a: n, b: tot }));
    pb.dataset.s = n + "/" + tot;   /* mobile: chỉ hiện "0/30" (css/m-plan-v3.css), cả câu vẫn cho trình đọc màn hình */
    sum.append(pb, m);
    bar.append(langs, plans, sum);
    return bar;
  }
  function chips() {
    const c = el("div", "pl-chips");
    c.setAttribute("role", "group");
    c.setAttribute("aria-label", t("p.day", { n: "" }).trim());
    list().forEach((d) => {
      const done = Store.getDay(lang, plan, d.n).done,
        b = el("button", "pl-chip" + (d.n === cur ? " cur" : "") + (done ? " done" : ""), String(d.n));
      b.type = "button";
      b.setAttribute("aria-label", t("p.day", { n: d.n }) + ": " + L(d, "t", "te"));
      b.setAttribute("aria-current", d.n === cur ? "step" : "false");
      if (Keep.isLocked(kcx(), d.n)) b.classList.add("lock");
      b.onclick = () => Keep.allowed(kcx(), d.n) && go(d.n);
      c.appendChild(b);
    });
    return c;
  }
  /* icon SVG của từng bước (assets/icons/, sinh bởi scripts/ngoaingu/gen-icons.js) */
  const STEP_ICON = { s: "phrases", b: "puzzle", f: "pencil", r: "smalltalk", k: "speak" };
  const card = (num, title, doneKey, st) => {
    const c = el("section", "pl-card" + (st[doneKey] ? " ok" : "")),
      hd = el("div", "pl-h"),
      ic = el("span", "pl-ic");
    ic.append(icon(STEP_ICON[doneKey] || "phrases", 40), el("span", "pl-n", String(num)));
    hd.append(ic, el("h3", "", title));
    c.appendChild(hd);
    return c;
  };
  const sitBase = ui === "vi" ? "/ngoaingu/tinh-huong/" : "/en/ngoaingu/situations/";
  /* bước 4: chỉ tính xong khi điểm trung bình ≥ 40; thấp hơn thì cho làm lại; luôn gợi ý luyện thêm cùng chủ đề */
  function mountRp(r, d) {
    const box = el("div", "pl-rpbox rp-ctl"),
      go = el("button", "ng-btn go sp-go", t("p.rp.start"));
    go.type = "button";
    box.appendChild(go);
    r.appendChild(box);
    const result = (avg, again) => {
      const tail = el("div", "pl-rpmore");
      if (avg < 40) {
        tail.appendChild(el("p", "pb-msg", t("p.rp.low")));
        const b = el("button", "ng-btn go", t("p.rp.retry"));
        b.type = "button";
        b.onclick = again;
        tail.appendChild(b);
      }
      const tp = SIT_TOPIC[d.ic] || "smalltalk",
        a = el("a", "ng-link", t("p.rp.more"));
      a.href = sitBase + "#" + lang + "-" + SIT_FIRST[tp];
      tail.appendChild(a);
      return tail;
    };
    go.onclick = () =>
      openSitPop({
        s: { t: d.t, te: d.te, ic: d.ic, d: d.d },
        t,
        ui,
        lang,
        from: go,
        record: (avg) => {
          if (avg >= 40) mark(d, "r", Math.max(1, avg));
        },
        renderAfter: result,
        onClose: () => {},
      });
  }
  /* nơi đang chứa màn Ngày: mobile mở trong mFs (fsEl, nằm NGOÀI root) nên tìm thẻ/thanh bước/nút hoàn thành ở đó, không thì ở root */
  const host = () => (fsEl && fsEl.isConnected ? fsEl : root);
  const mark = (d, k, extra) => {
    const was = Store.getDay(lang, plan, d.n).st[k];
    Store.patchDay(lang, plan, d.n, (x) => {
      x.st[k] = extra || 1;
    });
    if (!was) {
      if (k === "s") Keep.quickCredit({ t, root });
      const ch = host().querySelector(".pl-steps");
      if (ch) ch.replaceWith(steps(d));
      const sec = host().querySelector('[data-step="' + k + '"]');
      if (sec) sec.classList.add("ok");
      const fin = host().querySelector(".pl-fin");
      if (fin) fin.replaceWith(finish(d));
    }
    /* xong Xây dựng câu / Điền từ: sau khi nút đổi sang ✓, cuộn mượt sang bước kế để người học thấy có chuyển động */
    const nxt = { b: "f", f: "r" }[k];
    if (nxt) setTimeout(() => { const n = host().querySelector('[data-step="' + nxt + '"]'); if (n) n.scrollIntoView({ behavior: "smooth", block: "start" }); }, 700);
  };
  /* cập nhật gọn sau khi đổi tiêu chí: không dựng lại cả ngày (giữ nguyên tiến trình các bài tập) */
  function refresh(d) {
    const day = Store.getDay(lang, plan, d.n);
    const ch = host().querySelector(".pl-steps");
    if (ch) ch.replaceWith(steps(d));
    const sec = host().querySelector('[data-step="k"]');
    if (sec) sec.classList.toggle("ok", !!day.st.k);
    const fin = host().querySelector(".pl-fin");
    if (fin) fin.replaceWith(finish(d));
  }
  function steps(d) {
    const st = Store.getDay(lang, plan, d.n).st,
      w = el("div", "pl-steps");
    w.setAttribute("role", "img");
    w.setAttribute("aria-label", Store.stepsDone({ st }) + "/5");
    STEPS.forEach((k) => w.appendChild(el("i", st[k] ? "on" : "")));
    return w;
  }
  function shorts(d, st) {
    const c = card(1, t("p.s1"), "s", st);
    c.dataset.step = "s";
    const ul = el("div", "pl-list"), rows = [], btns = [];
    d.s.forEach(([en, vi, rd]) => {
      const r = el("div", "pl-row"),
        b = el("button", "ng-ico pl-sp");
      b.type = "button";
      b.setAttribute("aria-label", t("hear"));
      b.appendChild(icon("speaker", 26));
      bindSpeak(b, en, lang, { get rate() { return slow ? 0.6 : 0.9; }, onNoVoice: () => (note.textContent = t("noVoice")), onstart: () => mark(d, "s") });
      const tx = el("div", "pl-tx"),
        e = el("b", "", en);
      e.lang = lang;
      tx.appendChild(e);
      if (lang !== "en" && showRead && rd) {
        const rl = el("small", "pl-rd", lang === "ja" ? rd + " · " + romaji(rd) : rd);
        tx.appendChild(rl);
      }
      if (showVi && ui === "vi") tx.appendChild(el("small", "", vi));
      r.append(b, tx);
      rows.push(r); btns.push(b);
      ul.appendChild(r);
    });
    const acts = el("div", "pl-acts"),
      all = el("button", "ng-btn go"),
      sl = el("button", "ng-btn" + (slow ? " on" : "")),
      vi = el("button", "ng-btn", t(showVi ? "p.hideVi" : "p.showVi")),   /* nhãn là hành động kế tiếp: đang hiện → "Ẩn nghĩa" */
      note = el("p", "ng-note");
    all.type = sl.type = vi.type = "button";
    sl.append(icon("g-speed", 20), el("span", "", t("p.slow")));
    all.append(icon("speaker", 22), el("span", "", t("p.listenAll")));
    playAll({ rows, btns, all, texts: d.s.map((x) => x[0]), lang, rate: () => (slow ? 0.6 : 0.9), onNoVoice: () => (note.textContent = t("noVoice")), onDone: () => mark(d, "s") });
    sl.onclick = () => {
      slow = !slow;
      sl.classList.toggle("on", slow);
      sl.setAttribute("aria-pressed", String(slow));
    };
    vi.onclick = () => {
      showVi = !showVi;
      draw();
    };
    acts.append(all, sl);
    if (ui === "vi") acts.appendChild(vi);
    if (lang !== "en") {
      const rdb = el("button", "ng-btn" + (showRead ? " on" : ""), t("readTog"));
      rdb.type = "button";
      rdb.onclick = () => {
        showRead = !showRead;
        draw(true);
      };
      acts.appendChild(rdb);
    }
    c.append(ul, acts, note);
    return c;
  }
  const task = (d, st) => taskCard({ t, L, el, icon, lang, plan, card, refresh, rec: recState }, d, st);
  function finish(d) {
    const day = Store.getDay(lang, plan, d.n),
      w = el("div", "pl-fin"),
      n = Store.stepsDone(day),
      b = el("button", "ng-btn go pl-finb" + (day.done ? " on" : ""));
    b.type = "button";
    if (day.done) {
      const sh = window.mFs && mFs.isMobile(); /* mobile: nút chung hàng với thanh bước nên nhãn ngắn */
      b.replaceChildren(icon("check", 18), document.createTextNode(" " + t(sh ? "p.finishedShort" : "p.finished")));
      b.setAttribute("aria-label", t("p.finished"));
      b.onclick = () => {
        Store.patchDay(lang, plan, d.n, (x) => (x.done = false));
        draw(true);
      };
    } else {
      b.textContent = t(window.mFs && mFs.isMobile() ? "p.finishShort" : "p.finish");
      b.setAttribute("aria-label", t("p.finish"));
      b.disabled = n < 5;
      if (n < 5) {
        const miss = STEPS.filter((k) => !day.st[k]).map((k) => t("p.s" + (STEPS.indexOf(k) + 1)));
        w.appendChild(el("p", "ng-hint", t("p.missing", { x: miss.join(", ") })));
      }
      b.onclick = () => {
        let first = false;
        Store.patchDay(lang, plan, d.n, (x) => {
          if (!x.xp) {
            x.xp = 1;
            first = true;
          }
          x.done = true;
        });
        if (first) Store.bonus(plan === "seven" ? 25 : 20);
        draw(true);
        if (first) Keep.afterFinish({ t, lang, plan, list: list(), root });
        if (typeof window.__plpop === "function") window.__plpop();
      };
    }
    w.appendChild(b);
    return w;
  }
  function dayView(d) {
    const day = Store.getDay(lang, plan, d.n),
      st = day.st,
      v = el("div", "pl-day");
    const hero = el("div", "pl-hero");
    hero.appendChild(icon(d.ic, 64, "pl-ic"));
    const tx = el("div", "pl-ht");
    tx.append(el("small", "", t("p.day", { n: d.n })), el("h2", "", L(d, "t", "te")), el("p", "", t("p.goal") + ": " + L(d, "g", "ge")));
    hero.append(tx, steps(d));
    v.appendChild(hero);
    v.appendChild(shorts(d, st));
    const vl = vocabLink(d, lang, ui, t); /* mở từ vựng cùng chủ đề của ngày */
    if (vl) v.appendChild(vl);
    const b = card(2, t("p.s2"), "b", st);
    b.dataset.step = "b";
    b.appendChild(el("p", "pl-hint", t("p.build.hint")));
    const minTok = lang === "en" ? 3 : 2,
      pick = d.s
        .map((x) => ({ en: x[0], vi: x[1], tk: x[3] || x[0].split(" ") }))
        .filter((x) => x.tk.length >= minTok)
        .slice(0, 3);
    b.appendChild(builder(pick, t, ui, lang, (sc) => mark(d, "b", Math.max(1, sc))));
    v.appendChild(b);
    const f = card(3, t("p.s3"), "f", st);
    f.dataset.step = "f";
    f.appendChild(el("p", "pl-hint", t("p.fill.hint")));
    f.appendChild(filler(d.f, d.f.map((x) => x[2]).concat(d.w), t, ui, lang, (sc) => mark(d, "f", Math.max(1, sc))));
    v.appendChild(f);
    const tc = tenseCard(d.n, lang, t, ui); /* tuỳ chọn: luyện thì của ngày (không tính điểm) */
    if (tc) v.appendChild(tc);
    const r = card(4, t("p.s4"), "r", st);
    r.dataset.step = "r";
    mountRp(r, d);
    v.appendChild(r);
    v.appendChild(task(d, st));
    v.appendChild(finish(d));
    const nav = el("div", "pl-nav"),
      pv = el("button", "ng-btn", t("p.prev")),
      nx = el("button", "ng-btn go", t("p.nextday"));
    pv.type = nx.type = "button";
    pv.dataset.ic = "prev"; /* icon của hàng trong menu ⋯ (js/m-fs-more.js) */
    nx.dataset.ic = "next";
    pv.disabled = cur <= 1;
    nx.disabled = cur >= list().length;
    pv.onclick = () => go(cur - 1);
    nx.onclick = () => Keep.allowed(kcx(), cur + 1) && go(cur + 1);
    nav.append(pv, nx);
    v.appendChild(nav);
    return v;
  }
  let fs = false, /* mobile: ngày đang mở bằng mFs (toàn màn hình) */
    fsEl = null;
  function draw(keepScroll) {
    clamp();
    const y = window.scrollY,
      mob = window.mFs && mFs.isMobile(),
      d = list()[cur - 1],
      kc = { t, T, ui, lang, plan, list: list(), go, root },
      all = Store.doneCount(lang, plan) >= list().length;
    if (mob && fs && mFs.isOpen() && fsEl) {
      /* đang mở: chỉ dựng lại nội dung ngày trong màn mFs (giữ vị trí cuộn bên trong) */
      const bd = fsEl.parentNode,
        st = bd ? bd.scrollTop : 0,
        nd = dayView(d),
        ti = document.querySelector(".m-fs-title");
      fsEl.replaceWith(nd);
      if (bd) bd.scrollTop = st;
      if (ti) ti.textContent = t("p.day", { n: cur }) + ": " + L(d, "t", "te");
      fsEl = nd;
      fsMore(nd.querySelector(".pl-nav")); /* ngày trước / sau → nút ⋯ */
      return;
    }
    fsEl = null;
    const day = !mob || fs ? [dayView(d)] : [];
    root.replaceChildren(topBar(), Keep.today(kc), Keep.milestones(kc), ...(all ? [Keep.doneCard(kc)] : []), chips(), Keep.review({ ...kc, cur }), Keep.remind(kc), ...day);
    const c = root.querySelector(".pl-chip.cur");
    if (c && c.scrollIntoView) c.scrollIntoView({ inline: "center", block: "nearest" });
    if (mob && fs) {
      fsEl = day[0];
      mFs.open(fsEl, { title: t("p.day", { n: cur }) + ": " + L(d, "t", "te"), onClose: () => ((fs = false), (fsEl = null), draw(true)) });
      fsMore(fsEl.querySelector(".pl-nav"));
    } else if (keepScroll) window.scrollTo(0, y);
  }
  function go(n) {
    cur = n;
    clamp();
    Store.setLast(plan, cur);
    try {
      if (window.speechSynthesis) speechSynthesis.cancel();
      history.replaceState(null, "", "#" + (lang === "en" ? "" : lang + "-") + (plan === "seven" ? 7 : 30) + "-" + cur);
    } catch (e) {}
    if (window.mFs && mFs.isMobile()) fs = true;
    draw();
    if (!(window.mFs && mFs.isMobile())) root.scrollIntoView({ block: "start" });
  }
  clamp();
  draw();
  /* đổi #7-3 / #30-12 trên cùng trang (ví dụ bấm từ thẻ giới thiệu) thì chuyển ngày tương ứng */
  addEventListener("hashchange", async () => {
    const m = /^#(?:(en|ja|ko)-)?(7|30)-(\d+)$/.exec(location.hash);
    if (!m) return;
    const l = m[1] || lang;
    if (l !== lang) {
      try {
        DATA = await load(l);
      } catch (e) {
        return;
      }
      lang = l;
    }
    plan = m[2] === "7" ? "seven" : "thirty";
    go(+m[3]);
  });
  return { go };
}
