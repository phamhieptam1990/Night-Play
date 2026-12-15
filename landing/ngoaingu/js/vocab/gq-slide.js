/* Bài tập ngữ pháp dạng slide, mỗi lần MỘT câu (dùng trong hộp thoại grammar-modal.js).
   slideQuiz(items, t, ui, { onClose }) → { bar, main, foot, dispose }. items = [[câu có ___, [đúng, sai…], nghĩa Việt]].
   Đúng: tô xanh, tự sang câu sau ~0.8s. Sai: tô đỏ + đáp án đúng, hiện nút "Tiếp". Hết câu: màn kết quả (điểm, câu sai, Làm lại, Đóng). */
import { el } from "./vocab-dom.js";
import { slidePager } from "../ui/slide-pager.js";
const shuffle = (a) => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
const TXT = {
  vi: { next: "Tiếp", result: "Xem kết quả", good: "câu đúng", again: "Làm lại", close: "Đóng", wrongs: "Các câu cần xem lại", yours: "Bạn chọn", ans: "Đáp án", all: "Làm đúng hết, giỏi lắm!" },
  en: { next: "Next", result: "See results", good: "correct", again: "Try again", close: "Close", wrongs: "Review these", yours: "You chose", ans: "Answer", all: "All correct, great job!" },
};
export function slideQuiz(items, t, ui, hooks) {
  const L = TXT[ui === "vi" ? "vi" : "en"],
    total = items.length,
    bar = el("div", "gs-bar"),
    fill = el("i", "gs-fill"),
    main = el("div", "gs"),
    foot = el("div", "gs-foot"),
    nextBtn = el("button", "ng-btn gs-next", L.next),
    pg = slidePager({ onPrev: () => go(cur - 1), onNext: () => go(cur + 1) });
  let cur = 0,
    timer = 0,
    orders,
    picks;
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", String(total));
  bar.appendChild(fill);
  nextBtn.type = "button";
  nextBtn.hidden = true;
  nextBtn.onclick = () => go(cur + 1);
  pg.el.classList.add("gs-pg");
  foot.append(nextBtn, pg.el);
  const answered = () => picks.filter((p) => p != null).length;
  const paintBar = () => {
    const n = answered();
    fill.style.width = (total ? (n / total) * 100 : 0) + "%";
    bar.setAttribute("aria-valuenow", String(n));
  };
  const reset = () => {
    clearTimeout(timer);
    foot.classList.remove("gs-end");
    foot.replaceChildren(nextBtn, pg.el);
    orders = items.map((it) => shuffle(it[1]));
    picks = items.map(() => null);
    go(0);
  };
  function go(i) {
    clearTimeout(timer);
    if (i >= total) return results();
    cur = Math.max(0, i);
    show();
  }
  function show() {
    const it = items[cur],
      [pre, post] = it[0].split("___"),
      sent = el("p", "gs-s"),
      blank = el("b", "gs-blank", " "),
      opts = el("div", "gs-o"),
      msg = el("p", "gs-m"),
      card = el("div", "gs-q");
    sent.append(document.createTextNode(pre), blank, document.createTextNode(post || ""));
    sent.lang = "en";
    card.append(sent);
    if (ui === "vi" && it[2]) card.append(el("small", "gs-vi", it[2]));
    msg.setAttribute("role", "status");
    const fresh = picks[cur] == null,
      mark = () => {
        const p = picks[cur],
          ok = p === it[1][0];
        blank.textContent = it[1][0];
        [...opts.children].forEach((b) => {
          b.disabled = true;
          if (b.textContent === it[1][0]) b.classList.add("ok");
          else if (b.textContent === p) b.classList.add("no");
        });
        msg.textContent = ok ? t("g.right") : t("g.wrong", { a: it[1][0] });
        msg.className = "gs-m " + (ok ? "ok" : "no");
        nextBtn.hidden = ok;
        nextBtn.textContent = cur === total - 1 ? L.result : L.next;
        pg.next.disabled = false;
        if (ok && fresh) timer = setTimeout(() => go(cur + 1), 800);
        paintBar();
      };
    orders[cur].forEach((o) => {
      const b = el("button", "gs-b", o);
      b.type = "button";
      b.onclick = () => {
        if (picks[cur] != null) return;
        picks[cur] = o;
        mark();
      };
      opts.appendChild(b);
    });
    main.replaceChildren(card, opts, msg);
    pg.set(cur, total);
    pg.el.hidden = false;
    nextBtn.hidden = true;
    if (picks[cur] != null) mark();
    else pg.next.disabled = true;
    paintBar();
    main.parentNode && (main.parentNode.scrollTop = 0);
  }
  function results() {
    const wrong = items.map((it, i) => i).filter((i) => picks[i] !== items[i][1][0]),
      right = total - wrong.length,
      sum = el("div", "gs-sum"),
      list = el("ul", "gs-list"),
      again = el("button", "ng-btn gs-again", L.again),
      cl = el("button", "ng-btn gs-close", L.close);
    sum.append(el("b", "gs-pts", right + "/" + total), el("span", "", L.good));
    wrong.forEach((i) => {
      const li = el("li"),
        s = el("span", "gs-rs");
      s.lang = "en";
      s.textContent = items[i][0].replace("___", items[i][1][0]);
      li.append(s);
      if (picks[i] != null) li.append(el("small", "", L.yours + ": " + picks[i]));
      li.append(el("small", "good", L.ans + ": " + items[i][1][0]));
      list.appendChild(li);
    });
    main.replaceChildren(sum, wrong.length ? el("h4", "gs-h", L.wrongs) : el("p", "gs-ok", L.all), list);
    again.type = cl.type = "button";
    again.onclick = reset;
    cl.onclick = () => hooks && hooks.onClose && hooks.onClose();
    foot.replaceChildren(again, cl);
    foot.classList.add("gs-end");
    fill.style.width = "100%";
    bar.setAttribute("aria-valuenow", String(total));
    if (main.parentNode) main.parentNode.scrollTop = 0;
  }
  reset();
  return { bar, main, foot, dispose: () => clearTimeout(timer) };
}
