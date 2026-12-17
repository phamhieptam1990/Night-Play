/* Thanh tìm ở ĐÁY màn (điện thoại ≤600px) để tra từ điển bằng 1 tay. docs/PLAN-NGOAINGU-DICT-ONE-HAND.md. Dùng cho màn Từ điển nổi (js/m-dict-fs.js)
   và ô tra trang Từ vựng (js/vocab/fs-detail.js). Gồm: ‹ đóng trong ô tìm, thanh nằm trên bàn phím (visualViewport), hàng thao tác 🔊 ♥ ‹ 1/N ›,
   chip "Từ của ngày" + "Tra gần đây" ở màn trống, vuốt xuống từ mép trên thẻ để đóng. CSS: css/m-dict-dock.css. Không đổi logic tra / lưu / nghe (bấm hộ nút của thẻ). */
import { icon } from "./icons.js";
import { watchDockPad } from "./m-dict-pad.js";
const d = document, de = d.documentElement, mq = matchMedia("(max-width: 600px)");
const KEY = "ng-dict-recent";
const TX = {
  vi: { close: "Đóng tra từ", hear: "Nghe", more: "Thêm", save: "Lưu", saved: "Bỏ lưu", day: "Từ của ngày", rec: "Tra gần đây", acts: "Thao tác với từ" },
  en: { close: "Close dictionary", hear: "Listen", more: "More", save: "Save", saved: "Unsave", day: "Word of the day", rec: "Recent", acts: "Word actions" },
};
const el = (tag, cls, txt) => { const e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const btn = (cls, label) => { const b = el("button", cls); b.type = "button"; b.setAttribute("aria-label", label); b.title = label; return b; };
const readRec = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a.filter((x) => typeof x === "string") : []; } catch (e) { return []; } };
const addRec = (q) => {
  q = String(q || "").trim();
  if (!q || q.length > 40) return;
  try { localStorage.setItem(KEY, JSON.stringify([q].concat(readRec().filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 8))); } catch (e) {}
};
let vvOn = false;
/* bàn phím bật: visualViewport nhỏ lại → đặt biến để thanh đáy nằm NGAY TRÊN bàn phím (iOS không co layout viewport) */
function vvSync() {
  const v = window.visualViewport;
  if (vvOn || !v) return;
  vvOn = true;
  if (/[?&]kbdbg=1/.test(location.search)) import("./kbd-debug.js");
  let kbOn = null, tpOn = null, raf = 0;
  /* ĐỒNG BỘ, không ngưỡng/debounce: dock bám visual viewport trực tiếp (CSS: top:0 + translateY(vvt+vvh-100%)) → iOS pan hay không đều sát đáy phần nhìn thấy */
  const f = () => {
    const kb = Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)), vh = Math.round(v.height), vt = Math.round(v.offsetTop);
    de.style.setProperty("--dk-kb", kb + "px"); de.style.setProperty("--dk-vvh", vh + "px"); de.style.setProperty("--dk-vvt", vt + "px");
    const fa = d.activeElement, typing = !!fa && !!fa.closest && !!fa.closest(".m-dk") && fa.matches("input, textarea");   /* bật theo focus: định vị bám vv đúng cả khi kb≈0 (iOS pan) */
    const on = kb > 80 || typing;
    if (on !== kbOn) { kbOn = on; de.classList.toggle("m-dk-kb", on); }
    /* đang gõ ô dịch đoạn (.tp): ẩn thanh tra kẻo nó nổi lên đè kết quả dịch */
    const tp = kb > 80 && !!fa && !!fa.closest && !!fa.closest(".tp") && !fa.closest(".m-dk");
    if (tp !== tpOn) { tpOn = tp; de.classList.toggle("m-dk-kb-tp", tp); }
  };
  const g = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; f(); }); };   /* g: chỉ cho focus/blur; vv resize/scroll gọi f thẳng */
  v.addEventListener("resize", f); v.addEventListener("scroll", f); f();
  d.addEventListener("focusin", (e) => {
    g(); setTimeout(g, 300);
  }); d.addEventListener("focusout", () => { setTimeout(g, 0); setTimeout(g, 300); });
};
/* o: { ui, box (khối chứa ô tìm), inp, view, S, run(q), close(), page, filterBtn?, mount? }  → { dock, pgMount, sync } */
export function makeDock(o) {
  if (!d.querySelector('link[href$="/m-dict-dock.css"]')) d.head.append(Object.assign(el("link"), { rel: "stylesheet", href: "/ngoaingu/css/m-dict-dock.css" }));
  const tx = TX[o.ui === "en" ? "en" : "vi"], { inp, view, S } = o;
  vvSync();
  const dock = el("div", "m-dk" + (o.page ? " m-dk-page" : "")), rec = el("div", "m-dk-rec"), acts = el("div", "m-dk-acts"), pgMount = el("div", "m-dk-pg");
  const hear = btn("m-dk-hear", tx.hear), more = btn("m-dk-more", tx.more), save = btn("m-dk-save", tx.save), x = btn("m-dk-x", tx.close);
  more.setAttribute("aria-haspopup", "dialog"); more.hidden = true;   /* ⋯ Thêm: Ví dụ / Cách viết / Luyện nói / Giọng thật (js/vocab/card-menu.js) */
  more.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';
  hear.append(icon("speaker", 30)); save.append(icon("heart-off", 24));
  x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  acts.setAttribute("role", "group"); acts.setAttribute("aria-label", tx.acts); rec.setAttribute("role", "group"); rec.setAttribute("aria-label", tx.rec);
  acts.append(save, more, hear, pgMount); acts.hidden = true; rec.hidden = true;
  /* hàng đáy: ‹ (ngoài ô) + ô tìm; 🌐 lọc ngôn ngữ nằm ở dòng đầu bảng ngay trên (head) */
  const row = el("div", "m-dk-row"), head = el("div", "m-dk-head"), lbl = el("span", "m-dk-lbl"), lang = btn("m-dk-lang", ""), real = () => dock.querySelector(".m-vfilter");
  lang.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9z"/></svg><b></b><i aria-hidden="true">▾</i>';
  lang.setAttribute("aria-haspopup", "dialog");
  lang.addEventListener("mousedown", (e) => e.preventDefault());
  lang.addEventListener("click", () => { const r = real(); if (r) r.click(); });
  head.append(lbl, lang); head.hidden = true;
  row.append(x, o.mount || o.box);
  dock.append(head, rec, acts, row);
  function paintLang() {
    const c = dock.querySelector(".vs-chip.on"), t = c ? c.textContent : "", b = lang.querySelector("b");
    if (b.textContent !== t) { b.textContent = t; lang.setAttribute("aria-label", t + " — " + (o.ui === "en" ? "language filter" : "bộ lọc ngôn ngữ")); }
    lang.hidden = !real();
  }
  new MutationObserver(paintLang).observe(dock, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  const cards = () => [...view.querySelectorAll(".vs-grid > .vc")].filter((c) => !c.hidden);   /* "Chỉ từ": thẻ đã đóng vẫn nằm trong DOM (hidden) → không tính */
  const cur = () => {   /* thẻ đang nằm giữa băng vuốt */
    const g = view.querySelector(".vs-grid"), cs = cards();
    if (!g || !cs.length) return null;
    if (view.querySelector(".cl-row")) {   /* "Chỉ từ": thẻ xếp dọc, nhiều thẻ cùng mở → chọn thẻ gần giữa vùng nhìn nhất */
      const vr = view.closest(".m-fs-body") ? view.closest(".m-fs-body").getBoundingClientRect() : view.getBoundingClientRect(), m = (Math.max(vr.top, 0) + Math.min(vr.bottom, innerHeight)) / 2;
      const dy = (c) => { const r = c.getBoundingClientRect(); return r.top > m ? r.top - m : r.bottom < m ? m - r.bottom : 0; };
      return cs.reduce((a, c) => (dy(c) < dy(a) ? c : a), cs[0]);
    }
    const m = g.getBoundingClientRect().left + g.clientWidth / 2;
    return cs.reduce((a, c) => (Math.abs(c.getBoundingClientRect().left + c.offsetWidth / 2 - m) < Math.abs(a.getBoundingClientRect().left + a.offsetWidth / 2 - m) ? c : a), cs[0]);
  };
  const press = (sel) => () => { const c = cur(), b = c && c.querySelector(sel); if (b) b.click(); setTimeout(sync, 0); };
  hear.addEventListener("click", press(".vc-round.hear")); save.addEventListener("click", press(".vc-round.save")); more.addEventListener("click", press(".vc-round.vc-menu"));
  x.addEventListener("click", () => o.close());
  let want = null;
  hear.classList.add("spk-on");   /* phản chiếu trạng thái đang đọc của nút loa trên thẻ (kiểu chung css/speak-btn.css) */
  const mirror = () => {
    const h = cur() && cur().querySelector(".vc-round.hear"), sp = !!h && h.classList.contains("speaking");
    const ld = !!h && h.classList.contains("loading");   // đang chờ clip giọng thật: phản chiếu spinner
    if (hear.classList.contains("speaking") !== sp || hear.classList.contains("loading") !== ld) { hear.classList.toggle("speaking", sp); hear.classList.toggle("loading", ld); hear.setAttribute("aria-pressed", String(sp)); hear.toggleAttribute("aria-busy", sp || ld); }
  };
  new MutationObserver(mirror).observe(view, { subtree: true, attributes: true, attributeFilter: ["class"] });
  function sync() {
    const has = cards().length > 0 && !!S.q;
    const lst = !!S.q && !!view.querySelector(".cl-row"), res = has || lst;   /* "Chỉ từ": dòng gọn chưa có thẻ nào mở (thẻ dựng lười) vẫn là màn kết quả: ‹ ở dock, thanh đáy của màn ẩn */
    const multi = lst && cards().length >= 2, solo = has && !multi;   /* MỘT luật cho cả Từ điển + Từ vựng: 1 thẻ (hoặc băng vuốt) → nút ở dock, ẩn nút đầu thẻ; "Mở nhiều thẻ" ≥2 thẻ → nút ở từng thẻ, ẩn hàng nút dock */
    acts.hidden = !solo; dock.classList.toggle("m-dk-res", res);
    de.classList.toggle("m-dk-res", res && o.page);
    de.classList.toggle("m-dk-solo", solo);
    const c = cur(), s = c && c.querySelector(".vc-round.save");
    more.hidden = !(c && c.querySelector(".vc-round.vc-menu:not([hidden])"));
    const  on = !!s && s.getAttribute("aria-pressed") === "true";
    if (s && want !== on) { want = on; save.replaceChildren(icon(on ? "heart" : "heart-off", 24)); save.setAttribute("aria-pressed", on); save.classList.toggle("on", on); }
    if (has && S.q) addRec(S.q);
    paintRec();
  }
  /* chip màn trống: Từ của ngày + tối đa 6 từ tra gần đây (bấm là tra) */
  let dayW = "", lastSig = "";
  function paintRec() {
    const q = inp.value.trim(), focused = d.activeElement === inp;
    const items = (dayW ? [[tx.day + " · " + dayW, dayW, true]] : []).concat(readRec().filter((w) => w !== dayW).slice(0, 6).map((w) => [w, w, false]));
    const para = !!view.querySelector(".tp");   /* chế độ dịch đoạn (js/vocab/para-trans.js): không chip gần đây / hàng 🌐 */
    const show = !para && !q && !cards().length && (!o.page || focused) && items.length > 0;
    head.hidden = para || !(!cards().length && (!o.page || focused)); lbl.textContent = show ? tx.rec : ""; paintLang();
    rec.hidden = !show;
    const sig = items.map((i) => i[0]).join("|");
    if (!show || sig === lastSig) return;
    lastSig = sig;
    rec.replaceChildren(...items.map(([t, w, day]) => {
      const b = el("button", "m-dk-chip" + (day ? " day" : ""), t);
      b.type = "button";
      b.addEventListener("mousedown", (e) => e.preventDefault());
      b.addEventListener("click", () => { inp.value = w; o.run(w); });
      return b;
    }));
  }
  import("./retention/daily-pick.js").then(async (m) => {
    try { const w = m.wordOfDay(await m.loadWords("en"), "en"); dayW = w ? w.w : ""; paintRec(); } catch (e) {}
  });
  new MutationObserver(() => requestAnimationFrame(sync)).observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  view.addEventListener("scroll", () => requestAnimationFrame(sync), { capture: true, passive: true });
  inp.addEventListener("input", paintRec); inp.addEventListener("focus", paintRec); inp.addEventListener("blur", () => setTimeout(paintRec, 150));
  /* vuốt xuống từ mép trên vùng kết quả = đóng */
  let sy = 0, sx = 0, on = false;
  view.addEventListener("touchstart", (e) => { const t = e.touches[0]; on = t.clientY - view.getBoundingClientRect().top < 64 && cards().length > 0; sy = t.clientY; sx = t.clientX; }, { passive: true });
  view.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    if (on && t.clientY - sy > 80 && Math.abs(t.clientX - sx) < 60) o.close();
    on = false;
  }, { passive: true });
  /* chiều cao thanh đáy → biến CSS để chừa chỗ cho nội dung */
  let lastH = -1;
  const setH = () => { if (de.classList.contains("m-dk-kb")) return; const h = Math.round(dock.offsetHeight); if (h === lastH) return;   /* bàn phím mở: không đo (hàng acts ẩn) → layout đứng yên */ lastH = h; de.style.setProperty("--dk-h", h + "px"); window.dispatchEvent(new Event("resize")); };   /* resize: deck-pager đo lại vùng thẻ (--dk-max) */
  if (window.ResizeObserver) new ResizeObserver(setH).observe(dock); else setH();
  watchDockPad(dock, view, de);
  sync(); paintRec();
  return { dock, pgMount, sync, paintRec };
}
export const isMobile = () => mq.matches;
