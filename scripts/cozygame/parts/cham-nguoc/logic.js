/* Chạm Theo Chiều Ngược — vòng chơi: sinh lượt (spawn) → người chơi chạm (tap) hoặc hết cửa sổ (failWave) → nghỉ → lượt kế. 3 mạng; chạm đúng = điểm + combo; hết lượt còn mạng = thắng.
   Điểm: quỹ 1200 (level 1) → 1800 (level 10) chia đều theo số đề, mỗi lần chạm đúng nhận (0,6 + 0,4×phần cửa sổ còn lại) × (1 + 0,05×combo, tối đa ×1,5); thắng cộng 100 điểm mỗi mạng còn lại (tối đa 3000). */
const rankIdx = s => s >= 2400 ? 4 : s >= 1900 ? 3 : s >= 1300 ? 2 : s >= 700 ? 1 : 0;
const scoreOf = D => Math.min(MAXS, Math.round(D.pts) + D.bonus);
let DIF = (() => { const v = Math.floor(+LS.get("cg-lv", 0)); return v >= 0 && v < CG_MAX ? v : v >= CG_MAX ? CG_MAX - 1 : 0; })();   /* vượt bảng chỉ lặp level cuối */
const lvOf = (seed, mode) => mode === "free" ? Math.min(DIF, CG_MAX - 1) : seed % 3;
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L = LVC[Math.min(lv, CG_MAX - 1)], C = CFG[t] || CFG[0], waves = genWaves(seed, L, C), tot = waves.reduce((a, w) => a + w.c.length, 0);
  const D = { seed, mode, t, lv, L, CF: C, ch: ch || null, waves, n: waves.length, tot, base: (1200 + 600 * Math.min(lv, CG_MAX - 1) / (CG_MAX - 1)) / tot, wi: -1, cur: null, gap: .7, lives: LIVES, pts: 0, bonus: 0, combo: 0, best: 0, ok: 0, miss: 0,
    time: 0, clk: 0, lim: 0, over: false, reason: "end", flash: 0, shake: 0, flipT: 0, pops: [], beat: false, prevBest: 0, dur: 1e9 };
  if (C.clock) D.lim = D.clk = 6 + waves.reduce((a, w) => a + w.gp + .18 + .5 + .3 * (w.c.length - 1), 0);   /* đua giờ: tổng giờ = thời gian ước lượng của một người chơi khá + 6 giây dư */
  return D;
}
function spawn(D) {
  D.wi++; if (D.wi >= D.n) { winNow(D); return; }
  const w = D.waves[D.wi]; D.cur = { w, t: 0, win: w.win, done: w.c.map(() => 0), res: null, rt: 0, wrong: -1 };
  const fl = w.c.some(q => q.f); sfx.cue(fl); if (fl) D.flipT = 1.1;
}
function failWave(D, why, pi) {
  const c = D.cur; if (!c || c.res || D.over) return; c.res = "bad"; c.why = why; c.wrong = pi == null ? -1 : pi; c.rt = .65;
  D.lives--; D.combo = 0; D.miss++; D.flash = 1; D.shake = .5; sfx.bad(); if (window.NPFx) NPFx.buzz([40, 30, 40]); hud();
  if (D.lives <= 0) loseNow(D, "lives");
}
/* chạm ô pi. Trả true nếu đúng */
function tap(D, pi) {
  const c = D && D.cur; if (!c || c.res || D.over) return false;
  const j = c.w.c.findIndex((q, i) => !c.done[i] && q.a === pi); if (j < 0) { failWave(D, "bad", pi); return false; }
  c.done[j] = 1; D.combo++; D.best = Math.max(D.best, D.combo); D.ok++;
  const fr = Math.max(0, 1 - c.t / c.win), gain = Math.round(D.base * (.6 + .4 * fr) * (1 + Math.min(D.combo, 10) * .05)); D.pts += gain;
  D.pops.push({ p: pi, t: .6, s: "+" + gain }); sfx.ok(D.combo); if (D.combo > 0 && D.combo % 5 === 0) sfx.combo(D.combo);
  if (c.done.every(x => x)) { c.res = "ok"; c.rt = .18; } hud(); return true;
}
function winNow(D) {
  if (D.over) return; D.bonus = D.lives * 100; D.over = true; D.reason = "win"; D.cur = null; sfx.end(); NPJuice.confetti($("play"), 24, CONF); burst(14);
  setTimeout(() => { if (G === D) finish(D); }, 900);
}
function loseNow(D, why) {
  if (D.over) return; D.over = true; D.reason = why; sfx.bad(); setTimeout(() => { if (G === D) finish(D); }, 1000);
}
function step(D, dt) {
  if (D.over) return; D.time += dt;
  for (const p of D.pops) p.t -= dt; D.pops = D.pops.filter(p => p.t > 0);
  D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 3); D.flipT = Math.max(0, D.flipT - dt);
  if (D.CF.clock) { D.clk -= dt; if (D.clk <= 0) { D.clk = 0; loseNow(D, "time"); return; } }
  const c = D.cur;
  if (c) {
    if (c.res) { c.rt -= dt; if (c.rt <= 0 && !D.over) { D.cur = null; if (D.wi >= D.n - 1) winNow(D); else D.gap = D.waves[D.wi + 1].gp; } }
    else { c.t += dt; if (c.t >= c.win) failWave(D, "to"); }
  } else if ((D.gap -= dt) <= 0) spawn(D);
  if (Math.floor(D.time * 4) !== D._q) { D._q = Math.floor(D.time * 4); hud(); }
}
function burst(n) {
  if (!isProSk() && n < 12) return;
  const host = $("play"), L = (skinOf().deco || ["🐸", "⭐"]);
  for (let i = 0; i < n; i++) {
    if (host.querySelectorAll(".eb2").length > 30) break;
    const e = document.createElement("i"), a = Math.random() * 6.283, d = 14 + Math.random() * 30; e.className = "eb2"; e.textContent = L[i % L.length];
    e.style.left = "50%"; e.style.top = "42%"; e.style.setProperty("--dx", Math.cos(a) * d + "cqw"); e.style.setProperty("--dy", (Math.sin(a) * d * .8 - 4) + "cqw");
    e.style.setProperty("--rt", (Math.random() * 120 - 60) + "deg"); host.appendChild(e); setTimeout(() => e.remove(), 950);
  }
}
function HUD(D) {
  return [[scoreOf(D), "sc"], ["❤️ " + Math.max(0, D.lives), "lv"], D.CF.clock ? [Math.ceil(D.clk) + "s", "tm"] : [Math.min(D.n, D.wi + 1) + "/" + D.n, "wv"]];
}
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, CG_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "✅ " + D.ok + "/" + D.tot, "🔥 ×" + D.best, (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, CG_MAX - 1)][1], LVN[Math.min(D.lv, CG_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
function snapP(D) {   /* chơi hộ / tiếp tục ván dở: lượt đang chơi + mạng + điểm; đề sinh lại từ hạt giống */
  if (!D || D.over || D.wi < 1) return null;
  return { w: D.wi, l: D.lives, p: Math.round(D.pts), c: D.combo, b: D.best, k: D.ok, m: D.miss, t: Math.round(D.time * 10) / 10, cl: Math.round(D.clk * 10) / 10 };
}
function restoreP(D, p) {
  D.wi = Math.max(-1, Math.min(D.n - 2, (+p.w || 0) - 1)); D.cur = null; D.gap = .8; D.lives = Math.max(1, Math.min(LIVES, +p.l || LIVES)); D.pts = Math.max(0, +p.p || 0);
  D.combo = Math.max(0, +p.c || 0); D.best = Math.max(D.combo, +p.b || 0); D.ok = +p.k || 0; D.miss = +p.m || 0; D.time = +p.t || 0; if (D.CF.clock && p.cl > 0) D.clk = Math.min(D.lim, +p.cl); hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("cg-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
function ruleText() { return G ? T("hint" + G.t) : ""; }
function onBegin(D) { fitCanvas(); $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): 10 level hữu hạn, level 10 phi nhân; chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: CG_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, CG_MAX - 1); LS.set("cg-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
