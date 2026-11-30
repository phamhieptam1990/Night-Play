/* PHỤC VỤ KHÁCH: khách nhiều nước xếp hàng (số khách theo hạng quán; mỗi 5 khách là "giờ cao điểm" 3 khách cùng lúc), chỉ nói tiếng Anh, có thanh kiên nhẫn. Chạm khách → nghe đơn → chạm món lên khay → bấm chuông. Đúng: xu tip + quà lưu niệm. */
(function () {
  "use strict";
  const A = "../quan-kem/art/g1/khach-", el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const say = t => { try { if (window.NPTTS) NPTTS.speak(t, { lang: "en" }); } catch (e) {} };
  KC.el = el; KC.say = say;
  KC.serve = onEnd => {
    const ov = el("div", "kcx"), card = el("div", "kcx-card"); ov.appendChild(card); document.body.appendChild(ov);
    const lv = KC.shopLv(), nats = KC.nations(), menu = KC.menuFor(lv); let cs = [], sel = -1, tray = {}, tm = 0, busy = false, sinceRush = 0;
    const head = el("div", "kcx-h"), row = el("div", "kcx-row"), bub = el("div", "kcx-bub"), grid = el("div", "kcx-menu"), trayEl = el("div", "kcx-tray"), acts = el("div", "kcx-acts");
    const x = el("button", "kcx-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Close");
    [head, row, bub, grid, trayEl, acts, x].forEach(e => card.appendChild(e));
    const close = () => { clearInterval(tm); ov.remove(); if (onEnd) onEnd(); }; x.onclick = close;
    const mk = () => {
      const night = KC.night() && Math.random() < .4, n = night ? { id: "vip", flag: "🌙", name: "VIP", from: "the night market", say: "Good evening!", pet: "gau" } : nats[Math.floor(Math.random() * nats.length)];
      return { n: n, vip: night, o: KC.makeOrder(lv), p: 1, mood: "cho" };
    };
    const want = () => (sinceRush >= 4 ? 3 : lv >= 5 ? 2 : lv >= 3 ? 2 : 1);
    const fill = () => { const w = want(); while (cs.length < w) cs.push(mk()); if (sel < 0 || !cs[sel]) sel = 0; };
    const paintHead = () => { const w = KC.wal(), nx = KC.nextLv(), ev = KC.event(); head.innerHTML = '<b>Shop Lv ' + lv + '</b><span>🪙 ' + w.coins + '</span><span>🧑 ' + w.served + (nx ? "/" + nx : "") + "</span>" +
      (KC.night() ? '<em class="kcx-tag">🌙 Night market ×2</em>' : "") + (ev ? '<em class="kcx-tag">' + ev.ic + " " + ev.name + " ×2</em>" : "") + (sinceRush >= 4 ? '<em class="kcx-tag rush">🔔 Rush hour!</em>' : ""); };
    const paintRow = () => { row.innerHTML = ""; cs.forEach((c, i) => { const b = el("button", "kcx-c" + (i === sel ? " on" : "") + (c.vip ? " vip" : ""), '<span class="kcx-pet"><img alt="" style="filter:' + KC.tint(c.n.id) + '" src="' + A + c.n.pet + "-" + c.mood + '.svg">' + KC.garb(c.n.id) + '</span><i class="fl">' + c.n.flag + '</i><s><u style="width:' + Math.max(0, c.p * 100).toFixed(0) + "%;background:" + (c.p > .5 ? "#4DB04A" : c.p > .25 ? "#FFB020" : "#E8445C") + '"></u></s>');
      b.type = "button"; b.onclick = () => { if (busy) return; sel = i; tray = {}; paintAll(); hear(); }; row.appendChild(b); }); };
    const hear = () => { const c = cs[sel]; if (c) say(c.n.say + " " + c.o.text); };
    const paintBub = () => { const c = cs[sel]; bub.innerHTML = c ? '<p>“' + c.o.text + '”</p><button type="button" class="kcx-ear" aria-label="Listen">🔊</button><small>' + c.n.name + " · " + c.n.from + "</small>" : ""; const e = bub.querySelector(".kcx-ear"); if (e) e.onclick = hear; };
    const paintTray = () => { trayEl.innerHTML = Object.keys(tray).map(id => { const m = KC.MENU.find(z => z[0] === id); return '<span class="it">' + m[1] + (tray[id] > 1 ? "<b>×" + tray[id] + "</b>" : "") + "</span>"; }).join("") || '<span class="kcx-hint">Tap food to fill the tray</span>'; };
    const paintMenu = () => { grid.innerHTML = ""; menu.forEach(m => { const b = el("button", "kcx-m", "<span>" + m[1] + "</span><b>" + m[2] + "</b>"); b.type = "button";
      b.onclick = () => { if (busy || !cs[sel]) return; tray[m[0]] = (tray[m[0]] || 0) + 1; say(m[2]); paintTray(); }; grid.appendChild(b); }); };
    const bell = el("button", "kcx-go", "🔔 Serve"), clr = el("button", "kcx-clr", "↺"); bell.type = clr.type = "button"; clr.setAttribute("aria-label", "Clear"); acts.appendChild(clr); acts.appendChild(bell);
    clr.onclick = () => { tray = {}; paintTray(); };
    bell.onclick = () => {
      const c = cs[sel]; if (!c || busy || !Object.keys(tray).length) return;
      if (!KC.same(tray, c.o.items)) { c.p = Math.max(0, c.p - .15); bub.classList.add("shk"); setTimeout(() => bub.classList.remove("shk"), 400); say("No, sorry. " + c.o.text); tray = {}; paintTray(); paintRow(); return; }
      busy = true; c.mood = "vui"; const w = KC.wal(), tip = Math.round((2 + lv + Math.round(c.p * 3)) * KC.mul() * (c.vip ? 2 : 1)); w.coins += tip; w.served++; sinceRush = sinceRush >= 4 ? 0 : sinceRush + 1;
      let msg = "Thank you! 🪙 +" + tip; const g = c.vip ? ["🌙", "⭐", "🎁"] : c.n.gift;
      if (g) { const miss = g.filter(s => !w.sv[s]); if (miss.length && (c.vip || Math.random() < .4)) { const s = miss[Math.floor(Math.random() * miss.length)]; w.sv[s] = 1; msg += "  Gift: " + s + "!"; } }
      KC.walSave(w); bub.innerHTML = "<p>" + msg + "</p>"; say("Thank you very much!"); paintRow(); paintHead();
      setTimeout(() => { cs.splice(sel, 1); sel = 0; tray = {}; busy = false; if (KC.shopLv() > lv) { say("Your shop is level " + KC.shopLv() + "!"); close(); KC.levelUp && KC.levelUp(); return; } fill(); paintAll(); hear(); }, 1300);
    };
    const paintAll = () => { paintHead(); paintRow(); paintBub(); paintTray(); };
    tm = setInterval(() => { if (busy) return; let left = false; cs.forEach(c => { c.p -= .012; if (c.p <= 0) left = true; });
      if (left) { cs = cs.filter(c => c.p > 0); sel = 0; tray = {}; fill(); paintAll(); } else paintRow(); }, 1000);
    fill(); paintMenu(); paintAll(); hear();
  };
})();
