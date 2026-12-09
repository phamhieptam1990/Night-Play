/* Bài kiểm 3 mức cho một điểm ngữ pháp: runQuiz(point, mode, C, onExit) → phần tử. Chấm ngay từng câu, giải thích, điểm cuối bài, lưu tiến độ.
   Câu: [đề, [đúng, sai, sai], nghĩa Việt | giải thích vi, giải thích en]. Đề mức Khó mở đầu "✗ " (sửa lỗi) hoặc "→ " (viết lại). */
import { el } from "./vocab-dom.js";
import { saveScore } from "./gram-lib-data.js";
const shuffle = (a) => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
function sentence(q, mode, t) {
  const box = el("div", "gl-s"),
    blank = el("b", "gq-blank", " ");
  if (mode === "h") {
    const fix = q[0].startsWith("✗ ");
    box.append(el("span", "gl-tag", t(fix ? "gl.fix" : "gl.rewrite")), el("span", "gl-line", q[0].slice(2)));
    box.lastChild.lang = "en";
    return { box, blank: null };
  }
  const [pre, post] = q[0].split("___"),
    s = el("p", "gq-s");
  s.append(document.createTextNode(pre), blank, document.createTextNode(post || ""));
  s.lang = "en";
  box.appendChild(s);
  return { box, blank };
}
export function runQuiz(p, mode, C, onExit) {
  const { t, ui } = C,
    list = p[mode],
    wrap = el("div", "gl-quiz"),
    bar = el("p", "gl-prog"),
    score = el("div", "gl-end");
  let right = 0,
    done = 0;
  score.setAttribute("role", "status");
  const upd = () => (bar.textContent = t("gl.progress", { a: done, b: list.length }));
  upd();
  wrap.appendChild(bar);
  list.forEach((q, n) => {
    const card = el("div", "gq-q gl-q"),
      { box, blank } = sentence(q, mode, t),
      opts = el("div", "gl-o"),
      msg = el("p", "gl-m"),
      ans = q[1][0];
    msg.setAttribute("aria-live", "polite");
    card.append(el("span", "gq-n", String(n + 1)), box);
    if (mode !== "h" && ui === "vi" && q[2]) card.appendChild(el("small", "", q[2]));
    if (q[1].some((o) => o.length > 20)) opts.classList.add("col1");
    shuffle(q[1]).forEach((o) => {
      const b = el("button", "gq-b gl-b", o);
      b.type = "button";
      b.lang = "en";
      b.onclick = () => {
        if (card.dataset.done) return;
        card.dataset.done = "1";
        const ok = o === ans;
        b.classList.add(ok ? "ok" : "no");
        if (!ok) [...opts.children].forEach((x) => x.textContent === ans && x.classList.add("ok"));
        if (blank) blank.textContent = ans;
        msg.replaceChildren(el("b", "", t(ok ? "gl.right" : "gl.wrong", { a: ans })));
        const why = mode === "h" ? (ui === "en" ? q[3] : q[2]) : "";
        if (why) msg.append(" ", el("span", "gl-why", t("gl.why") + ": " + why));
        done++;
        right += ok ? 1 : 0;
        upd();
        if (done === list.length) finish();
      };
      opts.appendChild(b);
    });
    card.append(opts, msg);
    wrap.appendChild(card);
  });
  function finish() {
    const best = saveScore(p.id, mode, right, list.length);
    score.replaceChildren(el("b", "gl-sc", t("gl.done", { a: right, b: list.length })), el("span", "", t("gl.best", { a: best.a, b: best.b })));
    const again = el("button", "ng-btn", t("gl.again")),
      other = el("button", "ng-btn ghost", t("gl.other"));
    again.type = other.type = "button";
    again.onclick = () => onExit("again");
    other.onclick = () => onExit("menu");
    score.append(el("div", "gl-act"));
    score.lastChild.append(again, other);
    score.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  wrap.appendChild(score);
  return wrap;
}
