/* ===== CHIA SẺ (điểm cả ván, thẻ ảnh, thách đấu) ===== */
const OUT_E = { ok: "✅", half: "🌓", no: "❌" };
const histEmoji = () => G.hist.map(h => OUT_E[h]).join("");
const outTxt = () => T(G.win ? "stampOk" : "stampNo");
function shareLink() { return location.origin + "/api/share/" + GID + "?ch=" + b64e({ s: G.seed, sc: G.score }) + (LANG === "en" ? "&l=en" : ""); }
function shareText() {
  const b = BOSSES[G.cfg.b[0]], tag = G.mode === "daily" ? " #" + dayNo(dayKey()) : G.dcfg ? "" : " · " + T("lvTag", { n: G.lv + 1 });
  return "📝 " + T("share") + tag + "\n" + b.e + " " + L2([b.vi, b.en]) + "\n" + histEmoji() + " " + (G.win ? "🏖️ " : "") + outTxt() + " · " + G.score + "%"
    + (G.ch ? " · ⚔ " + G.score + " vs " + G.ch.sc + (G.score > G.ch.sc ? " 🎉" : "") : "") + (G.maxRun >= 2 ? " · 🔥×" + G.maxRun : "")
    + "\n“" + G.reason + "”\n💬 “" + G.reply + "”\n" + T("ask") + "\n" + shareLink();
}
function wrap(x, t, mx, lh, x0, y0) {
  const w = t.split(" "); let l = "", y = y0;
  for (const s of w) { const tt = l ? l + " " + s : s; if (x.measureText(tt).width > mx && l) { x.fillText(l, x0, y); y += lh; l = s; } else l = tt; }
  x.fillText(l, x0, y); return y;
}
function drawCard() {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
  const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", b = BOSSES[G.cfg.b[0]];
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, "#2a2160"); g.addColorStop(1, "#0E1020"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = "#fffdf5"; x.beginPath(); x.roundRect(80, 170, 920, 900, 36); x.fill();
  x.textAlign = "center"; x.fillStyle = "#1c1833"; x.font = "800 64px " + F; x.fillText("📝 " + T("share").toUpperCase(), 540, 270);
  x.font = "800 46px " + F; x.fillText(b.e + " " + L2([b.vi, b.en]) + "  " + histEmoji(), 540, 350);
  x.textAlign = "left"; x.font = "600 50px " + F; x.fillStyle = "#333"; wrap(x, "“" + G.reason + "”", 800, 66, 140, 450);
  x.font = "800 44px " + F; x.fillStyle = "#555"; x.fillText("💬 “" + G.reply.slice(0, 60) + (G.reply.length > 60 ? "…" : "") + "”", 140, 760, 800);
  x.save(); x.translate(700, 900); x.rotate(-.14); x.lineWidth = 14;
  const col = G.win ? "#12a150" : "#d7263d"; x.strokeStyle = col; x.fillStyle = col; x.strokeRect(-230, -80, 460, 150);
  x.textAlign = "center"; x.font = "800 96px " + F; x.fillText(outTxt(), 0, 40); x.restore();
  x.textAlign = "left"; x.font = "800 70px " + F; x.fillStyle = "#ff8a3d"; x.fillText(G.score + "%", 140, 960);
  x.font = "600 36px " + F; x.fillStyle = "#777"; x.fillText(T("pct"), 140, 1005);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText(T("ask"), 540, 1190);
  x.font = "800 42px " + F; x.fillStyle = "#a9a3c9"; x.fillText(location.host, 540, 1260);
  return c;
}
$("bShare").onclick = async () => {
  if (!G || !G.done) return;
  const txt = shareText();
  try {
    const cv = drawCard(), blob = await new Promise(r => cv.toBlob(r, "image/png")), f = blob && new File([blob], "xin-nghi.png", { type: "image/png" });
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: txt }); return; }
    if (navigator.share) { await navigator.share({ text: txt }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(txt); toast(T("copied"), 2200); } catch (e) { toast(txt, 3000); }
};
$("bBoard").onclick = () => window.NP && NP.brag();
$("bAgain").onclick = again; $("bRem").onclick = rematch; $("bHome").onclick = () => { G = null; show("home"); renderHome(); };
/* chạm bất kỳ chỗ nào / Space / Enter: lượt tiếp (giữa ván) hoặc ván mới (cuối ván) */
function resAdvance() {
  if (!G || $("res").hidden || performance.now() - lastEnd < 450) return;
  if (!G.end) { $("bNext").click(); return; }
  if (G.done && !(window.NP && NP.helper)) G.ch ? rematch() : again();
}
$("res").addEventListener("click", e => { if (!e.target.closest("button,a")) resAdvance(); });
addEventListener("keydown", e => {
  if (G && !$("res").hidden && (e.key === " " || e.key === "Enter") && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); resAdvance(); }
});
