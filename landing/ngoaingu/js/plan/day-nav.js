/* Màn một ngày của Lộ trình trên mobile (≤600px): thanh 5 bước dạng viên thuốc (giống thanh slide của Từ điển) nằm CHUNG HÀNG với nút "Hoàn thành"
   ở đáy (trong .pl-fin) — ✓ khi xong, ô đang đọc được tô màu nhấn; bấm = cuộn tới thẻ bước đó. Tự gắn khi .pl-day xuất hiện (kể cả trong mFs);
   .pl-fin bị dựng lại sau mỗi lần đánh dấu bước nên nav được gắn lại vào .pl-fin mới. Kiểu: css/m-plan-day-v3.css. */
(() => {
  const mq = matchMedia("(max-width: 600px)"), KEYS = ["s", "b", "f", "r", "k"];
  const scroller = (el) => { for (let a = el.parentElement; a; a = a.parentElement) if (/(auto|scroll)/.test(getComputedStyle(a).overflowY)) return a; return document.scrollingElement; };
  /* nav nằm trong .pl-fin (cùng hàng nút Hoàn thành); chưa có .pl-fin thì để tạm đầu màn */
  function dock(day) {
    const nav = day._pdNav, fin = day.querySelector(".pl-fin");
    if (fin) { if (nav.parentNode !== fin) fin.prepend(nav); } else if (nav.parentNode !== day) day.prepend(nav);
  }
  function build(day) {
    if (day._pdNav) { dock(day); return; }
    const nav = document.createElement("nav"), cards = KEYS.map((k) => day.querySelector('[data-step="' + k + '"]'));
    nav.className = "pd-nav";
    nav.setAttribute("aria-label", document.documentElement.lang === "en" ? "Steps" : "Các bước");
    cards.forEach((c, i) => {
      if (!c) return;
      const b = document.createElement("button"), h = c.querySelector(".pl-h h3");
      b.type = "button";
      b.className = "pd-b pdk-" + KEYS[i];
      b.innerHTML = "<i></i><span></span>";
      b.querySelector("span").textContent = h ? h.textContent : String(i + 1);
      b.setAttribute("aria-label", (i + 1) + ". " + (h ? h.textContent : ""));
      b.onclick = () => c.scrollIntoView({ behavior: "smooth", block: "start" });
      nav.appendChild(b);
    });
    day._pdNav = nav;
    dock(day);
    const sync = () => {
      const top = scroller(day).getBoundingClientRect().top + 8;
      let cur = 0;
      cards.forEach((c, i) => { if (c && c.getBoundingClientRect().top <= top + 40) cur = i; });
      [...nav.children].forEach((b, i) => {
        const c = cards[i], ok = !!(c && c.classList.contains("ok"));
        b.classList.toggle("ok", ok);
        b.classList.toggle("cur", i === cur);
        b.querySelector("i").textContent = ok ? "✓" : String(i + 1);
        if (i === cur) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
    };
    scroller(day).addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
    const mo = new MutationObserver(sync);   // chỉ theo dõi class của thẻ bước (nav nằm trong .pl-day nên không quan sát cả cây — tránh vòng lặp)
    cards.forEach((c) => c && mo.observe(c, { attributes: true, attributeFilter: ["class"] }));
    sync();
  }
  const scan = () => mq.matches && document.querySelectorAll(".pl-day").forEach(build);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
