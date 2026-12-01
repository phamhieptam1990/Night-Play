/* HOẠT ĐỘNG TIẾNG ANH trong chợ: CASHIER (How much? gom xu cho đủ giá) · DIRECTIONS (nghe chỉ đường, chạm toà nhà đích trên bản đồ) · SWAP (xếp từ thành câu "Can I have…?" để đổi quà bằng xu). */
(function () {
  "use strict";
  const el = KC.el, say = KC.say, shuf = a => a.slice().sort(() => Math.random() - .5), rnd = a => a[Math.floor(Math.random() * a.length)];
  const panel = (title, back) => { const ov = el("div", "kcx"), c = el("div", "kcx-card", "<h2>" + title + "</h2>"), x = el("button", "kcx-x", '<svg viewBox="0 0 24 24" style="width:54%;height:54%;display:block;margin:auto;pointer-events:none" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'), b = el("div", "kcx-body"); x.type = "button"; x.setAttribute("aria-label", "Close"); c.appendChild(b); c.appendChild(x); ov.appendChild(c); document.body.appendChild(ov);
    const P = { body: b, close: () => { ov.remove(); if (back) back(); } }; x.onclick = P.close; return P; };
  const pay = (P, n, msg) => { const w = KC.wal(), c = n * KC.mul(); w.coins += c; KC.walSave(w); P.body.insertAdjacentHTML("beforeend", '<p class="kcx-ask">' + msg + " 🪙 +" + c + "</p>"); const d = el("button", "kcx-go", "Done"); d.type = "button"; d.onclick = P.close; P.body.appendChild(d); };
  KC.cashier = back => {   /* lớp 1-2 một món, giá nhỏ, xu 1/2(/5) · lớp 3 xu thêm 10 · lớp 4-5 hai món, cộng tổng */
    const g = KC.curGrade(), P = panel("Cashier", back), k = g >= 4 ? 2 : 1, its = shuf(KC.MENU.slice(0, 8)).slice(0, k), pr = its.map(() => 2 + Math.floor(Math.random() * (2 + g * 3))), total = pr.reduce((a, v) => a + v, 0), coins = g === 1 ? [1, 2] : g === 2 ? [1, 2, 5] : [1, 2, 5, 10]; let sum = 0;
    const q = k === 1 ? "How much is the " + its[0][2] + "?" : "How much is the " + its[0][2] + " and the " + its[1][2] + "?";
    P.body.innerHTML = '<p class="kcx-ask">“' + q + '”</p><div class="kcx-price">' + its.map((m, i) => m[1] + " <b>$" + pr[i] + "</b>").join(" + ") + '</div><p class="kcx-sub">' + (k > 1 ? "Add them up! " : "") + 'Customer pays: tap coins until it is $' + total + '</p><div class="kcx-sum">$0</div><div class="kcx-coins"></div>';
    say(q + " " + pr.map((v, i) => "The " + its[i][2] + " is " + v + " dollars.").join(" ") + (k > 1 ? " Together?" : "")); const sm = P.body.querySelector(".kcx-sum");
    coins.forEach(v => { const b = el("button", "kcx-coin", "$" + v); b.type = "button"; b.onclick = () => { sum += v; say(String(sum)); sm.textContent = "$" + sum; if (sum === total) { P.body.querySelector(".kcx-coins").remove(); say("Thank you! Here is your " + its.map(m => m[2]).join(" and ")); pay(P, 4 + g, "Thank you!"); } else if (sum > total) { sum = 0; sm.textContent = "$0"; sm.classList.add("shk"); say("Too much! Try again"); setTimeout(() => sm.classList.remove("shk"), 400); } }; P.body.querySelector(".kcx-coins").appendChild(b); });
  };
  const PLACES = [["🏦", "bank"], ["🏥", "hospital"], ["🏫", "school"], ["📮", "post office"], ["🛒", "supermarket"], ["⛲", "fountain"], ["🌳", "park"], ["🍕", "pizza shop"], ["📚", "library"]];
  KC.directions = back => {   /* bản đồ 3×3, "You" ở giữa; "straight" = lên trên */
    const P = panel("Directions", back), five = shuf(PLACES).slice(0, 8), grid = five.slice(0, 4).concat([null], five.slice(4)), ti = grid.indexOf(rnd(five)), tgt = grid[ti], r = Math.floor(ti / 3), c = ti % 3, st = [];
    if (r === 0) st.push("Go straight"); if (r === 2) st.push("Go back"); if (c === 0) st.push("Turn left"); if (c === 2) st.push("Turn right");
    const sp = "Excuse me, where is the " + tgt[1] + "? " + st.join(", then ") + ".";
    P.body.innerHTML = '<p class="kcx-ask">“Where is the ' + tgt[1] + '?”</p><p class="kcx-sub">' + (KC.curGrade() <= 2 ? st.join(" → ") : "Listen carefully!") + '</p><button type="button" class="kcx-ear2">🔊 Listen</button><div class="kcx-map"></div>'; P.body.querySelector(".kcx-ear2").onclick = () => say(sp); say(sp);
    const mp = P.body.querySelector(".kcx-map"); mp.dataset.tgt = tgt[1];
    grid.forEach((p, i) => { const b = el("button", "kcx-bd", p ? p[0] : "📍<small>You</small>"); b.type = "button"; if (!p) b.disabled = true;
      b.onclick = () => { if (i === ti) { say("Yes! This is the " + tgt[1]); b.classList.add("ok"); mp.querySelectorAll("button").forEach(x => { x.disabled = true; }); pay(P, 6, "Great!"); } else { b.classList.add("shk"); say(p[1] + "? No, listen again"); setTimeout(() => b.classList.remove("shk"), 400); } }; mp.appendChild(b); });
  };
  KC.swap = back => {   /* câu dài dần theo lớp */
    const g = KC.curGrade(), P = panel("Swap stall", back), all = KC.NATIONS.reduce((a, n) => a.concat(n.gift), []), item = rnd(all), cost = 3 + g * 2;
    const words = [["I", "want", "this"], ["Can", "I", "have", "this?"], ["Can", "I", "have", "this", "please?"], ["Excuse", "me,", "can", "I", "have", "this", "please?"], ["Excuse", "me,", "could", "I", "have", "this", "please?", "Thank", "you!"]][g - 1], sent = words.join(" "); let got = 0;
    P.body.innerHTML = '<p class="kcx-ask">Ask for it politely!</p><div class="kcx-price">' + item + " <b>🪙 " + cost + '</b></div><div class="kcx-line"></div><div class="kcx-words"></div>';
    const ln = P.body.querySelector(".kcx-line"), wd = P.body.querySelector(".kcx-words"); say(sent);
    words.map((w, i) => i).sort(() => Math.random() - .5).forEach(i => { const b = el("button", "kcx-w1", words[i]); b.type = "button"; b.onclick = () => {
      if (i === got) { got++; b.disabled = true; ln.innerHTML += words[i] + " "; say(words[i]);
        if (got === words.length) { wd.remove(); const w2 = KC.wal(); if (w2.coins >= cost) { w2.coins -= cost; w2.sv[item] = 1; KC.walSave(w2); say("Sure! Here you are."); P.body.insertAdjacentHTML("beforeend", '<p class="kcx-ask">“Sure! Here you are.” ' + item + " −🪙" + cost + "</p>"); } else { say("Sorry, not enough coins."); P.body.insertAdjacentHTML("beforeend", '<p class="kcx-ask">“Sorry, you need ' + cost + ' coins.” 🪙 ' + w2.coins + "</p>"); }
          const d = el("button", "kcx-go", "Done"); d.type = "button"; d.onclick = P.close; P.body.appendChild(d); } }
      else { b.classList.add("shk"); setTimeout(() => b.classList.remove("shk"), 400); } }; wd.appendChild(b); });
  };
})();
