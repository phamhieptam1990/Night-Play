/* CHĂM THÚ gắn chữ: TẮM BỌT (tệp act-bath.js) · GIƯỜNG KỂ CHUYỆN (chạm 3-4 tranh theo đúng thứ tự → thưởng cả hai). */
(function (V) {
  "use strict";
  function who() { var b = V.babiesNow(); return b[Math.floor(Math.random() * b.length)]; }
  function finish(P, msg, ok) { P.body.insertAdjacentHTML("beforeend", '<p class="hx-bub">' + msg + "</p>"); var d = V.el("button", "hx-ok", ok || "Xong"); d.type = "button"; d.onclick = P.close; P.body.appendChild(d); }
  V.careWho = who; V.careFinish = finish;   /* dùng chung cho act-bath.js (Tắm bọt đã tách tệp riêng) */
  var STORY = [["Một ngày của bé", ["🌅", "🍚", "🏫", "📚", "🏠", "🌙"]], ["Trồng cây", ["🌱", "💧", "☀️", "🌻", "🍎"]], ["Gà con", ["🥚", "🐣", "🐥", "🍚", "🐔"]], ["Làm bánh", ["🥛", "🥣", "🔥", "🎂", "😋", "🎁"]], ["Trời mưa", ["☁️", "🌧️", "🌈", "☀️", "🌻"]],
    ["Đi chợ", ["🏠", "🛒", "🥕", "🍎", "💵", "🍲"]], ["Cắm trại", ["⛺", "🔥", "🍲", "🌙", "⭐", "🌅"]], ["Nuôi thú", ["🥚", "🐣", "🍚", "🫧", "😋", "🌙"]], ["Đi học", ["🌅", "🍚", "🏫", "📚", "🏠", "🌙"]], ["Cây lớn lên", ["🌱", "💧", "☀️", "🌻", "🍎", "🥕"]]];
  var PANELS = [3, 3, 4, 5, 6];   /* số tranh phải sắp xếp tăng theo lớp */
  function pickStory() { var s = STORY[Math.floor(Math.random() * STORY.length)]; return [s[0], s[1].slice(0, Math.min(s[1].length, PANELS[V.curGrade() - 1]))]; }
  V.story = function (back) {
    var P = V.panel("Giường kể chuyện", back), s = pickStory(), b = who(), next = 0, row = V.el("div", "ac-story"), msg = V.el("p", "hx-ask", b.name + " muốn nghe chuyện “" + s[0] + "”. Chạm tranh theo thứ tự!"), line = V.el("div", "ac-line");
    P.ov.firstChild.classList.add("st"); P.body.innerHTML = V.pill(); P.body.appendChild(V.pic(b, "big")); P.body.appendChild(msg); P.body.appendChild(line); P.body.appendChild(row);
    V.shuffle(s[1].map(function (e, i) { return i; })).forEach(function (i) {
      var c = V.el("button", "ac-card", s[1][i]); c.type = "button";
      c.onclick = function () { if (i !== next) { c.classList.add("shk"); setTimeout(function () { c.classList.remove("shk"); }, 400); return; } c.disabled = true; c.classList.add("ok"); line.innerHTML += s[1][i] + " → "; next++;
        if (next === s[1].length) { var f = V.walAdd("food", 2), so = V.walAdd("soap", 1), w = V.wal(); w.story++; V.walSave(w); V.say("Hết chuyện rồi, chúc " + b.name + " ngủ ngon"); row.remove(); finish(P, "Chúc ngủ ngon! +🍖" + f + " +🧼" + so); } };
      row.appendChild(c);
    });
  };
})(window.VT);
