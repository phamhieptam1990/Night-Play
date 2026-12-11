/* Một câu hỏi (mc | fill | order | listen) trong bài/kiểm tra. renderItem(item, ctx) -> phần tử; xong thì gọi ctx.done(đúng?).
   ctx: {t, ui, lang, kid, last}. Có nút Kiểm tra -> hiện đúng/sai + giải thích (why) -> nút Tiếp tục. */
import { el, speakBtn, sayLine, norm, shuffle, wordsOf } from "./parts.js";
import { loc } from "./data.js";
const answers = (a) => (Array.isArray(a) ? a : [a]);
export function renderItem(item, ctx) {
  const { t, ui, lang } = ctx,
    box = el("div", "cs-item cs-k-" + item.kind),
    qTxt = loc(item.q, ui),
    head = el("div", "cs-q");
  let ok = false,
    locked = false,
    getAns = () => null,
    mark = () => {};
  box.append(head);
  const checkBtn = el("button", "ng-btn go cs-check", t("c.check"));
  checkBtn.type = "button";
  checkBtn.disabled = true;
  const fb = el("div", "cs-fb");
  fb.setAttribute("role", "status");
  const arm = (on) => {
    if (!locked) checkBtn.disabled = !on;
  };
  const finish = (good) => {
    locked = true;
    ok = good;
    mark(good);
    box.classList.add(good ? "right" : "wrong");
    fb.className = "cs-fb " + (good ? "ok" : "bad");
    fb.replaceChildren();
    fb.append(el("b", "", t(good ? "c.right" : "c.wrong")));
    if (!good) fb.append(el("span", "", " " + t("c.answerIs", { a: correctText(item) })));
    if (item.why) fb.append(el("p", "cs-why", loc(item.why, ui)));
    checkBtn.textContent = t(ctx.last ? "c.finish" : "c.cont");
    checkBtn.disabled = false;
    checkBtn.onclick = () => ctx.done(ok);
    checkBtn.focus();
  };
  checkBtn.onclick = () => !locked && finish(judge(item, getAns(), lang));
  const kind = item.kind;
  if (qTxt) head.append(el("p", "cs-qt", qTxt));
  if (kind === "listen") {
    const big = speakBtn(item.t, lang, t, "big", 0.85),
      slow = speakBtn(item.t, lang, t, "slow", 0.55);
    slow.append(el("span", "", t("c.slow")));
    const lw = el("div", "cs-listen");
    lw.append(big, slow);
    head.append(lw);
    setTimeout(() => sayLine(item.t, lang, 0.85), 250);
  } else if (item.t && kind !== "order" && kind !== "fill") head.append(el("p", "cs-target", item.t), speakBtn(item.t, lang, t, "inline"));
  if (kind === "mc" || (kind === "listen" && item.choices)) {
    const list = el("div", "cs-choices");
    list.setAttribute("role", "radiogroup");
    let sel = -1;
    (item.choices || []).forEach((c, i) => {
      const b = el("button", "cs-choice", String(c));
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.onclick = () => {
        if (locked) return;
        sel = i;
        list.querySelectorAll(".cs-choice").forEach((x, j) => (x.setAttribute("aria-checked", String(j === i)), x.classList.toggle("on", j === i)));
        arm(true);
      };
      list.append(b);
    });
    getAns = () => sel;
    mark = () => {
      const bs = list.querySelectorAll(".cs-choice");
      bs.forEach((b, i) => {
        b.disabled = true;
        if (i === item.a) b.classList.add("right");
        else if (i === sel) b.classList.add("wrong");
        if (i === item.a || i === sel) b.setAttribute("aria-label", b.textContent + " — " + t(i === item.a ? "c.right" : "c.wrong"));   // không chỉ báo bằng màu: đọc được đúng/sai
      });
    };
    box.append(list);
  } else if (kind === "order") {
    const base = wordsOf(item.t || answers(item.a).join(" "), lang),
      pool = item.choices && item.choices.length ? item.choices.slice() : shuffle(base),
      line = el("div", "cs-line"),
      bank = el("div", "cs-bank"),
      picked = [];
    line.setAttribute("aria-label", t("c.yourSentence"));
    const paint = () => {
      line.replaceChildren(...picked.map((p, k) => chip(pool[p], () => !locked && (picked.splice(k, 1), paint()))));
      [...bank.children].forEach((b, i) => (b.disabled = picked.indexOf(i) >= 0 || locked));
      arm(picked.length > 0);
    };
    pool.forEach((w, i) => {
      const b = chip(w, () => !locked && (picked.push(i), paint()));
      bank.append(b);
    });
    getAns = () => picked.map((p) => pool[p]);
    box.append(line, bank);
    paint();
  } else {
    /* fill hoặc listen không có choices: gõ đáp án; fill có choices thì chạm chọn từ */
    /* câu có chỗ trống: từ đang gõ/chọn hiện NGAY trong chỗ trống (gạch chân), chưa có thì ＿＿＿ */
    let paintGap = () => {};
    if (kind === "fill" && item.t) {
      const gp = el("p", "cs-target cs-gap"), parts = item.t.split("___"), slot = el("span", "cs-slot", "＿＿＿");
      gp.append(parts[0], slot, parts.slice(1).join("___"));
      paintGap = (v) => { const w = String(v || "").trim(); slot.textContent = w || "＿＿＿"; slot.classList.toggle("on", !!w); };
      head.append(gp);
    }
    if (item.choices && item.choices.length) {
      const list = el("div", "cs-choices cs-inline");
      let sel = -1;
      item.choices.forEach((c, i) => {
        const b = el("button", "cs-choice", String(c));
        b.type = "button";
        b.onclick = () => {
          if (locked) return;
          sel = i;
          list.querySelectorAll(".cs-choice").forEach((x, j) => x.classList.toggle("on", j === i));
          paintGap(item.choices[i]);
          arm(true);
        };
        list.append(b);
      });
      getAns = () => (sel < 0 ? "" : item.choices[sel]);
      box.append(list);
    } else {
      const inp = el("input", "ng-input cs-input");
      inp.type = "text";
      inp.lang = lang;
      inp.autocomplete = "off";
      inp.autocapitalize = "off";
      inp.spellcheck = false;
      inp.placeholder = t("c.typeAnswer");
      inp.setAttribute("aria-label", t("c.typeAnswer"));
      inp.oninput = () => (paintGap(inp.value), arm(inp.value.trim().length > 0));
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !checkBtn.disabled && !e.isComposing) checkBtn.click();   // không dùng onkeydown trả về false: nó chặn mọi phím
      });
      getAns = () => inp.value;
      box.append(inp);
      setTimeout(() => kind === "fill" && inp.focus(), 60);
    }
  }
  const foot = el("div", "cs-foot");
  foot.append(checkBtn);
  box.append(foot, fb);   // nút cố định ngay dưới đáp án; thông báo đúng/sai hiện BÊN DƯỚI nút (nút không bị đẩy xuống khi có thông báo)
  return box;
}
function chip(w, on) {
  const b = el("button", "cs-wchip", w);
  b.type = "button";
  b.onclick = on;
  return b;
}
export function judge(item, ans, lang) {
  if (item.kind === "mc" || (item.kind === "listen" && item.choices)) return ans === item.a;
  if (item.kind === "order") {
    const want = Array.isArray(item.a) ? item.a.join(" ") : String(item.a != null ? item.a : item.t);
    return norm(ans.join(" "), lang) === norm(want, lang);
  }
  const ok = answers(item.a != null ? item.a : item.t).map((x) => norm(x, lang));
  return ok.indexOf(norm(ans, lang)) >= 0;
}
export function correctText(item) {
  if ((item.kind === "mc" || item.kind === "listen") && item.choices) return String(item.choices[item.a]);
  return answers(item.a != null ? item.a : item.t).join(" / ");
}
