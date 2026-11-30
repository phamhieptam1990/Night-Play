/* GHÉP LAI: chọn hai thú con khác loài, tốn 2 thức ăn → loài lai (nửa trái thú A + nửa phải thú B). Sổ lai có 10 ô (5 loài chọn 2). */
(function (V) {
  "use strict";
  V.hyKey = function (a, b) { return [a, b].sort().join("+"); };
  V.hyHtml = function (k) { var p = k.split("+"); return '<span class="hy"><img alt="" src="' + V.NB + p[0] + '.svg" class="hl"><img alt="" src="' + V.NB + p[1] + '.svg" class="hr"></span>'; };
  V.hyName = function (k) { var p = k.split("+"); return V.KIND[p[0]] + "-" + V.KIND[p[1]]; };
  V.mix = function (back) {
    var P = V.panel("Ghép thú lai", back), sel = [], bs = V.babies(), box = V.el("div", "ac-mix"), info = V.el("p", "hx-ask"), go = V.el("button", "hx-ok", "Ghép! (🍖 2)"); go.type = "button";
    P.body.innerHTML = V.pill(); P.body.appendChild(info); P.body.appendChild(box); P.body.appendChild(go);
    function refresh() {
      info.textContent = sel.length < 2 ? "Chọn hai bạn thú khác loài" : "Sẵn sàng ghép!"; var ok = sel.length === 2 && V.SPECIES.length && sel[0].art !== sel[1].art;
      go.disabled = !ok || V.wal().food < 2; go.textContent = ok && V.wal().food < 2 ? "Cần 🍖 2 (làm bếp thú)" : "Ghép! (🍖 2)";
    }
    bs.forEach(function (b) {
      var c = V.el("button", "ac-chip"); c.type = "button"; c.appendChild(V.pic(b)); c.appendChild(V.el("b", "", b.name));
      c.onclick = function () { var i = sel.indexOf(b); if (i >= 0) sel.splice(i, 1); else { if (sel.length === 2) { sel.shift(); } sel.push(b); } [].forEach.call(box.children, function (e, j) { e.classList.toggle("on", sel.indexOf(bs[j]) >= 0); }); refresh(); };
      box.appendChild(c);
    });
    go.onclick = function () {
      var w = V.wal(), k = V.hyKey(sel[0].art, sel[1].art); if (w.food < 2) return; w.food -= 2; var fresh = !w.hy[k]; w.hy[k] = 1; V.walSave(w);
      P.body.innerHTML = '<div class="hx-egg born">' + V.hyHtml(k) + '</div><p class="hx-name">' + V.hyName(k) + '</p><p class="hx-tone" style="background:#E0457B">' + (fresh ? "Loài lai MỚI!" : "Đã có trong sổ") + '</p>';
      V.say(sel[0].name + " và " + sel[1].name + " ghép thành " + V.hyName(k)); var ok = V.el("button", "hx-ok", "Tuyệt!"); ok.type = "button"; ok.onclick = P.close; P.body.appendChild(ok);
    };
    refresh();
  };
})(window.VT);
