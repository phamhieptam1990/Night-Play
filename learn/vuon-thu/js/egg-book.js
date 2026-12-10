/* SỔ SƯU TẬP thú con: lưới 5 loài × 3 bậc (Thường / Hiếm / Huyền thoại); ô chưa có là bóng đen dấu "?". Chạm thú đã có để nghe tên + từ. */
(function (V) {
  "use strict";
  function say(t) { try { if (window.Voice) Voice.say(t, "def", "vi", {}); else if (window.NPTTS) NPTTS.speak(t, { lang: "vi" }); } catch (e) {} }
  function hyb() {   /* sổ thú lai: 10 ô (5 loài chọn 2) */
    var hy = V.wal().hy, ks = [], i, j, k, h = ""; for (i = 0; i < 5; i++) for (j = i + 1; j < 5; j++) ks.push(V.hyKey(V.SPECIES[i], V.SPECIES[j]));
    ks.forEach(function (k) { h += '<span class="bk-h' + (hy[k] ? " has" : "") + '">' + (hy[k] ? V.hyHtml(k) + "<b>" + V.hyName(k) + "</b>" : "<b>?</b>") + "</span>"; });
    return '<h3 class="bk-t">Thú lai · ' + Object.keys(hy).length + '/10</h3><div class="bk-hg">' + h + "</div>";
  }
  V.book = function () {
    var d = V.dex(), ov = document.createElement("div"), n = Object.keys(d).length, h = "";
    ov.className = "hx"; V.SPECIES.forEach(function (a) {
      V.TONE.forEach(function (t, i) {
        var b = d[a + ":" + i];
        h += '<button type="button" class="bk-c' + (b ? " has" : "") + '" data-k="' + a + ":" + i + '" style="--tc:' + t.c + '"><span class="bk-im t' + i + '">' + (b ? V.toneDeco(i) : "") + '<img alt="" src="' + V.NB + a + '.svg" style="filter:' + (b ? t.f : "brightness(0)") + '"></span>' + (b ? "<b>" + b.name + "</b>" : "<b>?</b>") + "<i>" + t.n + "</i></button>";
      });
    });
    ov.innerHTML = '<div class="hx-card bk"><h2>Sổ thú con · ' + n + "/15</h2><div class=\"bk-g\">" + h + '</div>' + hyb() + '<button type="button" class="hx-x" aria-label="Đóng"><svg viewBox="0 0 24 24" style="width:54%;height:54%;display:block;margin:auto;pointer-events:none" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    ov.querySelector(".hx-x").onclick = function () { ov.remove(); };
    [].forEach.call(ov.querySelectorAll(".bk-c.has"), function (b) { b.onclick = function () { var x = d[b.dataset.k]; say(x.name + ". " + x.word); }; });
    document.body.appendChild(ov);
  };
})(window.VT);
