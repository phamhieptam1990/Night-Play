/* Quiz sau bài đọc (mc | tf) + màn kết quả có giải thích why. Chọn đáp án là chấm ngay, hiện ✓/✗ bằng chữ + dấu (không chỉ màu). Dùng khung chữ lp-* của Luyện nghe. */
import { el, btn, bar, pickLoc } from "../listen/l-ui.js";
const label = (it, k, t) => { const c = String(it.choices[k]); return it.kind === "tf" && /^true$/i.test(c) ? t("T") : it.kind === "tf" && /^false$/i.test(c) ? t("F") : c; };
export function quizView(c) {
  const { L, t, ui } = c, Q = L.quiz, root = el("div", "lp-view lp-quiz"), res = [];
  let i = 0, peekOn = false;
  const acts = el("div", "lp-actrow"), next = btn("lp-b pri", "next", t("next"));
  acts.append(next);
  function show() {
    peekOn = false;
    const it = Q[i], last = i === Q.length - 1, card = el("section", "lp-card lp-qcard"), h = el("div", "lp-qh"), pk = btn("lp-hear", "eye", t(peekOn ? "unpeek" : "peek"));
    const pbox = el("div", "rd-peek");
    const paintPeek = () => { pbox.hidden = !peekOn; pk.querySelector("span").textContent = t(peekOn ? "unpeek" : "peek"); pk.setAttribute("aria-pressed", String(peekOn)); };
    pbox.append(c.passage());
    pk.onclick = () => { peekOn = !peekOn; paintPeek(); };
    h.append(el("b", "", t("q", { n: i + 1, m: Q.length })), pk);
    card.append(h, bar(i + 1, Q.length), pbox, el("p", "lp-qt", pickLoc(it.q, ui)));
    paintPeek();
    const list = el("div", "lp-chs"), fb = el("div", "lp-fb"), bs = [];
    list.setAttribute("role", "group"); fb.setAttribute("role", "status");
    it.choices.forEach((_, k) => {
      const b = el("button", "lp-ch"), tx = el("span", "lp-chtx", label(it, k, t)), mk = el("span", "lp-mk");
      b.type = "button"; tx.lang = it.kind === "tf" ? ui : "en"; b.append(tx, mk);
      b.onclick = () => pick(k);
      bs.push(b); list.append(b);
    });
    next.disabled = true; next.querySelector("span").textContent = last ? t("seeResult") : t("next");
    function pick(k) {
      if (res[i]) return;
      const good = k === it.a;
      res[i] = { k, good };
      bs.forEach((b, j) => {
        b.disabled = true;
        const m = b.querySelector(".lp-mk");
        if (j === it.a) { b.classList.add("right"); m.textContent = "✓"; b.setAttribute("aria-label", label(it, j, t) + ": " + t("right")); }
        else if (j === k) { b.classList.add("wrong"); m.textContent = "✗"; b.setAttribute("aria-label", label(it, j, t) + ": " + t("wrong")); }
      });
      fb.className = "lp-fb " + (good ? "ok" : "bad");
      fb.append(el("b", "", (good ? "✓ " : "✗ ") + t(good ? "right" : "wrong")));
      if (!good) fb.append(el("span", "", " · " + t("answerIs", { a: label(it, it.a, t) })));
      if (it.why) fb.append(el("p", "lp-why", pickLoc(it.why, ui)));
      next.disabled = false; next.focus({ preventScroll: true });
    }
    card.append(list, fb);
    root.replaceChildren(card);
    next.onclick = () => (last ? finish() : (i++, show()));
    c.setActs([acts]);
  }
  function finish() {
    const n = res.filter((r) => r.good).length, score = Math.round((100 * n) / Q.length);
    c.save({ score, ...(c.wpm ? { wpm: c.wpm } : {}) });
    const r = resultView(c, res, n);
    root.replaceChildren(r.node); c.setActs(r.acts);
    window.scrollTo(0, 0);
  }
  show();
  return { node: root, acts: [acts] };
}
function resultView(c, res, n) {
  const { L, t, ui } = c, Q = L.quiz, w = el("div", "lp-res"), card = el("section", "lp-card lp-score");
  const msg = n === Q.length ? "great" : n >= Math.ceil(Q.length / 2) ? "good" : "tryMore", big = el("p", "lp-big");
  big.append(el("b", "", n + "/" + Q.length), el("span", "", t("score", { n, m: Q.length }).replace(/^\d+\/\d+\s*/, "")));
  big.setAttribute("aria-label", t("score", { n, m: Q.length }));
  card.append(el("h3", "lp-h", t("result")), big, el("p", "lp-sub", t(msg)));
  if (c.wpm) card.append(el("p", "lp-sub rd-wpm", "⏱ " + t("wpmNow", { n: c.wpm })));
  const ans = el("section", "lp-card lp-ans");
  ans.append(el("h3", "lp-h", t("yourAnswers")));
  Q.forEach((it, k) => {
    const r = el("div", "lp-arow rd-arow " + (res[k].good ? "ok" : "bad")), tx = el("div", "lp-atx");
    tx.append(el("b", "", pickLoc(it.q, ui)));
    if (!res[k].good) tx.append(el("span", "rd-yours", t("answerIs", { a: label(it, it.a, t) })));
    if (it.why) tx.append(el("span", "lp-why", pickLoc(it.why, ui)));
    r.append(el("span", "lp-mk2", res[k].good ? "✓" : "✗"), tx);
    ans.append(r);
  });
  ans.append(el("p", "lp-lg", t("legend")));
  const cta = el("div", "lp-actrow lp-cta"), rr = btn("lp-b sec", "list", t("reread")), ag = btn("lp-b sec", "replay", t("again"));
  rr.onclick = () => c.go("read"); ag.onclick = () => c.go("quiz");
  cta.append(ag, rr);
  card.append(cta);
  w.append(card, ans);
  const row = el("div", "lp-actrow"), nx = btn("lp-b pri", "next", c.hasNext ? t("nextRead") : t("toList"));
  nx.onclick = () => (c.hasNext ? c.nextLesson() : c.toList());
  row.append(nx);
  return { node: w, acts: [row] };
}
