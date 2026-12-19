/* Hiệu ứng bàn chủ đề: thêm lớp ánh quét + ripple vào mỗi thẻ bài khi bàn được dựng (CSS ở th-desk-fx.css). */
(function () {
  var root = document.getElementById("thApp");
  if (!root || !window.MutationObserver) return;
  function decorate(card) {
    if (card.querySelector(".fx-clip")) return;
    var clip = document.createElement("span"), sh = document.createElement("i"), rp = document.createElement("i");
    clip.className = "fx-clip"; clip.setAttribute("aria-hidden", "true"); sh.className = "fx-sh"; rp.className = "fx-rp";
    clip.append(sh, rp); card.prepend(clip);
    card.addEventListener("pointerdown", function (e) {
      if (card.classList.contains("pt-lock")) return;
      var r = card.getBoundingClientRect();
      rp.style.left = e.clientX - r.left + "px"; rp.style.top = e.clientY - r.top + "px";
      rp.classList.remove("go"); void rp.offsetWidth; rp.classList.add("go");
      if (e.pointerType !== "mouse") { card.classList.remove("fx-tap"); void card.offsetWidth; card.classList.add("fx-tap"); }
    });
  }
  function scan() { root.querySelectorAll(".th-bsys .th-sat").forEach(decorate); }
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();
