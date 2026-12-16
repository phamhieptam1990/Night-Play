/* Vẽ khu luyện tập từ trạng thái engine: tab ngôn ngữ + XP/chuỗi ngày, chọn tình huống, khung chat + thanh soạn tin, phản hồi, kết thúc.
   Chữ lấy từ i18n theo data-lang; icon là SVG 3D mềm (js/icons.js). */
import { setFullscreen } from "./fs-convo.js";
import * as Speech from "./speech.js";
import * as Progress from "./progress.js";
import { romaji } from "./lang-rules/ja.js";
import { el, ring, stars, diff, confetti, avatar } from "./ui-parts.js";
import { icon } from "../icons.js";
import { bindSpeak } from "../ui/speak-btn.js";
import { loader } from "../loader.js";
import { rebuild } from "../hold-height.js";
import { focusTo } from "../focus-to.js";
import { tuneInput } from "../kbd-attrs.js";
const LANGS = [
  ["en", "English"],
  ["ja", "日本語"],
  ["ko", "한국어"],
];
export function mount(root, E, T, titles, ui) {
  const t = (k, v) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
  const S = E.state;
  let showRead = true,
    prevPhase = "",
    prevKey = "",
    prevHint = false,
    stopMic = null,
    micState = "",
    notice = "",
    lastGain = 0,
    hintOpen = false;
  const ttl = (id) => (titles[id] || {})[ui] || id;
  const noVoice = () => {
    notice = t("noVoice");
    render();
  };
  const hearBtn = (cls, label, text, ...kids) => {
    const b = btn(cls, label, null, ...kids);
    bindSpeak(b, text, S.lang, { onNoVoice: noVoice });
    return b;
  };
  const btn = (cls, label, onclick, ...kids) => {
    const b = el("button", cls);
    b.type = "button";
    kids.forEach((k) => b.append(k));
    if (label) b.setAttribute("aria-label", label);
    b.onclick = onclick;
    return b;
  };
  function head() {
    const h = el("div", "ng-head"),
      tabs = el("div", "ng-tabs");
    tabs.setAttribute("role", "tablist");
    LANGS.forEach(([l, n]) => {
      const b = el("button", "ng-tab" + (S.lang === l ? " on" : ""), n);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", S.lang === l);
      b.lang = l;
      b.onclick = () => E.setLang(l);
      tabs.appendChild(b);
    });
    const st = Progress.stats(),
      pill = el("div", "ng-pill");
    pill.title = t("statsTip");
    pill.setAttribute("aria-label", t("statsTip") + ": " + st.streak + " / " + st.xp);
    [
      ["fire", st.streak],
      ["bolt", st.xp],
    ].forEach(([ic, v]) => {
      const s = el("span", "ng-stat");
      s.append(icon(ic, 22), el("b", "", String(v)));
      pill.appendChild(s);
    });
    h.append(tabs, pill);
    return h;
  }
  function pick() {
    const w = el("div", "ng-pick");
    if (!S.data) {
      w.appendChild(loader(t("loading")));
      return w;
    }
    let tot = 0,
      got = 0;
    S.data.situations.forEach((s) => {
      tot += s.items.length;
      got += Progress.doneCount(S.lang, s.id);
    });
    const sum = el("div", "ng-sum");
    sum.appendChild(el("b", "", t("pickSit")));
    sum.appendChild(el("small", "", t("lvl", { l: S.data.level, a: got, b: tot })));
    const bar = el("div", "ng-meter"),
      i = el("i");
    i.style.width = (got / tot) * 100 + "%";
    bar.appendChild(i);
    sum.appendChild(bar);
    w.appendChild(sum);
    const g = el("div", "ng-sitgrid");
    S.data.situations.forEach((s) => {
      const d = Progress.doneCount(S.lang, s.id),
        sc = Progress.starsFor(S.lang, s.id),
        b = el("button", "ng-chip" + (d >= s.items.length ? " ok" : ""));
      b.type = "button";
      b.appendChild(icon(s.id, 44, "ng-ci"));
      const tx = el("span", "ng-ct");
      tx.appendChild(el("b", "", ttl(s.id)));
      const pr = el("span", "ng-cp"),
        pb = el("span", "ng-cbar"),
        pi = el("i");
      pi.style.width = Math.round((d / s.items.length) * 100) + "%";
      pb.appendChild(pi);
      pr.append(stars(sc >= 7 ? 3 : sc >= 4 ? 2 : sc >= 1 ? 1 : 0), el("small", "", d + "/" + s.items.length));
      tx.append(pr, pb);
      b.appendChild(tx);
      b.onclick = () => E.pickSituation(s.id, d >= s.items.length ? 0 : d);
      g.appendChild(b);
    });
    w.appendChild(g);
    return w;
  }
  function textBlock(txt, lang, reading, tr) {
    const b = el("div", "ng-text"),
      m = el("div", "ng-main", txt);
    m.lang = lang;
    b.appendChild(m);
    if (reading && showRead && lang !== "en") b.appendChild(el("div", "ng-read", lang === "ja" ? reading + "\n" + romaji(reading) : reading));
    if (tr) b.appendChild(el("div", "ng-tr", tr));
    return b;
  }
  function steps() {
    const d = el("div", "ng-steps");
    const n = S.data.situations.find((x) => x.id === S.sit).items.length;
    d.setAttribute("aria-label", S.idx + 1 + "/" + n);
    for (let i = 0; i < n; i++) d.appendChild(el("i", i < S.idx ? "done" : i === S.idx ? "cur" : ""));
    return d;
  }
  function toolbar() {
    const r = el("div", "ng-bar-top"),
      mid = el("div", "ng-crumb"),
      line = el("div", "ng-crumb-t");
    line.append(icon(S.sit, 26), el("b", "", ttl(S.sit)));
    mid.append(line, steps());
    r.append(
      btn("ng-round ghost", t("back"), () => E.backToPick(), el("span", "", "←")),
      mid,
    );
    if (S.lang !== "en") {
      const tg = btn(
        "ng-toggle" + (showRead ? " on" : ""),
        "",
        () => {
          showRead = !showRead;
          render();
        },
        el("span", "ng-knob"),
        el("span", "", t("readTog")),
      );
      tg.setAttribute("aria-pressed", showRead);
      r.appendChild(tg);
    }
    return r;
  }
  function bubble(it) {
    const row = el("div", "ng-row"),
      c = el("div", "ng-bubble");
    row.appendChild(avatar());
    c.appendChild(el("small", "", t("theySay")));
    c.appendChild(textBlock(it.p, S.lang, "", ui === "vi" ? it.pvi : it.pen));
    const h = hearBtn("ng-ico", t("hear"), it.p, icon("speaker", 26));
    c.appendChild(h);
    row.appendChild(c);
    return row;
  }
  function startMic() {
    if (micState === "on") {
      stopMic && stopMic();
      return;
    }
    micState = "on";
    notice = t("listening");
    render();
    stopMic = Speech.listen(S.lang, {
      onText: (x) => {
        micState = "";
        notice = "";
        E.answer(x, "voice");
      },
      onEnd: (got) => {
        if (!got && micState === "on") {
          micState = "";
          notice = t("nospeech");
          render();
        }
        micState = "";
      },
      onError: (c) => {
        micState = "";
        notice = c === "denied" ? t("micDenied") : c === "unsupported" ? t("noMic") : t("nospeech");
        render();
      },
    });
  }
  /* thanh soạn tin: ô gõ + micro tròn + gửi; dưới là dòng trạng thái và nút gợi ý */
  function answer(it) {
    const w = el("div", "ng-comp"),
      f = el("form", "ng-form"),
      inp = el("input", "ng-input");
    inp.type = "text";
    inp.lang = S.lang;
    tuneInput(inp, "chat", S.lang);
    inp.placeholder = t("typeHere");
    inp.setAttribute("aria-label", t("typeHere"));
    let comp = false;
    inp.addEventListener("compositionstart", () => {
      comp = true;
    });
    inp.addEventListener("compositionend", () => {
      comp = false;
    });
    const canMic = Speech.canListen(),
      mic = btn("ng-round mic" + (micState === "on" ? " rec" : ""), micState === "on" ? t("micStop") : t("mic"), startMic, icon("mic", 28)),
      send = el("button", "ng-round send");
    mic.disabled = !canMic;
    if (!canMic) mic.title = t("noMic");
    send.type = "submit";
    send.setAttribute("aria-label", t("send"));
    send.appendChild(el("span", "", "➤"));
    f.append(inp, mic, send);
    f.onsubmit = (e) => {
      e.preventDefault();
      if (comp) return;
      const v = inp.value.trim();
      if (v) E.answer(v, "type");
    };
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (comp || e.isComposing)) e.preventDefault();
    });
    w.appendChild(f);
    const info = el("div", "ng-comp-info");
    const status = el(
      "span",
      "ng-status" + (micState === "on" ? " rec" : notice ? " warn" : ""),
      micState === "on" ? t("listening") : notice || (canMic ? t("composerHint") : t("noMic")),
    );
    status.setAttribute("role", "status");
    const hb = btn(
      "ng-link",
      "",
      () => {
        hintOpen = !hintOpen;
        render();
      },
      el("span", "", hintOpen ? t("hintHide") : t("hintBtn")),
    );
    hb.setAttribute("aria-expanded", hintOpen);
    info.append(status, hb);
    w.appendChild(info);
    if (hintOpen) {
      const hx = el("div", "ng-hintbox");
      hx.appendChild(el("small", "", t("hintBtn")));
      const m = el("div", "ng-main", it.a);
      m.lang = S.lang;
      hx.appendChild(m);
      if (S.lang !== "en" && it.r) hx.appendChild(el("div", "ng-read", S.lang === "ja" ? it.r + "\n" + romaji(it.r) : it.r));
      hx.appendChild(el("div", "ng-tr", ui === "vi" ? it.avi : it.aen));
      w.appendChild(hx);
    }
    setTimeout(() => {
      if (!micState && !matchMedia("(pointer:coarse)").matches) inp.focus({ preventScroll: true });
    }, 0);
    return w;
  }
  function bar(label, v) {
    const d = el("div", "ng-bar");
    d.appendChild(el("span", "", label));
    const i = el("i");
    i.style.setProperty("--v", (v == null ? 0 : v) + "%");
    d.appendChild(i);
    d.appendChild(el("b", "", v == null ? "—" : String(v)));
    return d;
  }
  function feedback(it) {
    const r = S.result,
      w = el("div", "ng-fb"),
      me = el("div", "ng-row me"),
      b = el("div", "ng-bubble me");
    b.appendChild(el("small", "", t("youSaid")));
    const q = el("div", "ng-main", S.said);
    q.lang = S.lang;
    b.appendChild(q);
    me.appendChild(b);
    w.appendChild(me);
    const top = el("div", "ng-score");
    top.appendChild(ring(r.best || 0, t("overall")));
    const side = el("div", "ng-side");
    side.appendChild(stars(Progress.starsOf(r.best || 0), true));
    if (lastGain) side.appendChild(el("span", "ng-xp", t("xpGain", { n: lastGain })));
    side.appendChild(el("span", "ng-verdict", t("verdict." + (r.best >= 90 ? "a" : r.best >= 75 ? "b" : r.best >= 60 ? "c" : "d"))));
    top.appendChild(side);
    w.appendChild(top);
    const bars = el("div", "ng-bars2");
    bars.appendChild(bar(t("flu"), r.fluency));
    bars.appendChild(bar(t("gra"), r.grammar));
    bars.appendChild(bar(t("pro"), r.pronunciation));
    w.appendChild(bars);
    const m = el("div", "ng-model");
    const mh = el("div", "ng-mh");
    mh.append(el("b", "", t("model")), el("small", "", t("diffLegend")));
    m.appendChild(mh);
    m.appendChild(diff(r.target || it.a, S.said, S.lang, it.r)); /* tô màu theo ĐÚNG câu mẫu đã dùng để chấm (có thể là bản thay thế) */
    if (it.r && S.lang !== "en") m.appendChild(el("div", "ng-read", S.lang === "ja" ? it.r + "\n" + romaji(it.r) : it.r));
    m.appendChild(el("div", "ng-tr", ui === "vi" ? it.avi : it.aen));
    w.appendChild(m);
    const tips = el("ul", "ng-tips");
    r.tips.forEach((x) => tips.appendChild(el("li", "", t("tip." + x.code, x))));
    w.appendChild(tips);
    w.appendChild(el("p", "ng-est", t("est")));
    const row = el("div", "ng-actions");
    row.append(
      hearBtn("ng-btn hear", t("hearModel"), it.a, icon("speaker", 22), el("span", "", t("hearModel"))),
      btn("ng-btn", "", () => E.retry(), el("span", "", "↺ " + t("retry"))),
      btn("ng-btn go", "", () => E.next(), el("span", "", t("next") + " →")),
    );
    w.appendChild(row);
    if (notice) w.appendChild(el("p", "ng-note", notice));
    if ((r.best || 0) >= 90) setTimeout(() => confetti(root), 50);
    return w;
  }
  function done() {
    const w = el("div", "ng-done"),
      sid = S.sit,
      s = Progress.get(S.lang, sid),
      tot = Object.keys(s.best).reduce((a, k) => a + Progress.starsOf(s.best[k]), 0),
      cnt = S.data.situations.find((x) => x.id === sid).items.length;
    w.appendChild(icon("trophy", 84, "ng-trophy"));
    w.appendChild(el("h3", "", t("doneTitle")));
    w.appendChild(el("p", "", t("doneText", { n: ttl(sid), c: cnt })));
    w.appendChild(stars(tot >= cnt * 2.3 ? 3 : tot >= cnt * 1.3 ? 2 : 1, true));
    w.appendChild(el("p", "ng-hint", t("doneStars", { n: tot, m: cnt * 3 })));
    const row = el("div", "ng-actions");
    row.append(
      btn("ng-btn", "", () => E.pickSituation(sid, 0), el("span", "", "↺ " + t("again"))),
      btn("ng-btn go", "", () => E.backToPick(), el("span", "", t("another"))),
    );
    w.appendChild(row);
    setTimeout(() => confetti(root), 50);
    return w;
  }
  function render() {
    /* đang tải dữ liệu (đổi tiếng) thì giữ chiều cao khung, tránh trang co ngắn rồi nhảy lên đầu */
    rebuild(root, draw, !S.data);
  }
  function draw() {
    root.replaceChildren(head());
    const convo = !(S.phase === "pick-situation" || !S.sit || S.phase === "done");
    setFullscreen(root, convo, () => E.backToPick());   // điện thoại: toàn màn hình; máy tính: hộp giữa màn hình + nền mờ
    if (S.phase === "pick-situation" || !S.sit) {
      root.appendChild(pick());
      return;
    }
    if (S.phase === "done") {
      root.appendChild(done());
      return;
    }
    const it = E.item();
    if (!it) return;
    const chat = el("div", "ng-chat");
    chat.appendChild(toolbar());
    chat.appendChild(bubble(it));
    root.appendChild(chat);
    root.appendChild(S.phase === "feedback" ? feedback(it) : answer(it));
    /* Thử lại / Câu kế: đưa hộp thoại (câu của người đối diện + ô trả lời) lên đầu khung nhìn, vì nút vừa bấm nằm sâu trong khối nhận xét dài */
    const key = S.sit + ":" + S.idx;
    if (S.phase === "answer" && (prevPhase === "feedback" || (prevKey && prevKey !== key))) scrollToChat(chat);
    /* bấm nút xong thì nhìn thẳng vào chỗ vừa đổi: kết quả chấm / khung gợi ý */
    if (S.phase === "feedback" && prevPhase !== "feedback") {
      /* màn rộng: giữ nguyên vị trí trang (khung đủ chỗ, không tự cuộn); điện thoại: đưa kết quả lên đầu khung nhìn */
      if (!matchMedia("(min-width: 900px)").matches) focusTo(root.querySelector(".ng-fb"), "start");
    }
    if (hintOpen && !prevHint) focusTo(root.querySelector(".ng-hintbox"), "nearest");
    prevHint = hintOpen;
    prevPhase = S.phase;
    prevKey = key;
  }
  function scrollToChat(chat) {
    requestAnimationFrame(() => {
      const hd = document.querySelector("header.top"),
        off = hd && getComputedStyle(hd).position !== "static" ? hd.getBoundingClientRect().height : 0,
        top0 = chat.getBoundingClientRect().top;
      if (top0 >= off && top0 < innerHeight * 0.45) return; /* đã thấy đầu khung chat: không cuộn thêm */
      const y = top0 + scrollY - off - 12,
        reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
    });
  }
  E.on(() => {
    lastGain = S.phase === "feedback" ? S.gain || 0 : 0;
    notice = micState === "on" ? notice : "";
    hintOpen = S.phase === "answer" ? hintOpen : false;
    render();
  });
  render();
  return { render };
}
