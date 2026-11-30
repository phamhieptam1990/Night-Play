/* Trứng / thú con đặt trên chuồng: chủ đề đã xong mà chưa nở → quả trứng lắc lư (chạm để ấp); đã nở → thú con nhún nhảy (chạm nghe tên + từ). Nút sổ sưu tập ở HUD. */
(function (V) {
  "use strict";
  function say(t) { try { if (window.NPTTS) NPTTS.speak(t, { lang: "vi" }); } catch (e) {} }
  V.eggBadge = function (it) {
    var G = V.curGrade(), rec = V.eggGet(G, it.id), b = document.createElement("span"); b.setAttribute("role", "button"); b.tabIndex = 0;
    if (rec.h) {
      var pe = V.persOf(it.id); b.className = "egg-b baby t" + rec.h.tone + " " + pe.c; b.setAttribute("aria-label", rec.h.name);
      b.innerHTML = V.toneDeco(rec.h.tone) + '<img alt="" src="' + V.NB + rec.h.art + '.svg" style="filter:' + V.TONE[rec.h.tone].f + '">' + (rec.h.tone ? '<i class="spk"></i>' : "");
      b.onclick = function (e) { e.stopPropagation(); say(rec.h.name + ". " + rec.h.word + ". " + pe.say); var t = document.createElement("em"); t.className = "bub"; t.textContent = rec.h.word; b.appendChild(t); setTimeout(function () { t.remove(); }, 1800); };
    } else {
      b.className = "egg-b egg" + (rec.w ? " w" + rec.w : ""); b.setAttribute("aria-label", "Ấp trứng"); b.innerHTML = V.eggSvg(it.id, rec.w) + '<u class="eg-hint">Ấp!</u>';
      b.onclick = function (e) { e.stopPropagation(); V.hatch(it, G, function () { V.build(); V.hudSync(); }); };
    }
    return b;
  };
  V.eggHud = function () {
    var a = document.createElement("button"); a.type = "button"; a.className = "wk-btn"; a.id = "dexBtn"; a.setAttribute("aria-label", "Sổ thú con"); a.innerHTML = "🥚";
    a.onclick = V.book; var h = document.querySelector(".wk-hud"); if (h) h.appendChild(a); V.eggSync();
  };
  V.eggSync = function () { var a = document.getElementById("dexBtn"); if (a) a.dataset.n = Object.keys(V.dex()).length || ""; };
})(window.VT);
