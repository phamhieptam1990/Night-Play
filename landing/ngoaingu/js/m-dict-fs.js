/* Nút nổi TRA TỪ ĐIỂN (điện thoại ≤600px) → mở màn tra từ toàn màn hình bằng mFs (js/m-fs.js). Tái dùng module tra từ của trang Từ vựng (dict.js, vocab-search.js,
   vocab-results.js) bằng import, không sửa tệp vocab. Nút góp ý 💬 chuyển thành icon trên thanh trên của màn tra từ (bấm hộ nút #np-fb-btn của shared/feedback.js).
   Ở trang /tu-vung/ (đã có ô tra) nút chỉ cuộn lên và focus ô tra sẵn có. CSS: css/m-fab.css + css/m-dict-fs.css. */
const d = document, mq = matchMedia("(max-width: 600px)");
const ui = d.body.getAttribute("data-lang") === "en" ? "en" : "vi";
const L = ui === "vi"
  ? { btn: "Tra từ điển", hint: "Hỏi mình từ nào cũng được: tiếng Anh, Nhật, Hàn hoặc Việt.", fb: "Góp ý", fail: "Không tải được dữ liệu tra từ. Kiểm tra mạng rồi thử lại." }
  : { btn: "Dictionary", hint: "Ask me any word: English, Japanese, Korean or Vietnamese.", fb: "Send feedback", fail: "Could not load the dictionary. Check your connection and try again." };
const CSS = ["vocab.css", "vocab-card.css", "vocab-card-row.css", "vocab-more.css", "vocab-forms.css", "vocab-phone.css", "vocab-write.css", "youglish.css", "nightcard.css",
  "m-dict-fs.css", "m-vocab-card.css", "m-dict-v3.css", "m-dict-card-v3.css", "neon-card-light.css"];   /* 2 tệp cuối: thẻ kết quả theo bố cục thẻ Từ vựng + băng vuốt ngang (mobile); thanh tìm đáy: css/m-dict-dock.css do js/m-dict-dock.js nạp */
