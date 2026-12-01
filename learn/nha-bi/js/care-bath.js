/* TẮM: 3 bước kéo thả thật. 1) xà phòng cọ lên người → bọt nổi (tốn 1 xà phòng); 2) vòi sen xả → hết bọt, hết bùn, lông ướt; 3) khăn lau → lông khô bóng, sạch 100%.
   Chạm một món (không kéo) = tự làm bước đó. Mỗi bước tích "quãng đường cọ" trên người bé cún tới 100%. */
(function (N) {
  "use strict";
  var B = { stage: 0, v: 0, last: null, mud0: 0 }, rain = null;
  var GOAL = function () { return N.petRect().width * 3; };
  /* HIỆU ỨNG VÒI SEN: chùm nước nhiều tia toả hình nón + hơi nước; nước BẮN TUNG TOÉ khi chạm thú; thú rung; VŨNG NƯỚC lan dưới chân; bong bóng bay lên; xong thì CẦU VỒNG + lấp lánh */
  function mkRain() {
    var r = document.createElement("div"), h = "", i; r.className = "rain";
    for (i = 0; i < 40; i++) h += '<u style="--x:' + (Math.random() * 12 - 6).toFixed(1) + "cqw;--dx:" + (Math.random() * 7 - 3.5).toFixed(1) + "cqw;--d:" + (Math.random() * .6).toFixed(2) + "s;--t:" + (.42 + Math.random() * .38).toFixed(2) + "s;--l:" + (2 + Math.random() * 2.6).toFixed(1) + 'cqw"></u>';
    r.innerHTML = h + '<b class="mist"></b>'; return r;
  }
  function splash(x, y) {
    var rm = N.$("rm"), rr = rm.getBoundingClientRect(), i, e;
    for (i = 0; i < 6; i++) { e = document.createElement("i"); e.className = "spl"; var a = Math.random() * Math.PI - Math.PI;   /* nửa vòng trên */
      e.style.cssText = "left:" + (x - rr.left) + "px;top:" + (y - rr.top) + "px;--sx:" + (Math.cos(a) * (3 + Math.random() * 5)).toFixed(1) + "cqw;--sy:" + (Math.sin(a) * (3 + Math.random() * 5) + 2).toFixed(1) + "cqw"; rm.appendChild(e); N.later(function (n) { return function () { n.remove(); }; }(e), 650); }
  }
  function puddle(r, v) {
    var rm = N.$("rm"), rr = rm.getBoundingClientRect(), p = B.pud;
    if (!p) { p = B.pud = document.createElement("div"); p.className = "puddle"; rm.appendChild(p); }
    p.style.left = (r.left + r.width / 2 - rr.left) + "px"; p.style.top = (r.bottom - rr.top - r.height * .03) + "px"; p.style.width = (r.width * (.5 + v / 100 * .9)).toFixed(0) + "px"; p.style.opacity = Math.min(1, .35 + v / 100);
  }
  function bubble(r) {
    var rm = N.$("rm"), rr = rm.getBoundingClientRect(), e = document.createElement("i"), s = 1.6 + Math.random() * 2.6; e.className = "bub";
    e.style.cssText = "left:" + (r.left + r.width * (.2 + Math.random() * .6) - rr.left) + "px;top:" + (r.top + r.height * (.3 + Math.random() * .5) - rr.top) + "px;width:" + s + "cqw;height:" + s + "cqw;--bx:" + (Math.random() * 6 - 3).toFixed(1) + "cqw"; rm.appendChild(e); N.later(function () { e.remove(); }, 1500);
  }
  function shower(x, y) {   /* gọi mỗi lần vòi sen di chuyển trên người thú */
    var now = Date.now(); if (B.sp && now - B.sp < 90) return; B.sp = now; var r = N.petRect();
    splash(x, y); if (Math.random() < .5) bubble(r); puddle(r, B.v);
    if (!B.wg || now - B.wg > 700) { B.wg = now; N.petAnim("wig", 500); N.sfx.splash(); }
  }
  function rainbow() {
    var e = document.createElement("div"), rm = N.$("rm"); e.className = "rbow"; rm.appendChild(e); N.later(function () { e.remove(); }, 2600);
    var r = N.petRect(), i; for (i = 0; i < 10; i++) N.puff(rm, r.left + r.width * Math.random(), r.top + r.height * (.1 + Math.random() * .7), "✨", "sparkle");
  }
  function foam(x, y) {
    var f = N.$("foam"), r = f.getBoundingClientRect(); if (f.children.length > 46) return;
    var i = document.createElement("i"), s = 8 + Math.random() * 9;
    i.style.cssText = "width:" + s + "%;height:" + s + "%;left:" + ((x - r.left) / r.width * 100 - s / 2) + "%;top:" + ((y - r.top) / r.height * 100 - s / 2) + "%"; f.appendChild(i);
    if (Math.random() < .3) N.sfx.pop();
  }
  function stageUp() {
    if (B.stage === 0) { var S = N.store.get(); S.inv.soap = Math.max(0, S.inv.soap - 1); N.store.save(); }   /* xà phòng tốn 1 sau bước cọ */
    B.v = 0; B.last = null; B.stage++; N.renderTray();
    if (B.stage === 1) { N.setExp("cun", 0); N.toast("Bọt thơm rồi! Giờ xả nước nào", 1800); N.say("Thơm quá!", "", 1400); }
    else if (B.stage === 2) { N.sfx.splash(); rainbow(); N.setExp("cun-wet"); N.$("foam").classList.add("out");
        N.later(function () { N.$("foam").innerHTML = ""; N.$("foam").classList.remove("out"); }, 800); N.toast("Giờ lau khô nhé", 1600); }
    else done();
  }
  function done() {
    if (B.pud) { var pd = B.pud; B.pud = null; pd.style.opacity = 0; N.later(function () { pd.remove(); }, 900); }
    var D = N.store.D(); N.store.setStat("c", 100); N.$("pw").style.setProperty("--mud", "0"); N.setExp("cun-joy", 2200); N.petAnim("wig", 1600); N.sfx.good();
    var r = N.petRect(); for (var i = 0; i < 5; i++) N.puff(N.$("rm"), r.left + r.width * (.25 + Math.random() * .5), r.top + r.height * (.2 + Math.random() * .5), "✨", "sparkle");
    N.say(N.rnd(D.say.wash), "", 1900); B.stage = 0; B.v = 0; N.gainLove(6); N.doneQuest("bath"); N.renderTray(); N.hearts(3);
  }
  function scrub(x, y) {
    if (!N.overPet(x, y)) { B.last = null; return; }
    if (B.last) B.v += Math.hypot(x - B.last[0], y - B.last[1]) / GOAL() * 100; B.last = [x, y];
    if (B.stage === 0) { foam(x, y); } else if (B.stage === 1) { shower(x, y); N.$("foam").style.opacity = Math.max(.15, 1 - B.v / 100);
        N.$("pw").style.setProperty("--mud", (B.mud0 * (1 - Math.min(1, B.v / 100))).toFixed(2)); }
    if (B.v >= 100) stageUp();
  }
  function auto() {   /* chạm = tự làm bước hiện tại */
    var r = N.petRect(), n = 0, ar = null; if (B.stage === 1) { var rm = N.$("rm").getBoundingClientRect(); ar = mkRain(); ar.style.left = (r.left + r.width / 2 - rm.left) + "px"; ar.style.top = (r.top - rm.top - r.height * .55) + "px"; N.$("rm").appendChild(ar); }
    var t = setInterval(function () {
      n++; var x = r.left + r.width * (.25 + Math.random() * .5), y = r.top + r.height * (.3 + Math.random() * .5); B.last = [x - 20, y]; B.v += 18; if (B.stage === 0) foam(x, y);
      if (B.stage === 1) { N.$("foam").style.opacity = Math.max(.15, 1 - B.v / 100); N.$("pw").style.setProperty("--mud", (B.mud0 * (1 - Math.min(1, B.v / 100))).toFixed(2)); }
      if (B.stage === 1) shower(x, y);
      if (B.v >= 100 || n > 9) { clearInterval(t); if (ar) ar.remove(); N.busy = false; B.v = 100; stageUp(); }
    }, 130); N.busy = true;
  }
  var C = N.care.bath = {
    enter: function () { B = { stage: 0, v: 0, last: null, mud0: 0, pud: null }; N.$("foam").innerHTML = ""; N.petX(50); },
    leave: function () { if (B.pud) { B.pud.remove(); B.pud = null; } N.$("foam").innerHTML = ""; if (rain) { rain.remove(); rain = null; } if (N.exp === "cun-wet") N.setExp("cun"); },
    items: function (S) {
      return [{ id: "soap", img: "xa-phong", n: S.inv.soap, off: B.stage !== 0 || (S.inv.soap < 1), on: B.stage === 0 && S.inv.soap > 0, label: "Xà phòng" },
        { id: "shower", img: "voi-sen", off: B.stage !== 1, on: B.stage === 1, label: "Vòi sen" }, { id: "towel", img: "khan", off: B.stage !== 2, on: B.stage === 2, label: "Khăn lau" }];
    },
    offMsg: function (it) {
      if (it.id === "soap") return B.stage === 0 && N.store.get().inv.soap < 1 ? "Hết xà phòng! Học một bài để nhận thêm" : "Đã xà phòng rồi";
      return it.id === "shower" ? "Xà phòng xong rồi mới xả nước" : "Xả nước xong rồi mới lau";
    },
    empty: function () { return ""; },
    start: function (it) { B.last = null; B.mud0 = parseFloat(N.$("pw").style.getPropertyValue("--mud")) || 0; if (it.id === "shower") { rain = mkRain();
        N.$("rm").appendChild(rain); N.sfx.splash(); } },
    move: function (it, x, y) {
      if (["soap", "shower", "towel"][B.stage] !== it.id) return;   /* bước đã đổi giữa lúc kéo: bỏ qua */
      if (rain) { var r = N.$("rm").getBoundingClientRect(); rain.style.left = (x - r.left - 12) + "px"; rain.style.top = (y - r.top - 6) + "px"; }
      scrub(x, y);
    },
    up: function () { if (rain) { rain.remove(); rain = null; } B.last = null; },
    tap: function (it) { if (N.busy) return; B.mud0 = parseFloat(N.$("pw").style.getPropertyValue("--mud")) || 0; N.sfx.tap(); auto(); }
  };
})(window.NB);
