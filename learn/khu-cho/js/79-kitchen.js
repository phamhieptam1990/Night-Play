/* BẾP KHU CHỢ (tiếng Anh): bọc lõi js/kitchen-engine.js. Công thức theo lớp (79-recipes). Xong: 1–3 sao, xu, món vào kho → khách nhận tip tươi. */
(function () {
  "use strict";
  const el = KC.el, say = KC.say, ico = n => PI.svg(n);
  KC.kitchen = back => {
    const tier = KC.curGrade(), ids = KC.ORDER.slice(0, KC.recipesOpen()), R = KC.recipe(ids[Math.floor(Math.random() * ids.length)], tier);
    const ov = el("div", "kcx"), card = el("div", "kcx-card kk"), x = el("button", "kcx-x", '<svg viewBox="0 0 24 24" style="width:54%;height:54%;display:block;margin:auto;pointer-events:none" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'); x.type = "button"; x.setAttribute("aria-label", "Close"); ov.appendChild(card); card.appendChild(x); document.body.appendChild(ov);
    card.insertAdjacentHTML("beforeend", "<h2>Kitchen · " + R.name + "</h2>"); let K;
    const close = () => { if (K) K.stop(); ov.remove(); if (back) back(); }; x.onclick = close;
    const pool = Object.keys(KC.RECIPES).reduce((a, k) => a.concat(KC.RECIPES[k].core), []).filter((v, i, a) => a.indexOf(v) === i);
    K = Kitchen.start(card, { steps: R.steps, tier: tier, speak: say, full: R.say, stepText: KC.stepText, label: id => id, pool: pool, goCls: "kcx-go", slides: true,
      L: { start: "Start", stop: "Stop!", tapBoard: "Tap the board to chop!", again: "Listen again.", perfect: "Perfect!" },
      gate: (box, done, idx, step) => {   /* mở tủ nguyên liệu: 1 câu ở bước đầu và ở bước nấu (câu sinh từ bộ kiểm tra tiếng Anh) */
        if (!KC.qpool().length || !(idx === 0 || (step && step.t === "cook"))) return done(0);
        box.innerHTML = '<p class="kq-gp">Answer to open the pantry 🔒</p><div class="kq-box"></div>'; KC.quiz(box.querySelector(".kq-box"), 1, done);
      },
      finish: info => {
        const stars = info.stars, w = KC.wal(), coins = Math.max(3, Math.round((4 + tier * 2) * stars / 3 * KC.mul())); w.coins += coins; w.dish = w.dish || {}; if (R.menu) w.dish[R.menu] = (w.dish[R.menu] || 0) + 1; KC.walSave(w);
        info.stage.innerHTML = '<div class="kk-plate"><span class="kk-food">' + ico(R.icon) + "</span>" + ico("plate") + "</div>";
        info.say.innerHTML = '<span class="kk-stars">' + [1, 2, 3].map(i => '<i class="' + (i <= stars ? "on" : "") + '">' + ico("star") + "</i>").join("") + "</span>";
        say("Yummy! Your " + R.name.toLowerCase() + " is ready!"); const msg = el("p", "kcx-ask", "Ding! " + ico("coin") + " +" + coins + (R.menu ? "<br><small>" + ico(R.icon) + " in the kitchen: " + w.dish[R.menu] + " · serve it for a fresh tip!</small>" : ""));
        const d = el("button", "kcx-go", "Done"), a = el("button", "kcx-clr", "Cook again"); d.type = a.type = "button"; d.onclick = close; a.onclick = () => { K.stop(); ov.remove(); KC.kitchen(back); };
        card.appendChild(msg); const row = el("div", "kcx-acts"); row.appendChild(a); row.appendChild(d); card.appendChild(row);
      } });
  };
})();
