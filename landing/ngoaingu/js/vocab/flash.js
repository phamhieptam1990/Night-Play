/* Ôn thẻ ghi nhớ: lật thẻ, "chưa nhớ"/"đã nhớ", thanh tiến độ, tổng kết cuối phiên. Lịch SRS (srs.js) lưu vào sổ từ nếu từ đã lưu. */
import { bindSpeak } from "../ui/speak-btn.js";
import { prefetchNext } from "../learn/speak-best.js";
import * as NB from "./notebook.js";
import { reading } from "./card.js";
import { icon } from "../icons.js";
import { slidePager } from "../ui/slide-pager.js";
import { ensureCss } from "./deck-base.js";
import { ensureFlashLight } from "./flash-css.js";
import * as Progress from "../learn/progress.js";
import { wrapFlashFs } from "./flash-fs.js";
import { loadTopics } from "./dict.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
export function flash(root, words, ctx, onClose, opts) {
  const relearn = !!(opts && opts.relearn);   // lượt ôn lại các từ vừa quên: đúng thì hẹn ngày mai, không tăng bậc SRS
  const { t, ui } = ctx,
    deck = words.slice().sort(() => Math.random() - 0.5);
  onClose = wrapFlashFs(root, t("v.study"), onClose);   // từ Tổng quan trên điện thoại: mở màn toàn màn hình
  ensureFlashLight();
  let i = 0,
    flipped = false,
    ok = 0;
  const miss = [];
  /* hình minh hoạ: icon chủ đề của từ (chỗ này sẽ nhận hình riêng từng từ e.img khi có); lỗi tải ảnh thì ẩn, không để khung vỡ */
  /* từ trong sổ chưa lưu chủ đề: tra theo chữ ở danh sách chủ đề (nạp nền, xong thì vẽ lại thẻ) */
  let topicOf = null;
  loadTopics().then((tp) => {
    topicOf = new Map();
    (tp || []).forEach((tt) => tt.concepts.forEach((c) => ["en", "ja", "ko"].forEach((l) => c[l] && c[l].w && !topicOf.has(l + "|" + c[l].w.toLowerCase()) && topicOf.set(l + "|" + c[l].w.toLowerCase(), tt.id))));
    if (i < deck.length && root.isConnected) render();
  }).catch(() => {});
  function pic(e) {
    const p = el("div", "fl-pic");
    const tp = e.topic || (topicOf && topicOf.get((e.lang || "en") + "|" + String(e.w || "").toLowerCase())) || "notebook";
    const im = e.img ? Object.assign(new Image(), { src: e.img, alt: "", width: 84, height: 84 }) : icon(tp, 84);
    im.onerror = () => p.remove();
    p.appendChild(im);
    return p;
  }
  /* câu ngắn hay dùng + nút nghe (chạm câu = đọc to; stopPropagation để không lật thẻ) */
  function sentence(e) {
    if (!e.ex) return null;
    const b = el("button", "fl-say");
    b.type = "button";
    b.setAttribute("aria-label", t("v.hear"));
    b.append(icon("speaker", 22), Object.assign(el("span", "", e.ex), { lang: e.exl || "en" }));
    b.addEventListener("click", (ev) => ev.stopPropagation());
    bindSpeak(b, e.ex, e.exl || "en");
    return b;
  }
  function front(e) {
    const d = el("div", "fl-face");
    d.appendChild(pic(e));
    const w = el("div", "fl-w", e.w);
    w.lang = e.lang;
    d.appendChild(w);
    const r = reading(e);
    if (r) d.appendChild(el("div", "fl-r", r));
    const x = sentence(e);
    if (x) d.appendChild(x);   // câu ngắn hay dùng ngay mặt trước: nghe câu trong ngữ cảnh trước khi lật
    return d;
  }
  function back(e) {
    const d = el("div", "fl-face");
    d.appendChild(pic(e));
    d.appendChild(el("div", "fl-m", ui === "vi" && e.vi ? e.vi : e.gloss || e.vi));
    const x = sentence(e);
    if (x) d.appendChild(x);
    if (e.note) (ensureCss(), d.appendChild(el("div", "fl-note", e.note)));   // ghi chú của thẻ tự tạo
    Object.keys(e.tr || {}).forEach((l) => {
      const s = el("div", "fl-tr", e.tr[l].w + (e.tr[l].r ? " · " + e.tr[l].r : ""));
      s.lang = l;
      d.appendChild(s);
    });
    return d;
  }
  function render() {
    root.replaceChildren();
    const bar = el("div", "fl-top"),
      close = el("button", "ng-link", "← " + t("v.back"));
    close.type = "button";
    close.onclick = onClose;
    bar.appendChild(close);
    const pg = slidePager({ readonly: true });   /* cùng kiểu thanh chuyển slide, chỉ hiện số (thẻ ôn tự chuyển khi chọn Nhớ/Chưa nhớ) */
    pg.el.classList.add("fl-count");
    pg.set(Math.min(i, deck.length - 1), deck.length);
    bar.appendChild(pg.el);
    root.appendChild(bar);
    const prog = el("div", "fl-prog"),
      pi = el("i");
    pi.style.width = (i / deck.length) * 100 + "%";
    prog.appendChild(pi);
    root.appendChild(prog);
    if (i >= deck.length) {
      const d = el("div", "fl-done");
      d.appendChild(el("h3", "", t("v.flDone")));
      d.appendChild(el("p", "", t("v.flScore", { a: ok, b: deck.length })));
      const row = el("div", "ng-actions");
      if (miss.length) {
        const r = el("button", "ng-btn go", t("v.flRedo", { n: miss.length }));
        r.type = "button";
        r.onclick = () => {
          root.replaceChildren();
          flash(root, miss, ctx, onClose, { relearn: true });
        };
        row.appendChild(r);
      }
      const b = el("button", "ng-btn", t("v.back"));
      b.type = "button";
      b.onclick = onClose;
      row.appendChild(b);
      d.appendChild(row);
      root.appendChild(d);
      return;
    }
    const e = deck[i],
      card = el("div", "fl-card" + (flipped ? " flip" : ""));   // div role=button: bên trong có nút nghe câu (không lồng button trong button)
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", t("v.flip"));
    card.appendChild(flipped ? back(e) : front(e));
    card.appendChild(el("span", "fl-hint", flipped ? "" : t("v.flip")));
    const flip = () => {
      flipped = !flipped;
      render();
    };
    card.onclick = flip;
    card.onkeydown = (ev) => {
      if (ev.key === "Enter" || ev.key === " ") (ev.preventDefault(), flip());
    };
    root.appendChild(card);
    const row = el("div", "ng-actions fl-act"),
      snd = el("button", "ng-btn");
    snd.appendChild(icon("speaker", 26));
    snd.type = "button";
    snd.setAttribute("aria-label", t("v.hear"));
    bindSpeak(snd, e.w, e.lang);
    for (const n of [deck[i + 1], deck[i + 2]]) if (n) prefetchNext(n.w, n.lang);   // tải trước clip giọng thật của 1–2 thẻ kế
    const no = el("button", "ng-btn", "✗ " + t("v.flNo")),
      yes = el("button", "ng-btn go");
    yes.append(icon("check", 24), el("span", "", t("v.flYes")));
    no.type = yes.type = "button";
    const next = (good) => {
      if (good) ok++;
      else miss.push(e);
      NB.grade(e, good, relearn);
      Progress.record("review", 1);
      i++;
      flipped = false;
      render();
    };
    no.onclick = () => next(false);
    yes.onclick = () => next(true);
    row.append(snd, no, yes);
    root.appendChild(row);
  }
  render();
}
