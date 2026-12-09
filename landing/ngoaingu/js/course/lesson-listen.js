/* Bài nghe: hội thoại dạng bong bóng (nghe cả đoạn hoặc từng câu, bật/tắt nghĩa) rồi câu hỏi. */
import { el, speakBtn, sayLine, flash } from "./parts.js";
import { info, itemSteps } from "./steps.js";
import * as Speech from "../learn/speech.js";
export function listenSteps(L, ctx) {
  const { ui, lang, t } = ctx;
  const dlg = (c) => {
    const w = el("div", "cs-dialog"),
      list = el("div", "cs-lines"),
      lines = [],
      ctl = el("div", "cs-row");
    let showVi = ui === "vi" && !c.kid,
      stop = false;
    (L.dialog || []).forEach((ln) => {
      const row = el("div", "cs-ln " + (ln.who === "B" ? "b" : "a")),
        bub = el("div", "cs-lb");
      const tx = el("p", "cs-lt", ln.t),
        vi = el("small", "cs-lvi", ln.vi || "");
      tx.lang = lang;
      vi.hidden = !showVi;
      const txt = el("div", "cs-ltx");
      txt.append(tx, vi);
      bub.append(txt, speakBtn(ln.t, lang, t, "inline"));   // loa nằm TRONG thẻ thoại
      row.append(bub);
      list.append(row);
      lines.push({ row, ln, vi });
    });
    const playAll = el("button", "ng-btn go cs-playall", t("c.playAll")),
      tog = el("button", "ng-btn cs-tog", t("c.toggleVi"));
    playAll.type = tog.type = "button";
    tog.setAttribute("aria-pressed", String(showVi));
    tog.onclick = () => ((showVi = !showVi), tog.setAttribute("aria-pressed", String(showVi)), lines.forEach((x) => (x.vi.hidden = !showVi)));
    playAll.onclick = () => {
      stop = false;
      if (!Speech.canSpeak()) return flash(w, t("c.noVoice"));
      const run = (k) => {
        lines.forEach((x, j) => x.row.classList.toggle("now", j === k));
        if (k >= lines.length || stop || !w.isConnected) return lines.forEach((x) => x.row.classList.remove("now"));
        if (!sayLine(lines[k].ln.t, lang, 0.85, () => setTimeout(() => run(k + 1), 250))) flash(w, t("c.noVoice"));
      };
      run(0);
    };
    ctl.append(playAll, tog);
    w.append(ctl, list);
    return info(c, [w], t("c.startQuiz"));
  };
  return [dlg].concat(itemSteps(L.quiz));
}
