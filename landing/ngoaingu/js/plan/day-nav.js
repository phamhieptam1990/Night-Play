/* Màn một ngày của Lộ trình trên mobile (≤600px): thanh 5 bước dính trên cùng — ô icon màu theo bước (cùng màu danh sách "Hôm nay"),
   ✓ khi xong, ô đang đọc được tô; bấm = cuộn tới thẻ bước đó. Tự gắn khi .pl-day xuất hiện (kể cả trong mFs). Kiểu: css/m-plan-v3.css. */
(() => {
  const mq = matchMedia("(max-width: 600px)"), KEYS = ["s", "b", "f", "r", "k"];
  const scroller = (el) => { for (let a = el.parentElement; a; a = a.parentElement) if (/(auto|scroll)/.test(getComputedStyle(a).overflowY)) return a; return document.scrollingElement; };
  function build(day) {
    if (day.querySelector(":scope > .pd-nav")) return;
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
    day.prepend(nav);
    const sync = () => {
      const top = nav.getBoundingClientRect().bottom + 8;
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
