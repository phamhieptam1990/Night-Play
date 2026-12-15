/* Kho tình huống: thẻ "Tình huống thực tế" (chỉ nút Bắt đầu) + POPUP chạy hội thoại nhập vai và hiện kết quả.
   Máy tính: hộp giữa màn hình + nền mờ. Điện thoại: toàn màn hình, theo visualViewport (ô nhập luôn thấy khi bàn phím bật), Back chỉ đóng popup.
   Đóng: ✕ / Esc / nền mờ / Back → dừng giọng đọc + mic, trả focus về nút Bắt đầu. CSS: css/sit-pop.css. */
import { roleplay } from "../plan/roleplay.js";
import { icon } from "../icons.js";
import { saveBox } from "./save-words.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
/* o: { ..., renderAfter?(avg, again, close) → node thay khối kết quả mặc định (Lộ trình) } */
/* o: { s, t, ui, lang, swap, hard, record(avg), go(id), pickRandom(), nextId(), onClose(scored), from } */
export function openSitPop(o) {
  const { s, t, ui, lang } = o;
  const mob = matchMedia("(max-width: 600px)").matches;
  const wrap = el("div", "sp-wrap"),
    dlg = el("div", "sp-dlg pl-card"),
    head = el("div", "sp-head"),
    x = el("button", "sp-x"),
    body = el("div", "sp-body"),
    after = el("div", "sp-after");
  let box = null,
    pushed = false,
    scored = false,
    pending = null,
    closed = false;
  wrap.appendChild(el("div", "sp-scrim"));
  wrap.appendChild(dlg);
  dlg.setAttribute("role", "dialog");
  dlg.setAttribute("aria-modal", "true");
  dlg.setAttribute("aria-label", ui === "vi" ? s.t : s.te);
  const h = el("h3", "", ui === "vi" ? s.t : s.te);
  x.type = "button";
  x.setAttribute("aria-label", t("close"));
  head.append(icon(s.ic, 32, "sp-ic"), h, x);
  body.appendChild(after);
  dlg.append(head, body);
  function run() {
    if (box) {
      box.stop();
      box.remove();
    }
    if (window.speechSynthesis) speechSynthesis.cancel();
    after.replaceChildren();
    box = roleplay(
      s.d,
      t,
      ui,
      lang,
      (avg) => {
        scored = true;
        o.record(avg);
        if (o.renderAfter) {
          /* trang Lộ trình: khối kết quả tuỳ biến; again() chạy lại, close() đóng popup */
          after.replaceChildren(o.renderAfter(avg, run, () => close()));
          after.scrollIntoView({ block: "nearest" });
          return;
        }
        const again = el("button", "ng-btn", "↺ " + t("st.again")),
          nx = el("button", "ng-btn go"),
          rd = el("button", "ng-btn", t("st.next"));
        again.type = nx.type = rd.type = "button";
        nx.append(icon("cards", 22), el("span", "", t("st.random")));
        again.onclick = run;
        nx.onclick = () => close(() => o.go(o.pickRandom()));
        rd.onclick = () => close(() => o.go(o.nextId()));
        const row = el("div", "sp-acts");
        row.append(again, rd, nx);
        after.replaceChildren(row);
        const sv = saveBox(s, lang, t);
        if (sv) after.appendChild(sv);
        after.scrollIntoView({ block: "nearest" });
      },
      { swap: o.swap, hard: o.hard, autoStart: true },
    );
    body.insertBefore(box, after);
  }
  function finish() {
    if (closed) return;
    closed = true;
    document.removeEventListener("keydown", key, true);
    removeEventListener("popstate", pop);
    if (window.visualViewport) {
      visualViewport.removeEventListener("resize", fit);
      visualViewport.removeEventListener("scroll", fit);
    }
    if (box) box.stop();
    if (window.speechSynthesis) speechSynthesis.cancel();
    wrap.remove();
    document.documentElement.classList.remove("sp-lock");
    const fn = pending;
    pending = null;
    if (!fn) {
      if (scored) o.onClose(true);
      const f = document.querySelector(".sp-go") || o.from;
      if (f && f.focus) f.focus({ preventScroll: true });
    } else {
      if (scored) o.onClose(false);
      fn();
    }
  }
  /* after: việc làm sau khi đóng (chuyển sang tình huống khác) */
  function close(after_) {
    pending = after_ || null;
    if (pushed && history.state && history.state.spPop) history.back(); /* popstate gọi finish() */
    else finish();
  }
  function pop() {
    if (!(history.state && history.state.spPop)) {
      pushed = false;
      finish();
    }
  }
  function key(e) {
    if (e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      const f = [...dlg.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null && !n.hidden);
      if (!f.length) return;
      const a = f[0],
        z = f[f.length - 1];
      if (!dlg.contains(document.activeElement)) {
        e.preventDefault();
        a.focus();
      } else if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    }
  }
  /* điện thoại: khung bám theo vùng nhìn thật (bàn phím bật thì thấp lại, ô nhập vẫn thấy) */
  function fit() {
    const v = window.visualViewport;
    if (!mob || !v) return;
    wrap.style.top = v.offsetTop + "px";
    wrap.style.height = v.height + "px";
  }
  wrap.firstChild.onclick = () => close();
  x.onclick = () => close();
  document.addEventListener("keydown", key, true);
  document.documentElement.classList.add("sp-lock");
  document.body.appendChild(wrap);
  if (mob) {
    try {
      history.pushState(Object.assign({}, history.state, { spPop: true }), "");
      pushed = true;
      addEventListener("popstate", pop);
    } catch (e) {}
    if (window.visualViewport) {
      visualViewport.addEventListener("resize", fit);
      visualViewport.addEventListener("scroll", fit);
      fit();
    }
  }
  run();
  if (!dlg.contains(document.activeElement)) {
    dlg.tabIndex = -1;
    dlg.focus({ preventScroll: true });
  }
}
/* thẻ "Tình huống thực tế" trong trang chi tiết: chỉ có nút Bắt đầu, bấm thì mở popup */
export function rpCard(s, c) {
  const card = el("div", "pl-card sp-card"),
    hd = el("div", "pl-h"),
    stage = el("div", "st-stage"),
    ctl = el("div", "rp-ctl"),
    go = el("button", "ng-btn go sp-go", c.t("p.rp.start")),
    h3 = el("h3", "", c.t("p.s4"));
  go.type = "button";
  go.onclick = () => openSitPop(Object.assign({ s, from: go }, c.opts()));
  hd.append(icon("smalltalk", 40), h3);
  ctl.appendChild(go);
  stage.appendChild(ctl);
  card.append(hd, stage);
  return card;
}
