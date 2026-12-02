/* ===== KHỞI ĐỘNG: chơi hộ (NP.state), lên level (NPLevel), thách đấu, xuất XN cho bài đo ===== */
if (window.NP && NP.onPause) NP.onPause(() => {}, () => {});
if (window.NP && NP.state) NP.state(() => {
  if (!G || G.done) return null;
  const s = { seed: G.seed, m: G.mode === "daily" ? "d" : "p", l: G.lv };
  if (G.dcfg) s.d = 1;
  if (G.ch) s.c = G.ch.sc;
  try { const pp = snapP(G); if (JSON.stringify(pp).length < 700) s.p = pp; } catch (e) {}
  if (PF.pro && !PF.pro.trial && PF.ticket) { s.tk = PF.ticket; const sk = PF.skinSel[0]; if (sk && sk !== "basic" && PF.skins[0][sk]) s.sk = sk; }
  return s;
});
/* lên level hữu hạn: level cuối (sếp Không Bao Giờ) không ai qua được */
window.NPLevel && NPLevel.attach({ levels: LV_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.win,
  skip: () => !G || G.mode !== "practice" || G.dcfg || G.fixed,
  go: i => { LVU = clamp(0, LV_MAX - 1, i); LS.set("xn-lvu", LVU); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "practice", null, { lv: LVU }); } });
applySkin(); renderHome(); show("home");
if (passToken() && !(window.NP && NP.helper)) PF.loadPro(false).catch(() => {});
if (window.NP && NP.helper) {
  const st = NP.initialState && typeof NP.initialState === "object" ? NP.initialState : {};
  const seed = Number.isInteger(st.seed) && st.seed >= 0 && st.seed <= 4294967295 ? st.seed : newSeed();
  $("bBoard").hidden = true;
  const ch = Number.isInteger(st.c) && st.c >= 0 && st.c <= 100 ? { s: seed, sc: st.c } : null;
  const go = () => begin(seed, "practice", ch, { lv: Number.isInteger(st.l) ? st.l : LVU, d: !!st.d || st.m === "d", p: st.p });
  if (/^h\.\d{13}\.[A-Za-z0-9_-]{43}$/.test(st.tk || ""))
    PF.loadPro(false, st.tk).then(() => { if (/^[a-z]{3,10}$/.test(st.sk || "") && PF.skins[0][st.sk]) PF.skinSel[0] = st.sk; }).catch(() => {}).finally(go);
  else go();
} else { const c0 = parseCh(location.hash); if (c0) openCh(c0); else if (location.hash === "#daily") $("bDaily").click(); }
window.XN = { rematch, resFx, get G() { return G; }, begin, again, shareText, shareLink, drawCard, parseCh, genSit, evalReq, applyTurn, newRun, setTurn,
  snapP, restoreP, finalScore, holidayNear, fnv, dayKey, dayNo, PF, T, CATS, MODS, BAD, BOSSES, LEVELS, keyOf, get LVU() { return LVU; },
  send(ci, di, mods, own) { G.ci = ci; G.di = di; G.mods = mods || []; G.own = !!own; if (own) $("own").value = own; $("bSend").click(); } };
