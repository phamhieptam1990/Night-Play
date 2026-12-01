/* BẾP THÚ PRO (tiếng Việt): lõi js/kitchen-engine.js. Mỗi bước phải TRẢ LỜI một câu của chủ đề đã học để "mở tủ" lấy nguyên liệu (hỏi-đáp thật), rồi kéo nguyên liệu vào nồi / cắt / nấu bấm giờ. Công thức khó dần theo lớp; xong thú ăn, thưởng 🍖. */
(function (V) {
  "use strict";
  var NAME = { carrot: "cà rốt", apple: "táo", fish: "cá", milk: "sữa", drumstick: "thịt", lettuce: "rau", rice: "cơm", water: "nước", tomato: "cà chua", mushroom: "nấm", bread: "bánh mì", cucumber: "dưa chuột" };
  var CL = { carrot: "củ cà rốt", apple: "quả táo", fish: "con cá", milk: "cốc sữa", drumstick: "miếng thịt", lettuce: "mớ rau", rice: "bát cơm", water: "cốc nước", tomato: "quả cà chua", mushroom: "cây nấm", bread: "ổ bánh mì", cucumber: "quả dưa chuột" };
  var NUM = ["", "", "hai", "ba"];
  var REC = [{ n: "Cháo cá", core: ["rice", "fish", "water"], chop: [], cook: "Nấu", ic: "bowl" }, { n: "Rau củ trộn", core: ["lettuce", "carrot", "tomato", "cucumber"], chop: ["lettuce", "carrot", "tomato", "cucumber"], cook: "", ic: "salad" },
    { n: "Súp nấm", core: ["mushroom", "carrot", "water", "tomato"], chop: ["mushroom", "carrot", "tomato"], cook: "Nấu", ic: "soup" }, { n: "Sữa táo", core: ["apple", "milk", "bread"], chop: ["apple"], cook: "", ic: "milk" },
    { n: "Cơm thịt", core: ["rice", "drumstick", "lettuce", "tomato"], chop: ["lettuce", "tomato"], cook: "Nấu", ic: "rice" }];
  function text(s) { var nm = CL[s.item]; return s.t === "add" ? "Cho " + (s.n > 1 ? NUM[s.n] + " " : "một ") + nm + " vào nồi." : s.t === "chop" ? "Cắt " + (s.n > 1 ? NUM[s.n] + " " : "một ") + nm + " rồi cho vào nồi." : "Nấu trong " + s.n + " giây."; }
  function build(R, tier) {   /* tier = lớp: 1 thêm 2-3 món · 2 đủ món, có số lượng · 3 có cắt · 4 thêm nấu bấm giờ, chỉ hiện bước hiện tại · 5 số lượng nhiều + nấu lâu hơn */
    var core = tier === 1 ? R.core.slice(0, 3) : R.core, steps = [], chopped = 0;
    core.forEach(function (it, i) { var can = tier >= 3 && R.chop.indexOf(it) >= 0, n = tier >= 5 && (i === 1 || (can && ++chopped === 1)) ? 2 : (tier >= 2 && i === 1 ? 2 : 1); steps.push({ t: can ? "chop" : "add", item: it, n: n }); });
    if (tier >= 4 && R.cook) steps.push({ t: "cook", n: tier >= 5 ? 4 : 3 });
    return steps;
  }
  V.kitchen = function (back) {
    var tier = V.curGrade(), R = REC[Math.floor(Math.random() * REC.length)], steps = build(R, tier), bb = V.babiesNow(), b = bb[Math.floor(Math.random() * bb.length)], K;
    var P = V.panel("Bếp thú · " + R.n, function () { if (K) K.stop(); if (back) back(); }), pool = Object.keys(NAME), full = "Bếp thú nấu " + R.n.toLowerCase() + ". " + steps.map(text).join(" ");
    P.body.insertAdjacentHTML("beforeend", '<div class="ac-stage kk-pet"></div>'); P.body.querySelector(".kk-pet").appendChild(V.pic(b, "big"));
    K = Kitchen.start(P.body, { steps: steps, tier: tier, speak: V.say, full: full, stepText: text, label: function (id) { return NAME[id]; }, pool: pool, goCls: "hx-ok", slides: true,
      L: { start: "Bắt đầu", stop: "Dừng!", tapBoard: "Chạm vào thớt để cắt!", again: "Nghe lại nhé.", perfect: "Chuẩn rồi!" },
      gate: function (box, done) {   /* hỏi 1 câu của chủ đề đã học mới được lấy nguyên liệu */
        box.innerHTML = '<p class="kk-gp">Trả lời để mở tủ nguyên liệu 🔒</p><div class="kk-q"></div>'; var wrong = 0;
        V.quiz(box.querySelector(".kk-q"), { n: 1, done: function (w) { done(w); } });
      },
      finish: function (info) {
        var f = V.walAdd("food", info.stars), pc = tier >= 3 ? 1 : 0, s = pc ? V.walAdd("soap", 1) : 0;
        info.stage.innerHTML = '<div class="kk-plate"><span class="kk-food">' + PI.svg(R.ic) + "</span>" + PI.svg("plate") + "</div>";
        info.say.innerHTML = '<span class="kk-stars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= info.stars ? "on" : "") + '">' + PI.svg("star") + "</i>"; }).join("") + "</span>";
        V.say(b.name + " ăn ngon quá!"); P.body.insertAdjacentHTML("beforeend", '<p class="hx-bub">' + b.name + " no rồi! +🍖" + f + (s ? " +🧼" + s : "") + "</p>");
        var d = V.el("button", "hx-ok", "Xong"), a = V.el("button", "hx-ok kk-again", "Nấu tiếp"); d.type = a.type = "button"; d.onclick = P.close; a.onclick = function () { K.stop(); P.ov.remove(); V.kitchen(back); }; P.body.appendChild(a); P.body.appendChild(d);
      } });
  };
})(window.VT);
