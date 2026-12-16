/* Màn kết quả (cấp CEFR ước lượng + 4 thanh kỹ năng có nhãn số) và màn xem lại đáp án (✓/✗ + giải thích). */
import { el, btn, svg, pickLoc } from "./p-ui.js";
import { LEVELS, SKILLS, PASS, pct } from "./p-logic.js";
import { skName } from "./p-views.js";
import * as A from "../listen/l-audio.js";
export function resultView(c) {
  const { t, sum } = c, root = el("div", "pc-view pc-res"), card = el("section", "pc-card pc-score"), big = el("p", "pc-big");
  big.append(el("span", "pc-lbl", t("yourLevel")), el("b", "pc-lvbig", sum.level));
  big.setAttribute("aria-label", t("yourLevel") + ": " + sum.level);
  card.append(big);
  if (sum.belowA1) card.append(el("p", "pc-sub", t("below")));
  else if (sum.level === "B2") card.append(el("p", "pc-sub", t("top")));
  const info = el("section", "pc-card pc-info");
  if (!sum.saved) info.append(el("p", "pc-sub", sum.stopped ? t("stopped", { n: sum.answered, m: sum.total }) : t("full", { m: sum.total })));
  info.append(el("p", "pc-est", t("estimate")));
  const sk = el("section", "pc-card"), ul = el("ul", "pc-skl");
  sk.append(el("h3", "pc-h3", t("skills")));
  SKILLS.forEach((s) => {
    const x = sum.skills[s], p = pct(x), li = el("li", "pc-sk"), top = el("div", "pc-skt"), tr = el("div", "pc-track"), fill = el("i");
    top.append(el("b", "", skName(t, s)), el("span", "pc-skn", p == null ? t("skNone") : t("sk", { r: x.right, a: x.asked, p })));
    fill.style.width = (p || 0) + "%"; tr.append(fill);
    tr.setAttribute("role", "img"); tr.setAttribute("aria-label", skName(t, s) + ": " + (p == null ? t("skNone") : t("sk", { r: x.right, a: x.asked, p })));
    li.append(top, tr); ul.append(li);
  });
  sk.append(ul);
  const lc = el("section", "pc-card"), chips = el("p", "pc-lvl");
  lc.append(el("h3", "pc-h3", t("levels")));
  LEVELS.forEach((l) => {
    const x = sum.perLevel[l], ok = x.asked && x.right >= PASS;
    chips.append(el("span", "pc-lvc" + (ok ? " ok" : ""), (ok ? "✓ " : "") + t("lv", { l, r: x.right, a: x.asked })));
  });
  lc.append(chips);
  root.append(card, sk);
  if (!sum.saved) root.append(lc);
  root.append(info);
  const start = btn("pc-b pri", "next", t("startFrom") + " " + sum.level), rv = btn("pc-b sec", "list", t("review")), again = btn("pc-b sec", "replay", t("again"));
  start.onclick = c.onStart; rv.onclick = c.onReview; again.onclick = c.onAgain;
  return { node: root, acts: sum.saved ? [again, start] : [again, rv, start] };
}
export function reviewView(c) {
  const { t, ui, run } = c, root = el("div", "pc-view pc-rev"), head = el("section", "pc-card");
  head.append(el("h2", "pc-h", t("reviewT")), el("p", "pc-sub", t("reviewSub", { n: run.ans.length }) + " · " + t("legend")));
  root.append(head);
  run.ans.forEach((a, k) => {
    const it = run.items[k], card = el("section", "pc-card pc-rcard " + (a.right ? "ok" : "bad")), hd = el("p", "pc-rh");
    hd.append(el("span", "pc-rm", a.right ? "✓" : "✗"), el("b", "", t("q", { n: k + 1, m: run.items.length }) + " · " + skName(t, it.skill) + " · " + t("hdLevel", { l: it.level })),
      el("span", "pc-rv", t(a.right ? "right" : "wrong")));
    card.append(hd);
    if (it.passage) { const p = el("p", "pc-pass sm", it.passage); p.lang = "en"; card.append(p); }
    if (it.skill === "listen") {
      const pl = btn("pc-hear", "play", t("heard") + ": ▶"), tx = el("p", "pc-pass sm", it.t); tx.lang = "en";
      pl.onclick = () => { A.stop(); A.say(it.t, { btn: pl, speed: 1, onNoVoice: () => {} }); };
      card.append(pl, tx);
    }
    const q = el("p", "pc-rq", pickLoc(it.q, "en")); q.lang = "en";
    card.append(q);
    const ch = it.choices || [];
    card.append(el("p", "pc-ra", a.choice >= 0 ? t("mine", { a: ch[a.choice] }) : t("noAns")));
    if (!a.right) card.append(el("p", "pc-ra good", t("answerIs", { a: ch[it.a] })));
    if (it.why) card.append(el("p", "pc-why", pickLoc(it.why, ui)));
    root.append(card);
  });
  const back = btn("pc-b pri", "prev", t("back"));
  back.onclick = c.onBack;
  return { node: root, acts: [back] };
}
