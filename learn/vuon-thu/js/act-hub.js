/* NHÀ THÚ CON (nút 🏠 ở HUD): quà mỗi ngày + chuỗi ngày + banner sự kiện + sáu hoạt động. Cần ít nhất một thú con đã nở (có kho câu hỏi). */
(function (V) {
  "use strict";
  var ACTS = [["mix", "🧬", "Ghép lai"], ["lost", "🐾", "Thú lạc đường"], ["kitchen", "🍲", "Bếp thú"], ["bath", "🫧", "Tắm bọt"], ["story", "📖", "Kể chuyện"], ["lotus", "🌱", "Nhảy lá sen"], ["book", "📒", "Sổ thú"]];
  V.dayGap = function (a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5); };
  V.claim = function () {   /* nhận quà ngày: chuỗi tăng nếu hôm qua có nhận, quà lớn hơn theo chuỗi; trả về chuỗi quà hoặc null nếu đã nhận */
    var w = V.wal(), t = V.today(); if (w.gift === t) return null;
    w.streak = w.gift && V.dayGap(w.gift, t) === 1 ? w.streak + 1 : 1; w.gift = t; V.walSave(w);
    var big = w.streak % 7 === 0, f = V.walAdd("food", 2 + Math.min(w.streak, 5) + (big ? 8 : 0)), s = V.walAdd("soap", 1 + (w.streak >= 3 ? 1 : 0) + (big ? 3 : 0)); return { food: f, soap: s, streak: w.streak, big: big };   /* ngày thứ 7 liên tiếp: quà lớn */
  };
  V.hub = function () {
    var P = V.panel("Nhà thú con · Lớp " + V.curGrade(), function () { V.build(); V.hudSync(); }), ev = V.event(), w = V.wal(), got = w.gift === V.today();
    function draw() {
      var ready = V.ready(), h = (ev ? '<p class="ac-ev">' + ev.ic + " Mùa " + ev.name + ": thưởng nhân đôi!</p>" : "") + V.pill() +
        '<button type="button" class="ac-gift' + (V.wal().gift === V.today() ? " off" : "") + '">' + (V.wal().gift === V.today() ? "🎁 Quà hôm nay đã nhận · mai quay lại" : "🎁 Nhận quà hôm nay!") + "</button>" +
        (ready ? "" : '<p class="hx-ask">Ấp một quả trứng trước để có bạn thú chơi cùng nhé!</p>') + '<div class="ac-grid">';
      ACTS.forEach(function (a) { h += '<button type="button" class="ac-a" data-a="' + a[0] + '"' + (ready || a[0] === "book" ? "" : " disabled") + "><span>" + a[1] + "</span><b>" + a[2] + "</b></button>"; });
      P.body.innerHTML = h + "</div>";
      P.body.querySelector(".ac-gift").onclick = function () { var r = V.claim(); if (r) { V.say("Quà hôm nay!"); V.toastGift(r); } draw(); };
      [].forEach.call(P.body.querySelectorAll(".ac-a"), function (b) { b.onclick = function () { var a = b.dataset.a; if (a === "book") return V.book(); P.ov.style.display = "none"; V[a](function () { P.ov.style.display = ""; draw(); }); }; });
    }
    draw(); V.genFill(draw);   /* kho câu hỏi lớn nạp xong thì vẽ lại */
  };
  V.toastGift = function (r) { var t = V.el("div", "ac-toast", "🎁 +🍖" + r.food + " +🧼" + r.soap + " · chuỗi " + r.streak + " ngày 🔥" + (r.big ? " · quà tuần!" : "")); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); };
  V.actHud = function () {
    var a = V.el("button", "wk-btn"); a.type = "button"; a.id = "actBtn"; a.setAttribute("aria-label", "Nhà thú con"); a.innerHTML = "🏠"; a.onclick = V.hub;
    var h = document.querySelector(".wk-hud"); if (h) h.appendChild(a); V.actSync();
  };
  V.actSync = function () { var a = document.getElementById("actBtn"); if (a) a.dataset.n = V.ready() && V.wal().gift !== V.today() ? "!" : ""; };
})(window.VT);
