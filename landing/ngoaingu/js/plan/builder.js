/* Bài tập của một ngày: xây câu (ghép từ theo thứ tự) và điền từ còn thiếu. Mỗi hàm trả về phần tử DOM và gọi onDone(điểm 0-100) khi xong. */
import { speakBest } from "../learn/speak-best.js";
import { icon } from "../icons.js";
import { bindSpeak } from "../ui/speak-btn.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const shuffle = (a) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
/* gợi ý đề: nghĩa tiếng Việt (UI VI) hoặc nút nghe câu mẫu (UI EN) */
function clue(vi, en, ui, t, lang) {
  if (ui === "vi") return el("p", "pb-vi", vi);
  const b = el("button", "ng-btn pb-hear");
  b.type = "button";
  b.append(icon("speaker", 22), el("span", "", t("hear")));
  bindSpeak(b, en, lang);
  return b;
}
const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[.,!?]/g, "")
    .trim();
/* sentences: [[en, vi], ...] — ghép lại câu tiếng Anh từ các từ bị xáo trộn */
/* bấm "Xong bài này": nút đổi ngay sang trạng thái đã xong (✓, khoá) để người học thấy có phản hồi, rồi mới báo bước xong (plan-ui cuộn sang bước kế) */
function finishStep(btn, done) {
  if (btn.disabled) return;
  btn.disabled = true;
  btn.classList.add("pb-done");
  btn.textContent = "✓ " + (btn.dataset.done || "");
  done();
}
export function builder(sentences, t, ui, lang, onDone) {
  const box = el("div", "pb-box");
  let i = 0,
    firstTry = 0;
  function show() {
    box.replaceChildren();
    const it = sentences[i],
      vi = it.vi,
      words = it.tk || it.en.split(" "),
      sep = lang === "ja" ? "" : " ",
      en = words.join(sep);
    let order = shuffle(words.map((w, k) => k));
    for (let tries = 0; tries < 5 && order.every((x, k) => x === k); tries++) order = shuffle(order);
    const placed = [];
    let failed = false;
    box.appendChild(clue(vi, en, ui, t, lang));
    const row = el("div", "pb-row"),
      bank = el("div", "pb-bank pb-words"),
      msg = el("p", "pb-msg"),
      acts = el("div", "pb-acts");
    row.setAttribute("aria-live", "polite");
    msg.setAttribute("role", "status");
    function redraw() {
      row.replaceChildren();
      placed.forEach((k, pos) => {
        const b = el("button", "pb-tile in", words[k]);
        b.lang = lang;
        b.type = "button";
        b.setAttribute("aria-label", words[k]);
        b.onclick = () => {
          placed.splice(pos, 1);
          redraw();
        };
        row.appendChild(b);
      });
      if (!placed.length) row.appendChild(el("span", "pb-ph", t("p.build.hint")));
      bank.replaceChildren();
      order.forEach((k) => {
        const b = el("button", "pb-tile", words[k]);
        b.lang = lang;
        b.type = "button";
        b.disabled = placed.indexOf(k) >= 0;
        b.onclick = () => {
          placed.push(k);
          redraw();
          if (placed.length === words.length) check();
        };
        bank.appendChild(b);
      });
    }
    function check() {
      const got = placed.map((k) => words[k]).join(sep);
      if (lang === "en" ? norm(got) === norm(en) : got === en) {
        row.classList.add("ok");
        msg.textContent = t("p.build.ok");
        msg.className = "pb-msg ok";
        speakBest(en, lang);
        if (!failed) firstTry++;
        bank.querySelectorAll("button").forEach((b) => (b.disabled = true));
        const nx = el("button", "ng-btn go", i + 1 < sentences.length ? t("p.next") + " →" : t("p.finishStep"));
        nx.type = "button";
        nx.dataset.done = t("p.stepDone");
        nx.onclick = () => {
          if (i + 1 < sentences.length) {
            i++;
            show();
          } else finishStep(nx, () => onDone(Math.round((firstTry / sentences.length) * 100)));
        };
        acts.replaceChildren(nx);
      } else {
        failed = true;
        row.classList.add("bad");
        msg.textContent = t("p.build.no", { a: en });
        msg.className = "pb-msg bad";
        const rs = el("button", "ng-btn", "↺ " + t("p.reset"));
        rs.type = "button";
        rs.onclick = () => {
          placed.length = 0;
          row.classList.remove("bad");
          msg.textContent = "";
          acts.replaceChildren();
          redraw();
        };
        acts.replaceChildren(rs);
      }
    }
    box.append(el("small", "pb-count", i + 1 + " / " + sentences.length), row, bank, acts, msg);
    redraw();
  }
  show();
  return box;
}
/* items: [[câu có ___, nghĩa, đáp án]]; pool: các từ gây nhiễu + đáp án */
export function filler(items, pool, t, ui, lang, onDone) {
  const box = el("div", "pb-box");
  let i = 0,
    firstTry = 0;
  function show() {
    box.replaceChildren();
    const [s, vi, ans] = items[i];
    let failed = false;
    const others = shuffle([...new Set(pool)].filter((w) => w !== ans)).slice(0, 3),
      opts = shuffle([ans].concat(others));
    box.appendChild(clue(vi, s.replace("___", ans), ui, t, lang));
    const sen = el("p", "pb-sen");
    const parts = s.split("___");
    sen.append(parts[0]);
    const slot = el("span", "pb-slot", "\u00a0"); /* chỗ trống chỉ có MỘT gạch chân (border-bottom), không dùng ký tự _ */
    sen.appendChild(slot);
    sen.append(parts[1] || "");
    sen.lang = lang;
    const wrap = el("div", "pb-bank pb-opts"),
      msg = el("p", "pb-msg"),
      acts = el("div", "pb-acts");
    msg.setAttribute("role", "status");
    opts.forEach((w) => {
      const b = el("button", "pb-tile", w);
      b.lang = lang;
      b.type = "button";
      b.onclick = () => {
        if (w === ans) {
          slot.textContent = ans;
          slot.className = "pb-slot ok";
          msg.textContent = t("p.fill.ok");
          msg.className = "pb-msg ok";
          speakBest(s.replace("___", ans), lang);
          if (!failed) firstTry++;
          wrap.querySelectorAll("button").forEach((x) => (x.disabled = true));
          const nx = el("button", "ng-btn go", i + 1 < items.length ? t("p.next") + " →" : t("p.finishStep"));
          nx.type = "button";
          nx.dataset.done = t("p.stepDone");
          nx.onclick = () => {
            if (i + 1 < items.length) {
              i++;
              show();
            } else finishStep(nx, () => onDone(Math.round((firstTry / items.length) * 100)));
          };
          acts.replaceChildren(nx);
        } else {
          failed = true;
          b.disabled = true;
          b.classList.add("bad");
          msg.textContent = t("p.fill.no");
          msg.className = "pb-msg bad";
        }
      };
      wrap.appendChild(b);
    });
    box.append(el("small", "pb-count", i + 1 + " / " + items.length), sen, wrap, acts, msg);
  }
  show();
  return box;
}
