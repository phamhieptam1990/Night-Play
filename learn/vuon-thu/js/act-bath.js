/* TẮM BỌT (tiếng Việt): mỗi câu đúng → một đợt BỌT XÀ BÔNG phủ thêm lên thú (tối đa ~27 cụm, bọt nhỏ bay lên); trả lời xong → VÒI SEN xối: đầu sen rung, tia nước rơi, hơi nước toả, bọt trôi dần, thú bóng sáng, rồi mới thưởng xà phòng. CSS: css/55-bath.css. */
(function (V) {
  "use strict";
  var SHOWER = '<svg viewBox="0 0 140 54" aria-hidden="true"><rect x="66" y="0" width="8" height="20" fill="#9AA7B8"/><rect x="62" y="16" width="16" height="6" rx="2" fill="#7F8DA1"/><circle cx="70" cy="24" r="7" fill="#8795A8"/><path d="M34 32c10-8 62-8 72 0l-6 8H40z" fill="#CBD5E3" stroke="#8795A8" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="70" cy="41" rx="36" ry="7" fill="#A5B2C4" stroke="#8795A8" stroke-width="2.5"/><path d="M44 31c8-3 18-4 26-4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>' +
    [[44, 41], [54, 43], [64, 44], [76, 44], [86, 43], [96, 41], [49, 39], [59, 40], [70, 40], [81, 40], [91, 39]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="1.7" fill="#5E6C80"/>'; }).join("") + "</svg>";
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function node(t, css) { var e = document.createElement(t); e.style.cssText = css || ""; return e; }
  function blob() { var s = rnd(15, 32); return node("i", "left:" + rnd(12, 88).toFixed(1) + "%;top:" + rnd(24, 86).toFixed(1) + "%;width:" + s.toFixed(1) + "%;--d:" + rnd(0, .3).toFixed(2) + "s;--w:" + rnd(0, 1.1).toFixed(2) + "s"); }
  function drops(rain) {   /* tia nước (u) + gợn nước ở chân (s) */
    var h = "", i; for (i = 0; i < 46; i++) h += '<u style="--x:' + rnd(3, 94).toFixed(1) + '%;--l:' + rnd(12, 22).toFixed(0) + "px;--t:" + rnd(.45, .8).toFixed(2) + "s;--d:" + rnd(0, .8).toFixed(2) + "s;--r:" + rnd(-4, 7).toFixed(1) + 'deg"></u>';
    for (i = 0; i < 7; i++) h += '<s style="--x:' + rnd(8, 84).toFixed(0) + "%;--d:" + rnd(0, .6).toFixed(2) + 's"></s>';
    rain.innerHTML = h;
  }
  V.bath = function (back) {
    var P = V.panel("Tắm bọt", back), b = V.careWho(), q = V.el("div", "ac-q"), st = V.el("div", "bt-stage"), head = V.el("div", "bt-head", SHOWER), rain = V.el("div", "bt-rain"),
      body = V.el("div", "bt-body"), foam = V.el("div", "bt-foam"), bub = 0, tick;
    body.appendChild(V.pic(b, "big")); body.appendChild(foam); st.appendChild(head); st.appendChild(rain); st.appendChild(body);
    P.body.innerHTML = V.pill(); P.body.appendChild(st); P.body.appendChild(q);
    tick = setInterval(function () {   /* bọt nhỏ bay lên từ chỗ có xà bông; tự dừng khi đóng cửa sổ */
      if (!document.body.contains(P.ov)) return clearInterval(tick);
      if (foam.querySelector("i:not(.wash)") && foam.children.length < 70) { var s = rnd(6, 13).toFixed(0) + "px", e = node("b", "--x:" + rnd(15, 85).toFixed(0) + "%;--s:" + s + ";--t:" + rnd(1.6, 2.6).toFixed(1) + "s;--dx:" + rnd(-14, 14).toFixed(0) + "px"); foam.appendChild(e); setTimeout(function () { e.remove(); }, 2800); }
    }, 380);
    V.quiz(q, { n: 3, onOk: function () { for (var i = 0; i < 9; i++) foam.appendChild(blob()); },
      done: function (w) {
        q.innerHTML = ""; for (var i = foam.children.length; i < 18; i++) foam.appendChild(blob());   /* đủ bọt dù trả lời ít câu */
        drops(rain); rain.classList.add("on"); head.classList.add("on");
        [].forEach.call(foam.querySelectorAll("i"), function (e) { e.classList.add("wash"); }); body.classList.add("wet");
        setTimeout(function () { rain.classList.remove("on"); head.classList.remove("on"); foam.innerHTML = ""; for (var k = 0; k < 7; k++) foam.appendChild(node("em", "--x:" + rnd(5, 85).toFixed(0) + "%;--y:" + rnd(10, 80).toFixed(0) + "%;--d:" + (k * .12).toFixed(2) + "s")).textContent = "✨"; }, 2500);
        setTimeout(function () { clearInterval(tick); var n = V.walAdd("soap", w ? 2 : 3); V.say(b.name + " sạch bong rồi!"); V.careFinish(P, b.name + " sạch bong! +🧼" + n); }, 3400);
      } });
  };
})(window.VT);
