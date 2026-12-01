/* HUD chợ (WorldKit): ←, tổng sao, tổng xu, vòng "số quán mở", nút sách học bài; chạm quán: vào quán hoặc popup chỉ đường học (ít chữ). */
(function () {
  "use strict";
  WorldKit.IC.lock = '<rect x="5" y="10.500" width="14" height="10.500" rx="3" fill="#FFD24D" stroke="#B45309" stroke-width="1.600"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500" stroke="#E2E8F0" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="12" cy="15.500" r="1.800" fill="#B45309"/>';
  WorldKit.IC.shop = '<path d="M3 9l1.500-5h15L21 9" fill="#FF8FA8"/><rect x="4.500" y="9" width="15" height="11" rx="2" fill="#fff"/><rect x="9.500" y="13" width="5" height="7" fill="#7C5CE0"/>';
  WorldKit.IC.hand = '<path d="M9 11V5a1.500 1.500 0 0 1 3 0v5h1V8.500a1.500 1.500 0 0 1 3 0V12l1 .5V10a1.500 1.500 0 0 1 3 0v5c0 3-2 6-6 6-3 0-4-1.500-6-4l-1.500-2.500a1.500 1.500 0 0 1 2.500-1.500z" fill="#FFD9A8" stroke="#C26A1E" stroke-width="1.400"/>';
  const go = it => { const el = document.querySelector('.shop[data-i="' + it.i + '"]'); if (el) el.classList.add("enter"); setTimeout(() => { location.href = it.url; }, 220); };
  KC.tap = i => {
    const IT = KC.items(), it = IT[i]; if (!it) return;
    if (KC.waiting(it, KC.curGrade())) return UnlockFx.celebrate({ title: it.name, img: "../quan-kem/art/g" + (i + 1) + "/sign-2.svg", done: () => { UnlockFx.mark("kc", KC.curGrade() + ":" + it.id); KC.build(); } });   /* tự mở quà: chạm hộp 3 lần */
    if (it.open && !it.done) return WorldKit.popup({ title: it.name, big: [{ img: "../quan-kem/art/g" + (i + 1) + "/sign-2.svg" }, { ic: "book" }],
      html: '<p class="kc-gate">Take the quick test first, then come play in the shop!</p>', acts: [{ ic: "book", go: 1, label: "Take the test", fn: () => go(it), keep: 1 }, { ic: "close", label: "Close" }] });
    /* quầy thứ N mang biển loại quán N (kem · bánh · nước ép · pizza · cà phê): Chơi → vào ĐÚNG loại quán đó (trước đây luôn vào quán của lớp hiện tại nên quầy bánh mở ra quán kem) */
    if (it.open) return WorldKit.popup({ title: it.name, big: [{ img: "../quan-kem/art/g" + (i + 1) + "/sign-2.svg" }, { ic: "play" }],   /* quầy đã học xong: bé chọn CHƠI hay HỌC LẠI, không bị đẩy thẳng vào bài */
      acts: [{ ic: "play", go: 1, label: "Play", href: KC.shopUrl(i + 1) }, { ic: "book", label: "Review", href: it.url }, { ic: "close", label: "Close" }] });
    const dn = IT.filter(x => x.done).length;
    WorldKit.popup({ big: [{ img: "../quan-kem/art/g" + (i + 1) + "/sign-2.svg" }, { ic: "lock" }], html: '<div class="kc-ring">' + KC.ring(dn, IT.length) + "<b>" + dn + "/" + IT.length + "</b></div>",
      acts: [{ ic: "book", go: 1, href: KC.bookUrl(KC.curGrade()) }, { ic: "close" }] });
  };
  KC.hudSync = () => {   /* sau khi đổi lớp: vòng "số quán mở" theo lớp mới */
    const IT = KC.items(), open = IT.filter(d => d.open).length; WorldKit.setLevel(open, IT.length ? open / IT.length : 0);
  };
  KC.hud = () => {
    const D = KC.all(), IT = KC.items(), open = IT.filter(d => d.open).length;
    WorldKit.mount({ back: "../index.html?subj=tanh", bag: () => { location.href = KC.bookUrl(KC.curGrade()); },
      pills: [{ id: "stars", ic: "star", val: D.reduce((a, d) => a + d.stars, 0) }, { id: "coin", ic: "coin", val: D.reduce((a, d) => a + d.coins, 0) }] });
    const hud = document.querySelector(".wk-hud"), a = hud.querySelector("a.wk-btn"), b = hud.querySelector("button.wk-btn");
    if (a) a.setAttribute("aria-label", "Back"); if (b) { b.innerHTML = WorldKit.svg("book"); b.classList.add("kc-book"); b.setAttribute("aria-label", "Lessons"); }
    KC.hudSync();
    document.getElementById("stage").addEventListener("click", e => {
      const w = e.target.closest(".wbtn");
      if (w) { e.stopPropagation(); const G = KC.curGrade(), i = +w.dataset.i; return Wardrobe.pick({ game: "kc", subj: "tanh", G: G, i: i, owner: true, base: "../quan-kem/art/g" + G + "/chu-quan.svg", onPick: KC.build }); }
      const s = e.target.closest(".shop"); if (s) KC.tap(+s.dataset.i); });
  };
})();
