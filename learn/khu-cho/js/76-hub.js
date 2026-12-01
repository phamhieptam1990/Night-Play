/* QUÁN CỦA EM (nút 🏪 ở HUD): hạng quán, quà mỗi ngày + chuỗi, mở quán phục vụ khách, sổ quà lưu niệm (5 nước × 3 món + quà đêm). */
(function () {
  "use strict";
  const el = KC.el, say = KC.say;
  const panel = (title, onClose) => { const ov = el("div", "kcx"), c = el("div", "kcx-card", "<h2>" + title + "</h2>"), x = el("button", "kcx-x", '<svg viewBox="0 0 24 24" style="width:54%;height:54%;display:block;margin:auto;pointer-events:none" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'), b = el("div", "kcx-body"); x.type = "button"; x.setAttribute("aria-label", "Close"); c.appendChild(b); c.appendChild(x); ov.appendChild(c); document.body.appendChild(ov);
    const P = { ov, body: b, close: () => { ov.remove(); if (onClose) onClose(); } }; x.onclick = P.close; return P; };
  KC.album = () => {
    const w = KC.wal(), P = panel("Souvenirs"); let h = '<div class="kcx-alb">', n = 0, tot = 0;
    KC.NATIONS.concat([{ flag: "🌙", name: "Night", gift: ["🌙", "⭐", "🎁"] }]).forEach(nt => { h += '<div class="kcx-nt"><b>' + nt.flag + " " + nt.name + "</b>" + nt.gift.map(s => { tot++; const has = w.sv[s]; if (has) n++; return '<span class="' + (has ? "has" : "") + '">' + (has ? s : "❔") + "</span>"; }).join("") + "</div>"; });
    P.body.innerHTML = '<p class="kcx-sub">' + n + "/" + tot + " collected</p>" + h + "</div>";
  };
  KC.levelUp = () => { const lv = KC.shopLv(), P = panel("Level up!"), men = KC.menuFor(lv).length; P.body.innerHTML = '<div class="kcx-big">🏆</div><p class="kcx-ask">Your shop is level ' + lv + '!</p><p class="kcx-sub">New: ' + men + " foods · " + (lv >= 3 ? "longer orders" : "bigger orders") + (lv >= 3 ? " · more customers" : "") + "</p>"; };
  const dio = () => { const lv = KC.shopLv(); return '<div class="kcx-dio">' + (lv >= 1 ? "🏪" : "") + " " + "🪑".repeat(Math.min(lv + 1, 5)) + " " + (lv >= 3 ? "🧑‍🍳" : "") + (lv >= 4 ? "🧑‍🍳" : "") + (lv >= 5 ? "🎶" : "") + "<small>Lv " + lv + ": " + (lv + 1) + " tables" + (lv >= 3 ? ", chefs" : "") + "</small></div>"; };
  KC.hub = () => {
    const P = panel("My shop · Grade " + KC.curGrade(), () => { KC.hudSync && KC.hudSync(); KC.syncShopBtn && KC.syncShopBtn(); });
    const draw = () => {
      const w = KC.wal(), ev = KC.event(), nx = KC.nextLv(), got = w.gift === KC.today(), nats = KC.nations();
      P.body.innerHTML = (ev ? '<p class="kcx-ev">' + ev.ic + " " + ev.name + " season: double rewards!</p>" : "") + (KC.night() ? '<p class="kcx-ev night">🌙 Night market is open: VIP customers, double tips!</p>' : "") +
        '<div class="kcx-w"><span>⭐ Lv ' + KC.shopLv() + "</span><span>🪙 " + w.coins + "</span><span>🧑 " + w.served + (nx ? "/" + nx : "") + "</span><span>🔥 " + w.streak + "</span></div>" +
        '<div class="kcx-flags">' + nats.map(n => n.flag).join(" ") + (nats.length < 5 ? " · learn more to meet new friends" : "") + "</div><div class=\"kcx-sub\">" + PI.svg("pot") + " Recipes " + KC.recipesOpen() + "/" + KC.ORDER.length + "</div>" +
        '<button type="button" class="kcx-gift' + (got ? " off" : "") + '">' + (got ? "🎁 Come back tomorrow" : "🎁 Daily gift") + "</button>" +
        '<div class="kcx-grid">' + [["open", "🏪", "Open shop"], ["kitchen", "👩‍🍳", "Kitchen"], ["cashier", "💵", "Cashier"], ["directions", "🗺️", "Directions"], ["swap", "🔁", "Swap stall"], ["album", "🎁", "Souvenirs"]].map(a => '<button type="button" class="kcx-a" data-a="' + a[0] + '"><span>' + a[1] + "</span><b>" + a[2] + "</b></button>").join("") + "</div>" + dio();
      P.body.querySelector(".kcx-gift").onclick = () => { const r = KC.claim(); if (r) { say("Here is your daily gift!"); const t = el("div", "kcx-toast", "🎁 🪙 +" + r.coins + " · " + r.streak + " day streak 🔥" + (r.big ? " · 7-day bonus!" : "")); document.body.appendChild(t); setTimeout(() => t.remove(), 2400); } draw(); };
      [].forEach.call(P.body.querySelectorAll(".kcx-a"), b => { b.onclick = () => { const a = b.dataset.a; if (a === "album") return KC.album(); P.ov.style.display = "none"; (a === "open" ? KC.serve : KC[a])(() => { P.ov.style.display = ""; draw(); }); }; });
    };
    draw(); KC.genFill(draw);
  };
  KC.shopHud = () => { const h = document.querySelector(".wk-hud"); if (!h) return; const b = el("button", "wk-btn", "🏪"); b.type = "button"; b.id = "shopBtn"; b.setAttribute("aria-label", "My shop"); b.onclick = KC.hub; h.appendChild(b); KC.syncShopBtn(); };
  KC.syncShopBtn = () => { const b = document.getElementById("shopBtn"); if (b) b.dataset.n = KC.wal().gift !== KC.today() ? "!" : ""; };
})();
