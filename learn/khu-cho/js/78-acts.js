/* HOẠT ĐỘNG TIẾNG ANH trong chợ: KITCHEN (nghe công thức, chạm nguyên liệu đúng thứ tự) · CASHIER (How much? gom xu cho đủ giá) · DIRECTIONS (nghe chỉ đường, chạm toà nhà đích trên bản đồ) · SWAP (xếp từ thành câu "Can I have…?" để đổi quà bằng xu). */
(function () {
  "use strict";
  const el = KC.el, say = KC.say, shuf = a => a.slice().sort(() => Math.random() - .5), rnd = a => a[Math.floor(Math.random() * a.length)];
  const panel = (title, back) => { const ov = el("div", "kcx"), c = el("div", "kcx-card", "<h2>" + title + "</h2>"), x = el("button", "kcx-x", "✕"), b = el("div", "kcx-body"); x.type = "button"; x.setAttribute("aria-label", "Close"); c.appendChild(b); c.appendChild(x); ov.appendChild(c); document.body.appendChild(ov);
    const P = { body: b, close: () => { ov.remove(); if (back) back(); } }; x.onclick = P.close; return P; };
  const pay = (P, n, msg) => { const w = KC.wal(), c = n * KC.mul(); w.coins += c; KC.walSave(w); P.body.insertAdjacentHTML("beforeend", '<p class="kcx-ask">' + msg + " 🪙 +" + c + "</p>"); const d = el("button", "kcx-go", "Done"); d.type = "button"; d.onclick = P.close; P.body.appendChild(d); };
  const RECIPE = [["Sandwich", ["🍞", "🧀", "🍅", "🍞"], ["bread", "cheese", "tomato", "bread"]], ["Pizza", ["🫓", "🍅", "🧀", "🍄"], ["dough", "tomato", "cheese", "mushroom"]], ["Salad", ["🥬", "🥕", "🍅", "🥒"], ["lettuce", "carrot", "tomato", "cucumber"]], ["Burger", ["🍞", "🥩", "🥬", "🍞"], ["bun", "meat", "lettuce", "bun"]]];
  KC.kitchen = back => {
    const P = panel("Kitchen", back), r = rnd(RECIPE), sp = "Let's make a " + r[0].toLowerCase() + ". First " + r[2][0] + ", then " + r[2].slice(1).join(", then ") + "."; let k = 0;
    P.body.innerHTML = '<p class="kcx-ask">Make a ' + r[0] + '!</p><button type="button" class="kcx-ear2">🔊 Listen to the recipe</button><div class="kcx-stack"></div><div class="kcx-menu"></div>';
    const st = P.body.querySelector(".kcx-stack"), mn = P.body.querySelector(".kcx-menu"); P.body.querySelector(".kcx-ear2").onclick = () => say(sp); say(sp);
    shuf(r[1].map((e, i) => i).filter((i, j, a) => a.findIndex(z => r[1][z] === r[1][i]) === j)).forEach(i => { const b = el("button", "kcx-m", "<span>" + r[1][i] + "</span><b>" + r[2][i] + "</b>"); b.type = "button";
      b.onclick = () => { say(r[2][i]); if (r[1][i] === r[1][k]) { st.textContent += r[1][k]; k++; if (k >= r[1].length) { say("Yummy! A " + r[0]); mn.remove(); pay(P, 6, "Yummy!"); } } else { b.classList.add("shk"); setTimeout(() => b.classList.remove("shk"), 400); say("Listen again"); } }; mn.appendChild(b); });
  };
  KC.cashier = back => {
    const P = panel("Cashier", back), n = rnd(KC.MENU.slice(0, 8)), price = 3 + Math.floor(Math.random() * 12); let sum = 0;
    P.body.innerHTML = '<p class="kcx-ask">“How much is the ' + n[2] + '?”</p><div class="kcx-price">' + n[1] + ' <b>$' + price + '</b></div><p class="kcx-sub">Customer pays: tap coins until it is $' + price + '</p><div class="kcx-sum">$0</div><div class="kcx-coins"></div>';
    say("How much is the " + n[2] + "? It is " + price + " dollars."); const sm = P.body.querySelector(".kcx-sum");
    [1, 2, 5].forEach(v => { const b = el("button", "kcx-coin", "$" + v); b.type = "button"; b.onclick = () => { sum += v; say(String(sum)); sm.textContent = "$" + sum; if (sum === price) { P.body.querySelector(".kcx-coins").remove(); say("Thank you! Here is your " + n[2]); pay(P, 5, "Thank you!"); } else if (sum > price) { sum = 0; sm.textContent = "$0"; sm.classList.add("shk"); say("Too much! Try again"); setTimeout(() => sm.classList.remove("shk"), 400); } }; P.body.querySelector(".kcx-coins").appendChild(b); });
  };
  const PLACES = [["🏦", "bank"], ["🏥", "hospital"], ["🏫", "school"], ["📮", "post office"], ["🛒", "supermarket"], ["⛲", "fountain"], ["🌳", "park"], ["🍕", "pizza shop"], ["📚", "library"]];
  KC.directions = back => {   /* bản đồ 3×3, "You" ở giữa; "straight" = lên trên */
    const P = panel("Directions", back), five = shuf(PLACES).slice(0, 8), grid = five.slice(0, 4).concat([null], five.slice(4)), ti = grid.indexOf(rnd(five)), tgt = grid[ti], r = Math.floor(ti / 3), c = ti % 3, st = [];
    if (r === 0) st.push("Go straight"); if (r === 2) st.push("Go back"); if (c === 0) st.push("Turn left"); if (c === 2) st.push("Turn right");
    const sp = "Excuse me, where is the " + tgt[1] + "? " + st.join(", then ") + ".";
    P.body.innerHTML = '<p class="kcx-ask">“Where is the ' + tgt[1] + '?”</p><p class="kcx-sub">' + st.join(" → ") + '</p><button type="button" class="kcx-ear2">🔊 Listen</button><div class="kcx-map"></div>'; P.body.querySelector(".kcx-ear2").onclick = () => say(sp); say(sp);
    const mp = P.body.querySelector(".kcx-map"); mp.dataset.tgt = tgt[1];
    grid.forEach((p, i) => { const b = el("button", "kcx-bd", p ? p[0] : "📍<small>You</small>"); b.type = "button"; if (!p) b.disabled = true;
      b.onclick = () => { if (i === ti) { say("Yes! This is the " + tgt[1]); b.classList.add("ok"); mp.querySelectorAll("button").forEach(x => { x.disabled = true; }); pay(P, 6, "Great!"); } else { b.classList.add("shk"); say(p[1] + "? No, listen again"); setTimeout(() => b.classList.remove("shk"), 400); } }; mp.appendChild(b); });
  };
  KC.swap = back => {
    const P = panel("Swap stall", back), w = KC.wal(), all = KC.NATIONS.reduce((a, n) => a.concat(n.gift), []), item = rnd(all), cost = 5; let got = [];
    const words = ["Can", "I", "have", "this", item, "please?"];
    P.body.innerHTML = '<p class="kcx-ask">Ask for it politely!</p><div class="kcx-price">' + item + " <b>🪙 " + cost + '</b></div><div class="kcx-line"></div><div class="kcx-words"></div>';
    const ln = P.body.querySelector(".kcx-line"), wd = P.body.querySelector(".kcx-words"); say("Can I have this, please?");
    shuf(words.map((x, i) => i)).forEach(i => { const b = el("button", "kcx-w1", words[i]); b.type = "button"; b.onclick = () => {
      if (i === got.length) { got.push(i); b.disabled = true; ln.textContent += words[i] + " "; say(words[i] === item ? "this" : words[i]);
        if (got.length === words.length) { wd.remove(); const w2 = KC.wal(); if (w2.coins >= cost) { w2.coins -= cost; w2.sv[item] = 1; KC.walSave(w2); say("Sure! Here you are."); P.body.insertAdjacentHTML("beforeend", '<p class="kcx-ask">“Sure! Here you are.” ' + item + " −🪙" + cost + "</p>"); } else { say("Sorry, not enough coins."); P.body.insertAdjacentHTML("beforeend", '<p class="kcx-ask">“Sorry, you need ' + cost + ' coins.” 🪙 ' + w2.coins + "</p>"); }
          const d = el("button", "kcx-go", "Done"); d.type = "button"; d.onclick = P.close; P.body.appendChild(d); } }
      else { b.classList.add("shk"); setTimeout(() => b.classList.remove("shk"), 400); } }; wd.appendChild(b); });
  };
})();
