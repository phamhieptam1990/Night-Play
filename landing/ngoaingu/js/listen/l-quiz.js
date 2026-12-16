/* Quiz sau bài nghe (mc | tf | fill, hợp đồng plan mục 1) + màn kết quả có lời thoại tô câu liên quan. Chọn đáp án là chấm ngay, hiện ✓/✗ bằng chữ + dấu. */
import { el, btn, svg, bar, pickLoc } from "./l-ui.js";
import { lineList } from "./l-lesson.js";
import * as A from "./l-audio.js";
const STOP = new Set("the a an is are was were to of in on at and or for with that this it he she they we you i my your his her our their be do does did have has had not no yes".split(" "));
const toks = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
const ansText = (it) => (it.kind === "fill" ? String(it.a) : (it.choices || [])[it.a]);
/* câu thoại liên quan tới câu hỏi: item.line (nếu bài có ghi) hoặc câu trùng nhiều từ khoá nhất với đáp án + câu hỏi */
export function relLine(it, lines) {
  if (Number.isInteger(it.line) && lines[it.line]) return it.line;
  const a = new Set(toks(it.kind === "tf" ? "" : ansText(it))), q = new Set(toks(typeof it.q === "string" ? it.q : (it.q && it.q.en) || "").concat(toks(it.t)));
  let best = -1, bs = 0;
  lines.forEach((ln, i) => { const w = toks(ln.t); const s = w.reduce((x, y) => x + (a.has(y) ? 3 : 0) + (q.has(y) ? 1 : 0), 0); if (s > bs) { bs = s; best = i; } });
  return best;
}
export function quizView(c) {
  const { L, t, ui } = c, Q = L.quiz, root = el("div", "lp-view lp-quiz"), res = [];
  let i = 0;
  const acts = el("div", "lp-actrow"), next = btn("lp-b pri", "next", t("next"));
  acts.append(next);
  function show() {
    const it = Q[i], last = i === Q.length - 1, card = el("section", "lp-card lp-qcard"), h = el("div", "lp-qh"), hear = btn("lp-hear", "play", t("hear"));
    h.append(el("b", "", t("q", { n: i + 1, m: Q.length })), hear);
    hear.onclick = () => A.playLines(L.text, { btn: hear, speed: () => c.speed, onNoVoice: () => {} });
    const q = el("p", "lp-qt", pickLoc(it.q, ui));
    card.append(h, bar(i + 1, Q.length), q);
    if (it.kind === "fill" && it.t) { const g = el("p", "lp-gap"); g.lang = "en"; g.textContent = it.t.replace("___", "＿＿＿"); card.append(g); }
    const list = el("div", "lp-chs"), fb = el("div", "lp-fb"), bs = [];
    list.setAttribute("role", "group");
    fb.setAttribute("role", "status");
    (it.choices || []).forEach((ch, k) => {
      const b = el("button", "lp-ch"), tx = el("span", "lp-chtx", String(ch)), mk = el("span", "lp-mk");
      b.type = "button"; tx.lang = "en"; b.append(tx, mk);
      b.onclick = () => pick(k);
      bs.push(b); list.append(b);
    });
    next.disabled = true; next.querySelector("span").textContent = last ? t("seeResult") : t("next");
    function pick(k) {
      if (res[i]) return;
      const good = it.kind === "fill" ? String(ch(k)) === String(it.a) : k === it.a;
      res[i] = { k, good };
      bs.forEach((b, j) => {
        b.disabled = true;
        const isA = it.kind === "fill" ? String(ch(j)) === String(it.a) : j === it.a;
        if (isA) { b.classList.add("right"); b.querySelector(".lp-mk").textContent = "✓"; b.setAttribute("aria-label", ch(j) + ": " + t("right")); }
        else if (j === k) { b.classList.add("wrong"); b.querySelector(".lp-mk").textContent = "✗"; b.setAttribute("aria-label", ch(j) + ": " + t("wrong")); }
      });
      fb.className = "lp-fb " + (good ? "ok" : "bad");
      fb.append(el("b", "", (good ? "✓ " : "✗ ") + t(good ? "right" : "wrong")));
      if (!good) fb.append(el("span", "", " · " + t("answerIs", { a: it.kind === "fill" ? it.a : it.choices[it.a] })));
      if (it.why) fb.append(el("p", "lp-why", pickLoc(it.why, ui)));
      next.disabled = false; next.focus({ preventScroll: true });
    }
    const ch = (k) => it.choices[k];
    card.append(list, fb);
    root.replaceChildren(card);
    next.onclick = () => (last ? finish() : (i++, show()));
    c.setActs([acts]);
  }
  function finish() {
    A.stop();
    const n = res.filter((r) => r.good).length, score = Math.round((100 * n) / Q.length);
    c.save({ score });
    const r = resultView(c, res, n);
    root.replaceChildren(r.node); c.setActs(r.acts);
    root.scrollIntoView && window.scrollTo(0, 0);
  }
  show();
  return { node: root, acts: [acts] };
}
export function resultView(c, res, n) {
  const { L, t, ui } = c, Q = L.quiz, w = el("div", "lp-res"), card = el("section", "lp-card lp-score"), msg = n === Q.length ? "great" : n >= Math.ceil(Q.length / 2) ? "good" : "tryMore";
  const big = el("p", "lp-big"); big.append(el("b", "", n + "/" + Q.length), el("span", "", t("score", { n, m: Q.length }).replace(/^\d+\/\d+\s*/, "")));
  big.setAttribute("aria-label", t("score", { n, m: Q.length }));
  const cta = el("div", "lp-actrow lp-cta"), again = btn("lp-b sec", "replay", t("again")), dict = btn("lp-b sec", "pen", t("dictate"));
  again.onclick = () => c.go("quiz"); dict.onclick = () => c.go("dict");
  cta.append(again, dict);
  card.append(el("h3", "lp-h", t("result")), big, el("p", "lp-sub", t(msg)), cta);
  const ans = el("section", "lp-card lp-ans"), mark = {};
  ans.append(el("h3", "lp-h", t("yourAnswers")));
  Q.forEach((it, k) => {
    const r = el("p", "lp-arow " + (res[k].good ? "ok" : "bad")), li = relLine(it, L.text);
    r.append(el("span", "lp-mk2", res[k].good ? "✓" : "✗"), el("span", "lp-atx", pickLoc(it.q, ui) + (res[k].good ? "" : " — " + t("answerIs",
      { a: it.kind === "fill" ? it.a : it.choices[it.a] }))));
    ans.append(r);
    if (li >= 0) mark[li] = (mark[li] ? mark[li] + " " : "") + "Q" + (k + 1);
  });
  const tcard = el("section", "lp-card lp-tcard"), lines = lineList(L, { mark, onPick: (i) => A.say(L.text[i].t, { speed: c.speed, who: L.text[i].who, onNoVoice: () => {} }) });
  tcard.append(el("h3", "lp-h", t("transcript")));
  [...lines.children].forEach((r, i) => r.classList.toggle("rel", !!mark[i]));
  tcard.append(lines);
  w.append(card, ans, tcard);
  const row = el("div", "lp-actrow"), nxt = btn("lp-b pri", "next", c.hasNext ? t("nextLesson") : t("toList"));
  nxt.onclick = () => (c.hasNext ? c.nextLesson() : c.toList());
  row.append(nxt);
  return { node: w, acts: [row] };
}
