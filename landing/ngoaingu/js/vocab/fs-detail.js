/* Từ vựng (mobile ≤600px): mở chủ đề / kết quả tra / ngữ pháp thì vùng nội dung (#view) vào màn toàn màn hình của khung chung mFs (js/m-fs.js):
   ← / Back / Esc đều quay lại danh sách. Dựa trên trạng thái C.S, theo dõi view bằng MutationObserver. Desktop: không làm gì. */
import { initFitWord } from "./fit-word.js";
import { deckPager } from "./deck-pager.js";
export function initFsDetail(C) {
  const { S, t, ui, topics, view, inp, clr } = C;
  initFitWord(view);
  if (matchMedia("(max-width: 600px)").matches && !document.querySelector("link[data-slide-top-row]")) {   /* ẩn hàng Ôn thẻ/Ôn nhanh cả ở chế độ Danh sách (card-menu.js không chạy) */
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = new URL("../../css/m-slide-top-row.css", import.meta.url).href; l.dataset.slideTopRow = "";
    document.head.append(l);
  }
  let prog = false, dk = null, dictPg = null;   /* dictPg: hàm wire() của deckPager (bộ đếm ‹ 1/N › vào hàng đáy của dock) */
  /* 1 tay: ô tra của trang xuống đáy màn (js/m-dict-dock.js), kết quả có hàng thao tác 🔊 ♥ ‹ 1/N › ngay trên ô tra */
  const host = inp && inp.closest(".vp-search");
  if (host && matchMedia("(max-width: 600px)").matches) {
    import("../m-dict-dock.js").then(({ makeDock }) => {
      dk = makeDock({ ui, box: inp.closest(".vs-box"), mount: host, inp, view, S, run: C.run, page: true, close: () => window.mFs && mFs.isOpen() && mFs.close() });
      document.body.append(dk.dock);
      document.documentElement.classList.add("m-dk-page");
      if (dictPg) dictPg(dk.pgMount);   /* kết quả ?q= tới trước khi dock nạp xong → bộ đếm đang nằm trong view: dời xuống dock */
    }).catch(() => {});
  }
  const detail = () => {
    if (S.q) return "“" + S.q + "”";
    if (S.para) return ui === "en" ? "Translate text" : "Dịch đoạn";   /* chế độ dịch đoạn (para-trans.js) */
    if (S.tab === "grammar") return t("g.tab");
    if (S.tab === "gramlib") return t("gl.tab");
    if (/^(notebook|cefr|ielts|jlpt|topik)$/.test(S.tab)) {   /* Sổ từ, CEFR, IELTS, JLPT, TOPIK: cũng là màn con có ‹ (tên lấy từ mục đang chọn) */
      const lb = document.querySelector(".vp-nav .vp-item.on .vp-lb");
      return (lb && lb.textContent.trim()) || " ";
    }
    if (S.tab === "topics" && S.topic) {
      const tp = topics.find((x) => x.id === S.topic);
      return tp ? tp.title[ui] || tp.title.en : "";
    }
    return "";
  };
  const goBack = () => {
    S.q = "";
    if (inp) inp.value = "";
    if (clr) clr.hidden = true;
    if (S.tab !== "topics") S.tab = "topics";
    S.topic = null;
    C.refresh();
  };
  /* thẻ đang hiện (cho mục YouGlish trong ⋯) + chép bộ đếm "8/20" từ .vs-cnt lên thanh trên */
  const curSlide = () => {
    const tr = view.querySelector(".vs-track");
    if (!tr) return null;
    const r = tr.getBoundingClientRect();
    return [...tr.querySelectorAll(".vs-slide")].find((s) => { const b = s.getBoundingClientRect(); return b.left < r.left + r.width / 2 && b.right > r.left + r.width / 2; }) || null;
  };
  function syncCnt() {
    const el = view.closest(".m-fs") && view.closest(".m-fs").querySelector(".vfs-cnt"), src = view.querySelector(".sp-n");
    if (el && src) el.textContent = "· " + src.textContent;
  }
  new MutationObserver(() => requestAnimationFrame(syncCnt)).observe(view, { childList: true, subtree: true, characterData: true });
  /* kết quả tra NGAY trong trang (ô "Tra một từ"): cùng kiểu thẻ + băng vuốt ngang của Tra từ điển (css/m-dict-v3.css, deck-pager.js) */
  new MutationObserver(() => {
    const on = !!S.q && !!view.querySelector(":scope > .vs-grid > .vc");
    view.classList.toggle("m-dict-view", on);
    if (on && !dictPg) dictPg = deckPager(view, { grid: ".vs-grid", item: ".vc", ui, mount: dk && dk.pgMount });
  }).observe(view, { childList: true });
  /* thanh trên của màn chủ đề: icon chủ đề + nút ⋯ (menu: luyện tình huống, đổi Slide/Danh sách) */
  function decorate(root) {
    const bar = root.querySelector(".m-fs-bar");
    if (!bar) return;
    bar.querySelectorAll(".vfs-x").forEach((n) => n.remove());
    const hasTopic = view.querySelector(".vt-bar");
    if (!hasTopic) return;
    const ic = view.querySelector(".vs-ttl img");
    const ttl = bar.querySelector(".m-fs-title");
    if (ic && ttl) {
      const c = ic.cloneNode(true);
      c.className = "vfs-x vfs-ic";
      c.width = c.height = 24;
      ttl.before(c);
    }
    const cnt = document.createElement("span");
    cnt.className = "vfs-x vfs-cnt";
    bar.appendChild(cnt);
    syncCnt();
    const more = document.createElement("button");
    more.type = "button";
    more.className = "vfs-x vfs-more";
    more.textContent = "⋯";
    more.setAttribute("aria-label", t("more") !== "more" ? t("more") : "⋯");
    more.setAttribute("aria-haspopup", "menu");
    more.onclick = (e) => {
      e.stopPropagation();
      const old = root.querySelector(".vfs-menu");
      if (old) return old.remove();
      const m = document.createElement("div");
      m.className = "vfs-menu m-menu";
      m.setAttribute("role", "menu");
      const a = view.querySelector(".vs-sitlink a");
      const offs = [...view.querySelectorAll(".vt-bar .vt-segb:not(.on)")];
      const add = (txt, fn, ic, ext, sub) => {   /* ic: ô icon màu (css/m-menu-v3.css), ext: mở trang/tab khác → dấu ↗, sub: dòng nhỏ */
        const b = document.createElement("button");
        b.type = "button";
        b.className = "m-menu-it";
        b.setAttribute("role", "menuitem");
        b.dataset.ic = ic;
        if (ext) b.dataset.ext = "1";
        const sp = Object.assign(document.createElement("span"), { textContent: txt });
        if (sub) sp.appendChild(Object.assign(document.createElement("small"), { textContent: sub }));
        b.append(Object.assign(document.createElement("i"), { className: "m-menu-ic" }), sp);
        b.onclick = () => (m.remove(), fn());
        m.appendChild(b);
      };
      /* Ôn thẻ / Ôn nhanh: hàng nút .vs-head của màn chủ đề bị CSS ẩn trên mobile → vào menu, bấm hộ nút gốc */
      [...view.querySelectorAll(":scope > .vs-head > .ng-btn")].forEach((bt) => add((bt.textContent || "").trim(), () => bt.click(), bt.classList.contains("go") ? "study" : "quick"));
      if (a) add(a.textContent.replace(/\s*→\s*$/, ""), () => (location.href = a.href), "sit", true);
      offs.forEach((off) => add(off.textContent, () => off.click(), /slide|card|thẻ/i.test(off.textContent) ? "card" : "list"));
      const yg = curSlide() && curSlide().querySelector(".vc-real-a");
      if (yg) add(yg.textContent.replace(/\s*[↗→]\s*$/, ""), () => window.open(yg.href, "_blank", "noopener"), "yg", true, "YouGlish");
      if (!m.children.length) return;
      root.appendChild(m);
      const away = (ev) => {
        if (!m.contains(ev.target)) m.remove();
        document.removeEventListener("click", away, true);
      };
      setTimeout(() => document.addEventListener("click", away, true), 0);
    };
    bar.appendChild(more);
  }
  /* chạm mép trái/phải thẻ (ngoài nút/chữ) → từ trước/sau */
  view.addEventListener("click", (e) => {
    if (!view.closest(".m-fs") || e.target.closest("button,a,input,mark,[role=button]")) return;
    const tr = e.target.closest(".vs-track");
    if (!tr) return;
    const r = tr.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    const nav = view.querySelectorAll(".vs-sbar .sp-b");
    if (x < 0.16 && nav[0]) nav[0].click();
    else if (x > 0.84 && nav[1]) nav[1].click();
  });
  let queued = false;
  function sync() {
    queued = false;
    const m = window.mFs;
    if (!m || !m.isMobile()) return;
    const ttl = detail();
    /* CỔNG DUY NHẤT cho Ôn thẻ: view đang hiện thẻ ôn (.fl-top) mà chưa nằm trong màn toàn màn hình (đường vào nào quên/ hụt wrapFlashFs) → mở mFs tại đây,
       trang cha không còn ô chọn mục "Tổng quan" / nút Quay lại phía trên. Thẻ ôn biến mất (về Tổng quan…) → bỏ cờ, nhánh dưới đóng màn. */
    const flashing = !!view.querySelector(":scope > .fl-top");
    if (view.dataset.flashFs && !flashing) delete view.dataset.flashFs;
    if (flashing && !ttl && !view.closest(".m-fs")) {
      view.dataset.flashFs = "1";
      if (m.open(view, { title: t("v.study"), onClose: () => { delete view.dataset.flashFs; !prog && C.refresh(); } })) return;
      delete view.dataset.flashFs;
    }
    if (ttl && !view.closest(".m-fs")) {
      m.open(view, { title: ttl, onClose: () => !prog && goBack() });
      decorate(view.closest(".m-fs"));
    } else if (ttl) {
      const root = view.closest(".m-fs");
      const el = root.querySelector(".m-fs-title");
      if (el) el.textContent = ttl;
      decorate(root);
    } else if (view.closest(".m-fs") && !view.dataset.flashFs) {
      prog = true;
      m.close();
      setTimeout(() => (prog = false), 400);
    }
  }
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(sync);
  }).observe(view, { childList: true });
}
