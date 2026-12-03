/* Bi Phủ Hết Mê Cung — giao diện ngoài canvas: HUD, chip kết thúc, lưu/khôi phục ván dở, chọn level, nối nút, lên level. */
const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function HUD(D) {
  const u = $("bpH"); if (u) { u.textContent = "💡 " + T("hint") + " ×" + D.hints; u.disabled = D.hints <= 0 || D.over || !!D.anim; }
  const d = $("bpD"); if (d) { d.textContent = "↩ " + T("undo"); d.disabled = D.over || !D.dirs.length || !!D.anim; }
  const v = $("bpU"); if (v) { v.textContent = "↺ " + T("redo"); v.disabled = D.over || !(D.dirs.length || D.anim); }
  return [[scoreOf(D), "sc"], [D.CF.time ? Math.ceil(remain(D)) + "s" : D.CF.moves ? "👣 " + movesLeft(D) : mmss(D.time), "tm"], [D.ncov + "/" + D.nFree, "ex"]];
}
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, BP_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "👣 " + D.moves + "/" + D.par, "🎨 " + D.ncov + "/" + D.nFree, D.nz > 1 ? "🏢 " + D.nz : "", (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, BP_MAX - 1)][1], LVN[Math.min(D.lv, BP_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
function snapP(D) {
  if (!D.dirs.length || D.dirs.length > 150) return null;
  return { d: D.dirs.join(""), m: D.moves, t: Math.round(D.time * 10) / 10, n: D.hints, e: D.erases, u: D.undos, p: Math.round(D.pen) };
}
function restoreP(D, p) {
  for (const ch of String(p.d || "").slice(0, 150)) { const d = +ch; if (d >= 0 && d < 4) roll(D, d, true); if (D.over) break; }
  D.moves = Math.max(D.dirs.length, +p.m || 0); D.time = +p.t || 0; D.hints = Math.max(0, Math.min(3, +p.n || 0)); D.erases = +p.e || 0; D.undos = +p.u || 0; D.pen = +p.p || 0; hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("bp-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
function ruleText() { return G ? T("hint" + G.t, { n: G.par }) : ""; }
function onBegin(D) {
  fitCanvas(); const u = $("bpH");
  if (u && !u._b) { u._b = 1; u.onclick = () => useHint(G); $("bpD").onclick = () => { if (G && undo(G)) hud(); }; $("bpU").onclick = () => { if (G && restart(G)) hud(); }; }
  $("gHint").textContent = ruleText();
}
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): level = bảng LVC (12 level hữu hạn); chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: BP_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, BP_MAX - 1); LS.set("bp-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
