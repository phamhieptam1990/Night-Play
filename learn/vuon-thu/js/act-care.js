/* CHĂM THÚ gắn chữ: TẮM BỌT (đúng câu nào, vỡ một cụm bọt → thưởng xà phòng) · GIƯỜNG KỂ CHUYỆN (chạm 3-4 tranh theo đúng thứ tự → thưởng cả hai). */
(function (V) {
  "use strict";
  function who() { var b = V.babies(); return b[Math.floor(Math.random() * b.length)]; }
  function finish(P, msg, ok) { P.body.insertAdjacentHTML("beforeend", '<p class="hx-bub">' + msg + "</p>"); var d = V.el("button", "hx-ok", ok || "Xong"); d.type = "button"; d.onclick = P.close; P.body.appendChild(d); }
  V.bath = function (back) {
    var P = V.panel("Tắm bọt", back), b = who(), q = V.el("div", "ac-q"), st = V.el("div", "ac-stage"), foam = V.el("div", "ac-foam", "<i></i><i></i><i></i>");
    st.appendChild(V.pic(b, "big")); st.appendChild(foam); P.body.innerHTML = V.pill(); P.body.appendChild(st); P.body.appendChild(q);
    V.quiz(q, { n: 3, onOk: function (k) { var f = foam.children[k - 1]; if (f) f.classList.add("pop"); },
      done: function (w) { q.innerHTML = ""; var n = V.walAdd("soap", w ? 2 : 3); V.say(b.name + " sạch bong rồi!"); finish(P, b.name + " sạch bong! +🧼" + n); } });
  };
  var STORY = [["Một ngày của bé", ["🌅", "🍚", "🏫", "📚", "🏠", "🌙"]], ["Trồng cây", ["🌱", "💧", "☀️", "🌻", "🍎"]], ["Gà con", ["🥚", "🐣", "🐥", "🍚", "🐔"]], ["Làm bánh", ["🥛", "🥣", "🔥", "🎂", "😋", "🎁"]], ["Trời mưa", ["☁️", "🌧️", "🌈", "☀️", "🌻"]],
    ["Đi chợ", ["🏠", "🛒", "🥕", "🍎", "💵", "🍲"]], ["Cắm trại", ["⛺", "🔥", "🍲", "🌙", "⭐", "🌅"]], ["Nuôi thú", ["🥚", "🐣", "🍚", "🫧", "😋", "🌙"]], ["Đi học", ["🌅", "🍚", "🏫", "📚", "🏠", "🌙"]], ["Cây lớn lên", ["🌱", "💧", "☀️", "🌻", "🍎", "🥕"]]];
  var PANELS = [3, 3, 4, 5, 6];   /* số tranh phải sắp xếp tăng theo lớp */
  function pickStory() { var s = STORY[Math.floor(Math.random() * STORY.length)]; return [s[0], s[1].slice(0, Math.min(s[1].length, PANELS[V.curGrade() - 1]))]; }
  V.story = function (back) {
    var P = V.panel("Giường kể chuyện", back), s = pickStory(), b = who(), next = 0, row = V.el("div", "ac-story"), msg = V.el("p", "hx-ask", b.name + " muốn nghe chuyện “" + s[0] + "”. Chạm tranh theo thứ tự!"), line = V.el("div", "ac-line");
    P.body.innerHTML = V.pill(); P.body.appendChild(V.pic(b, "big")); P.body.appendChild(msg); P.body.appendChild(line); P.body.appendChild(row);
    V.shuffle(s[1].map(function (e, i) { return i; })).forEach(function (i) {
      var c = V.el("button", "ac-card", s[1][i]); c.type = "button";
      c.onclick = function () { if (i !== next) { c.classList.add("shk"); setTimeout(function () { c.classList.remove("shk"); }, 400); return; } c.disabled = true; c.classList.add("ok"); line.innerHTML += s[1][i] + " → "; next++;
        if (next === s[1].length) { var f = V.walAdd("food", 2), so = V.walAdd("soap", 1), w = V.wal(); w.story++; V.walSave(w); V.say("Hết chuyện rồi, chúc " + b.name + " ngủ ngon"); row.remove(); finish(P, "Chúc ngủ ngon! +🍖" + f + " +🧼" + so); } };
      row.appendChild(c);
    });
  };
})(window.VT);
