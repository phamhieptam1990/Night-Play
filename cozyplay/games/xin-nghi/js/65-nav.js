/* ===== ĐIỀU HƯỚNG: nút màn chính, đổi ngôn ngữ, âm thanh, thách đấu ===== */
$("bDaily").onclick = () => begin(fnv("xn|" + dayKey()), "daily", null);
$("bPractice").onclick = () => begin(newSeed(), "practice", null, { lv: LVU });
function relangRes() {
  const g = G; g.reply = replyOf(g.r.out, g.r.pick, g.rBoss);
  $("rBub").textContent = "“" + g.reply + "”"; $("rQT").textContent = T("yours"); $("rSt").textContent = T(g.r.out === "ok" ? "stampOk" : g.r.out === "half" ? "stampHalf" : "stampNo");
  $("rMT").textContent = T("resT", { a: g.turnNo, b: g.cfg.turns }) + " · " + T("pct"); $("bNext").textContent = T("next");
  renderTags(g.r); if (g.end) renderSum();
  $("rVs").textContent = g.end && g.ch ? T("vsC", { a: g.score, b: g.ch.sc }) : "";
}
$("bLang").onclick = () => {
  LANG = LANG === "vi" ? "en" : "vi"; try { localStorage.setItem("lang", LANG); } catch (e) {}
  document.documentElement.lang = LANG; $("ttl").textContent = T("hdr");
  if (!$("home").hidden) renderHome();
  else if (!$("ask").hidden && G) { renderAsk(); if (G.ci >= 0) renderStepB(); }
  else if (!$("res").hidden && G && G.r) relangRes();
};
$("bSnd").onclick = () => { if (window.NPAudio) NPAudio.set(!NPAudio.get()); $("bSnd").textContent = snd() ? "🔊" : "🔇"; };
const openCh = c => { CH = c; $("chH").textContent = "⚔ " + T("ch"); $("chP").textContent = T("chP", { s: c.sc }); $("chGo").textContent = T("chGo"); $("ovCh").hidden = false; };
$("chNo").onclick = () => { $("ovCh").hidden = true; CH = null; };
$("chGo").onclick = () => { const c = CH; $("ovCh").hidden = true; if (c) begin(c.s, "practice", c); };
/* chú thích hai nút: ↻ cùng màn / 🎲 màn mới */
{
  const LEG = { vi: "↻ Xin lại cùng tình huống · 🎲 Tình huống mới", en: "↻ Retry same situation · 🎲 New situation" };
  const sync = () => {
    const l = $("eLeg"), r = $("bRem"); l.hidden = r.hidden; l.textContent = LEG[LANG] || LEG.vi;
    r.title = LANG === "en" ? "Rematch same" : "Chơi lại cùng màn"; $("bAgain").title = LANG === "en" ? "New" : "Màn mới";
  };
  new MutationObserver(sync).observe($("bRem"), { attributes: true, attributeFilter: ["hidden"] });
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  $("bLang").addEventListener("click", () => setTimeout(sync, 30)); sync();
}