let host = null, built = null;
function loadCss() {
  CSS.forEach((f) => {
    const h = "/ngoaingu/css/" + f;
    if (d.querySelector('link[href="' + h + '"]')) return;
    const l = d.createElement("link");
    l.rel = "stylesheet";
    l.href = h;
    d.head.appendChild(l);
  });
}
async function build() {
  loadCss();
  const [Dict, { createSearch }, { results }, { loader }, { initFitWord }, { deckPager }, { makeDock }, T] = await Promise.all([
    import("./vocab/dict.js"), import("./vocab/vocab-search.js"), import("./vocab/vocab-results.js"), import("./loader.js"),
    import("./vocab/fit-word.js"), import("./vocab/deck-pager.js"), import("./m-dict-dock.js"),
    fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json()),
  ]);
  const t = (k, v) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
  const S = { filter: "all", tab: "topics", topic: null, q: "", sug: [], act: -1, slang: "en", tview: "slide", sidx: 0 };
  const ctx = { t, ui, onChange() {} };
  const view = d.createElement("div"), hint = d.createElement("p");
  view.className = "vs-view m-dict-view"; view.setAttribute("aria-live", "polite");
  hint.className = "ng-hint m-dict-hint";
  const hm = d.createElement("span"); hm.className = "m-dict-mascot"; hm.append(mascot(), q());
  hint.append(hm, d.createTextNode(L.hint));
  const C = { S, t, ui, P: false, topics: [], ctx, view };
  C.run = async (q) => {
    q = q.trim(); C.hideSug && C.hideSug(); S.q = q;
    host.classList.add("m-dict-done");   /* tra xong / chọn gợi ý: ẩn danh sách gợi ý (CSS), gõ tiếp thì hiện lại */
    if (!q) return C.refresh();
    view.replaceChildren(loader(t("loading")));
    const r = await Dict.lookup(q, S.filter);
    if (S.q === q) results(C, q, r);
  };
  C.refresh = () => view.replaceChildren(hint);
  const { box, inp, clr, hideSug } = createSearch(C);
  Object.assign(C, { inp, clr, hideSug });
  view.replaceChildren(hint);
  inp.addEventListener("input", () => host.classList.remove("m-dict-done"));
  view.addEventListener("scroll", () => C.hideSug());
  host = d.createElement("div");
  host.className = "m-dict-host";
  const dk = makeDock({ ui, box, inp, view, S, run: C.run, close: () => window.mFs && mFs.close() });
  addLangFilter(C, box, ui);   /* 🌐 trong ô tìm: lọc ngôn ngữ (cùng tấm chọn của trang Từ vựng) */
  initFitWord(view); deckPager(view, { grid: ".vs-grid", item: ".vc", ui, mount: dk.pgMount });   /* thẻ kết quả = bố cục thẻ Từ vựng, vuốt ngang; bộ đếm ở hàng thao tác đáy */
  host.append(view, dk.dock);
  d.body.appendChild(host);
  return { inp, run: C.run };
}
async function openDict() {
  const page = d.querySelector("#vpSearch .vs-input");
  if (page) { if (!d.documentElement.classList.contains("m-dk-page")) window.scrollTo({ top: 0, behavior: "smooth" }); page.focus({ preventScroll: true }); return; }
  if (window.mFs && mFs.isOpen()) return;
  try {
    built = built || build();
    const b = await built;
    if (!mFs.open(host, { title: L.btn })) return;
    b.inp.focus({ preventScroll: true });
  } catch (e) {
    built = null;
    alert(L.fail);
  }
}
/* chip lọc ngôn ngữ (ẩn) + nút 🌐 trong ô tìm; chọn → lọc lại kết quả đang xem */
async function addLangFilter(C, box, ui) {
  const g = d.createElement("div"), S = C.S;
  g.className = "vs-filters"; g.hidden = true;
  const paint = () => {
    g.replaceChildren(...[["all", ui === "vi" ? "Tất cả" : "All"], ["en", "EN"], ["ja", "日本語"], ["ko", "한국어"]].map(([k, n]) => {
      const b = d.createElement("button");
      b.type = "button"; b.className = "vs-chip" + (S.filter === k ? " on" : ""); b.textContent = n; if (k !== "all") b.lang = k;
      b.addEventListener("click", () => { S.filter = k; paint(); if (S.q) C.run(S.q); });
      return b;
    }));
  };
  paint(); box.append(g);
  await import("./m-vocab-filter.js").catch(() => {});
  if (window.mVFilter) mVFilter.attach(box.querySelector(".vs-form"), g);
}
/* ảnh linh vật theo bạn đồng hành (js/persona-theme.js đổi src mọi img[data-pt-logo] khi chọn bạn khác) */
function mascot() {
  const im = d.createElement("img"), id = d.documentElement.getAttribute("data-persona");
  im.src = id ? "/ngoaingu/assets/rp/" + id + ".svg" : "/ngoaingu/assets/mascot.svg";
  im.setAttribute("data-pt-logo", "1"); im.alt = ""; im.width = 40; im.height = 40;
  return im;
}
const q = () => { const e = d.createElement("i"); e.className = "m-q"; e.textContent = "?"; e.setAttribute("aria-hidden", "true"); return e; };
function mount() {
  if (d.getElementById("m-dict-btn") || /\/(hoc-cung-ai|learn-with-ai)\/?$/.test(location.pathname)) return;   /* trang Từ vựng đã có ô tra: không cần nút nổi */
  const b = d.createElement("button");
  b.id = "m-dict-btn"; b.type = "button"; b.setAttribute("aria-label", L.btn); b.title = L.btn;
  b.append(mascot(), q());   /* linh vật của bạn đồng hành đang chọn + bong bóng "?" */
  b.setAttribute("aria-haspopup", "menu"); b.setAttribute("aria-expanded", "false");
  b.addEventListener("click", () => (window.mNav ? mNav.toggle() : openDict()));
  d.body.appendChild(b);
}
window.mDict = { open: openDict };
if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", mount); else mount();
