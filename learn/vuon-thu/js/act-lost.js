/* THÚ LẠC ĐƯỜNG: một bạn thú trốn trong 1 trong 6 bụi cây. Mỗi câu hỏi đúng làm lộ dấu chân → hai bụi sai mờ đi; sau 2 câu còn 2 bụi, bé chọn bụi có thú. Tìm được: thưởng thức ăn + xà phòng. */
(function (V) {
  "use strict";
  V.lost = function (back) {
    var P = V.panel("Thú lạc đường", back), bs = V.babiesNow(), pet = bs[Math.floor(Math.random() * bs.length)], nb = V.curGrade() >= 3 ? 9 : 6, hide = Math.floor(Math.random() * nb), alive = Array.apply(null, Array(nb)).map(function (_, i) { return i; }), q = V.el("div", "ac-q"), grid = V.el("div", "ac-bush"), msg = V.el("p", "hx-ask");
    P.body.innerHTML = V.pill(); msg.innerHTML = pet.name + " đi lạc rồi! Trả lời để lần theo dấu chân 🐾"; P.body.appendChild(msg); P.body.appendChild(grid); P.body.appendChild(q);
    var bush = alive.map(function (i) { var b = V.el("button", "ac-b", "🌳"); b.type = "button"; b.disabled = true; b.onclick = function () { pick(i); }; grid.appendChild(b); return b; });
    function drop() { var wrongs = alive.filter(function (i) { return i !== hide; }), n = 0; V.shuffle(wrongs).slice(0, 2).forEach(function (i) { bush[i].classList.add("gone"); bush[i].innerHTML = "💨"; alive.splice(alive.indexOf(i), 1); n++; }); }
    function pick(i) {
      var ok = i === hide, w = V.wal(); bush.forEach(function (b) { b.disabled = true; });
      bush[i].innerHTML = ok ? "" : "🍃"; if (ok) { bush[i].appendChild(V.pic(pet)); var f = V.walAdd("food", 2), s = V.walAdd("soap", 1); w = V.wal(); w.found++; V.walSave(w); V.say("Tìm thấy " + pet.name + " rồi!"); msg.innerHTML = "Tìm thấy " + pet.name + "! +🍖" + f + " +🧼" + s; }
      else { msg.textContent = "Chưa phải bụi này! Thử lại nhé"; setTimeout(function () { bush.forEach(function (b, j) { b.disabled = alive.indexOf(j) < 0; }); bush[i].innerHTML = "💨"; bush[i].classList.add("gone"); alive.splice(alive.indexOf(i), 1); bush[i].disabled = true; }, 600); return; }
      var d = V.el("button", "hx-ok", "Xong"); d.type = "button"; d.onclick = P.close; P.body.appendChild(d);
    }
    var step = 0; V.quiz(q, { n: nb === 9 ? 3 : 2, onOk: function () { step++; drop(); msg.textContent = "Dấu chân dẫn tới… còn " + alive.length + " bụi!"; }, done: function () { q.innerHTML = ""; msg.textContent = "Thú đang trốn ở bụi nào? Chạm bụi cây!"; bush.forEach(function (b, j) { b.disabled = alive.indexOf(j) < 0; }); } });
  };
})(window.VT);
