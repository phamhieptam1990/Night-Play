/* ===== KẾT QUẢ LƯỢT + TỔNG KẾT VÁN + HIỆU ỨNG ===== */
function finishTurn() {
  const g = G, r = g.r, end = !!g.end;
  lastEnd = performance.now();
  if (end) endRun();
  show("res");
  $("rAv").textContent = bossFace(g.rBoss);
  const st = $("rSt"); st.className = "stamp " + r.out; st.textContent = T(r.out === "ok" ? "stampOk" : r.out === "half" ? "stampHalf" : "stampNo");
  st.style.animation = "none"; void st.offsetWidth; st.style.animation = "";
  $("rBub").textContent = "“" + g.reply + "”"; $("rQT").textContent = T("yours");
  $("rQ").textContent = "“" + g.reason + "”" + (g.mUsed.length ? "  " + g.mUsed.map(id => MODS.find(m => m.id === id).e).join("") : "");
  $("rMT").textContent = T("resT", { a: g.turnNo, b: g.cfg.turns }) + " · " + T("pct");
  $("rPct").textContent = r.p + "%"; $("rBar").style.width = "0";
  requestAnimationFrame(() => requestAnimationFrame(() => $("rBar").style.width = r.p + "%"));
  renderTags(r);
  const helper = !!(window.NP && NP.helper);
  $("bNext").hidden = end; $("bNext").textContent = T("next");
  ["bShare", "bAgain", "bHome"].forEach(id => $(id).hidden = !end || helper);
  $("bBoard").hidden = helper;
  $("bRem").hidden = !end || !(g.ch || g.mode === "daily") || helper;
  $("rSum").hidden = !end; if (end) renderSum();
  $("rVs").textContent = end && g.ch ? T("vsC", { a: g.score, b: g.ch.sc }) + " · " + (g.score > g.ch.sc ? T("win") : g.score < g.ch.sc ? T("lose") : T("tie")) : "";
  setTimeout(() => { r.out === "ok" ? sfx.ok() : r.out === "half" ? sfx.half() : sfx.no(); window.NPArt && NPArt.event(r.out); }, 50);
  sfx.stamp(); if (window.NPFx) NPFx.buzz(r.out === "ok" ? [40, 30, 60] : 30);
  resFx();
  if (end && PF.pro && PF.pro.trial) PF.lockPro();
}
/* dấu hiệu sau khi gửi: sticker + khẩu vị + lặp lý do + trạng thái tin cậy / phép / chuỗi */
function renderTags(r) {
  const g = G, host = $("rTags"); host.innerHTML = "";
  const stk = STICKERS[r.out][r.pick % STICKERS[r.out].length];
  chip(host, stk + " " + BOSSES[g.rBoss].e + " " + L2([BOSSES[g.rBoss].vi, BOSSES[g.rBoss].en]));
  r.why.forEach(w => chip(host, tagText(w, g.rBoss)));
  const lv = leavesLeft(g);
  chip(host, T("trust") + " " + Math.max(0, g.trust)); chip(host, T("leaves", { n: lv % 1 ? lv.toFixed(1) : lv }));
  if (g.run >= 2) chip(host, T("comboChip", { n: g.run }));
}
function endRun() {
  const g = G, sv = getSave(), sc = g.score;
  g.done = true; sv.total++; sv.best = Math.max(sv.best, sc); sv.maxRun = Math.max(sv.maxRun || 0, g.maxRun);
  if (g.mode === "daily") {
    const k = dayKey();
    if (sv.days[k] == null || sc > sv.days[k]) sv.days[k] = sc;
    if (sv.last !== k) {
      const y = new Date(Date.parse(k + "T00:00:00Z") - 864e5).toISOString().slice(0, 10);
      sv.streak = sv.last === y ? sv.streak + 1 : 1; sv.last = k;
    }
  }
  if (g.win && !g.dcfg && !g.fixed && g.lv === LVU) { LVU = Math.min(LV_MAX - 1, g.lv + 1); LS.set("xn-lvu", LVU); }
  LS.set("xn-save", sv);
  window.NP && NP.result({ score: sc, extra: { mode: g.mode, out: g.win ? "ok" : "no", win: g.win, lv: g.dcfg ? 0 : g.lv + 1, ranked: g.mode === "daily", rankHint: T("rankHint") } });
}
function renderSum() {
  const g = G, cfg = g.cfg, never = BOSSES[cfg.b[0]].never;
  const head = g.end === "fired" ? T("fired") : never ? T("never") : g.win ? (g.dcfg ? T("win2") : T("lvWin", { n: g.lv + 1, a: g.pts, b: cfg.need })) :
    g.end === "full" ? T("full") : T("lvLose", { a: g.pts, b: cfg.need });
  $("rSumT").textContent = (g.win ? "🏖️ " : "💼 ") + head;
  $("rSumH").textContent = T("hist") + ": " + histEmoji();
  $("rSumS").textContent = T("sum", { a: g.pts, b: cfg.turns, t: Math.max(0, g.trust), s: g.score });
  const rk = g.score >= 80 ? 4 : g.score >= 60 ? 3 : g.score >= 40 ? 2 : g.score >= 20 ? 1 : 0;
  $("rRank").textContent = "🏅 " + T("rank")[rk] + (g.mode === "daily" ? " · 📅 #" + dayNo(dayKey()) : "");
}
/* hiệu ứng: đóng dấu rung màn hình, chuỗi duyệt liên tiếp trong ván, vượt điểm thách đấu */
function resFx() {
  const host = $("play"), g = G, r = g.r;
  setTimeout(() => {
    NPJuice.shake($("res"));
    if (r.out === "ok") { NPJuice.flash(host, "rgba(80,255,150,.35)"); NPJuice.confetti(host, 14); } else if (r.out === "no") NPJuice.flash(host, "rgba(255,70,90,.3)");
  }, 260);
  if (g.run >= 2) {
    const tier = Math.min(3, g.run - 2);
    setTimeout(() => {
      NPJuice.text(host, L2([I18.vi.cmb[tier], I18.en.cmb[tier]]) + " ×" + g.run, { color: NPJuice.tierColor(tier), top: "30%" });
      sfx.combo(g.run); window.NPArt && NPArt.event("combo", { tier: tier + 1 });
    }, 520);
  }
  if (g.end && g.ch && g.score > g.ch.sc) setTimeout(() => { NPJuice.text(host, T("beat"), { color: "#3ddc84", top: "20%", size: 5.4 }); NPJuice.confetti(host, 26); }, 800);
}
const keepOpts = g => ({ lv: g.lv, d: g.dcfg, fixed: g.fixed });
function rematch() { if (!G) return; const g = G; if (PF.pro && PF.pro.trial) PF.lockPro(); begin(g.seed, g.mode, g.ch, keepOpts(g)); }
function again() { if (G) begin(newSeed(), "practice", null, { lv: LVU }); }
