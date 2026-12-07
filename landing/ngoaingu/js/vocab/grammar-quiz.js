/* Bài tập chọn đáp án cho ngữ pháp: quiz(items, t) → phần tử. items = [[câu có ___, [đúng, sai…], nghĩa Việt]]. Không lưu trạng thái, không bắt buộc. */
import { el } from "./vocab-dom.js";
const shuffle = (a) => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
export function quiz(items, t, ui) {
  const box = el("div", "gq"),
    score = el("p", "gq-score");
  let right = 0,
    done = 0;
  score.setAttribute("role", "status");
  items.forEach((it, n) => {
    const q = el("div", "gq-q"),
      num = el("span", "gq-n", String(n + 1)),
      [pre, post] = it[0].split("___"),
      sent = el("p", "gq-s"),
      blank = el("b", "gq-blank", "\u00a0"),
      opts = el("div", "gq-o"),
      msg = el("p", "gq-m");
    sent.append(document.createTextNode(pre), blank, document.createTextNode(post || ""));
    sent.lang = "en";
    q.append(num, sent);
    if (ui === "vi" && it[2]) q.append(el("small", "", it[2]));
    shuffle(it[1]).forEach((o) => {
      const b = el("button", "gq-b" + (o.length > 11 ? " long" : ""), o);
      b.type = "button";
      b.onclick = () => {
        if (q.dataset.done) return;
        q.dataset.done = "1";
        const ok = o === it[1][0];
        b.classList.add(ok ? "ok" : "no");
        blank.textContent = it[1][0];
        if (!ok) [...opts.children].forEach((x) => x.textContent === it[1][0] && x.classList.add("ok"));
        msg.textContent = ok ? t("g.right") : t("g.wrong", { a: it[1][0] });
        done++;
        right += ok ? 1 : 0;
        if (done === items.length) score.textContent = t("g.score", { a: right, b: items.length });
      };
      opts.appendChild(b);
    });
    q.append(opts, msg);
    box.appendChild(q);
  });
  box.appendChild(score);
  return box;
}
