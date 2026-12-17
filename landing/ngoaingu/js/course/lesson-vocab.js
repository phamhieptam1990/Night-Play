/* Bài từ vựng: thẻ từng từ (nghe, chạm lật nghĩa) rồi bài đố nhanh (từ -> nghĩa, nghe -> chọn từ). */
import { prefetchNext } from "../learn/speak-best.js";
import { el, speakBtn, shuffle, sayLine } from "./parts.js";
import { info, itemSteps } from "./steps.js";
import { loc } from "./data.js";
import { reviewButton } from "../vocab/add-review.js";
import { youglishRow } from "../vocab/youglish.js";
const mean = (w, ui) => (ui === "en" ? w.en || w.vi : w.vi || w.en);
export function vocabSteps(L, ctx) {
  const { ui, lang, t } = ctx,
    ws = L.words || [],
    cards = ws.map((w, i) => (c) => card(w, i, c)),
    quiz = [];
  ws.slice(0, 8).forEach((w, i) => {
    const others = shuffle(ws.filter((x) => x !== w)).slice(0, 3);
    if (others.length < 1) return;
    const opts = shuffle([w].concat(others));
    quiz.push(
      i % 2
        ? { kind: "listen", q: t("c.q.hearPick"), t: w.t, choices: opts.map((x) => mean(x, ui)), a: opts.indexOf(w) }
        : { kind: "mc", q: t("c.q.meaning"), t: w.t, choices: opts.map((x) => mean(x, ui)), a: opts.indexOf(w) },
    );
  });
  return cards.concat(itemSteps(shuffle(quiz)));
  function card(w, i, c) {
    const b = el("div", "cs-card"),
      face = el("button", "cs-flip"),
      front = el("div", "cs-front"),
      backs = el("div", "cs-backs");
    face.type = "button";
    face.setAttribute("aria-label", t("c.flip"));
    front.append(el("b", "cs-word", w.t));
    if (w.ipa) front.append(el("span", "cs-ipa", (lang === "en" ? "/" + String(w.ipa).replace(/^\/|\/$/g, "") + "/" : String(w.ipa))));
    front.append(el("small", "", t("c.tapFlip")));
    backs.append(el("b", "cs-mean", mean(w, ui)));
    if (w.ex) {
      const ex = el("p", "cs-ex", w.ex);
      backs.append(ex);
      if (w.exVi) backs.append(el("span", "cs-exvi", ui === "vi" ? w.exVi : ""));
    }
    face.append(front, backs);
    face.lang = lang;
    for (const n of [ws[i + 1], ws[i + 2]]) if (n) prefetchNext(n.t, lang);   // tải trước clip giọng thật của 1–2 từ kế
    backs.lang = ui;
    let flipped = false;
    face.onclick = () => ((flipped = !flipped), face.classList.toggle("flipped", flipped));
    b.append(el("p", "cs-count", t("c.cardN", { n: i + 1, m: ws.length })), face);
    const row = el("div", "cs-row"),
      sp = speakBtn(w.t, lang, t, "lab", 0.9, t("c.hearWord")),
      sl = speakBtn(w.t, lang, t, "lab", 0.6, "0.6×");
    sl.setAttribute("aria-label", t("c.hear") + ": " + t("c.slow"));
    row.append(sp, sl);
    if (w.ex) row.append(speakBtn(w.ex, lang, t, "lab", 0.85, t("c.hearEx")));
    row.append(reviewButton({ lang, front: w.t, back: mean(w, ui), ex: w.ex, exl: lang, r: lang === "en" ? w.ipa : "", source: "lesson", ui }));   // "+ Ôn tập"
    b.append(row);
    const yg = youglishRow({ w: w.t, lang }, t);   // "Nghe người thật nói" + nhúng YouGlish (ẩn ở chế độ trẻ em)
    if (yg) b.append(yg);
    setTimeout(() => sayLine(w.t, lang, 0.85), 200);
    return info(c, [b], t("c.cont"));
  }
}
