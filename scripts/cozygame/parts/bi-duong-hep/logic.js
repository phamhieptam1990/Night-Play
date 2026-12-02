/* Bi Lăn Trên Đường Hẹp — luật: bi tự lăn tiến; KÉO ngón tay sang trái/phải để lái (hoặc phím ← →), CHẠM để nhảy qua khe. Ra khỏi mép đường hoặc rơi xuống khe là thua.
   Điểm = quãng đường (tối đa 600) + 25 điểm mỗi đá quý (24 viên) + thưởng về đích (300) + thưởng đi giữa đường (tối đa 150). Loại Tốc độ / Gió mạnh / Ván lắc thêm thử thách riêng. */
const rankIdx = s => s >= 1400 ? 4 : s >= 1100 ? 3 : s >= 800 ? 2 : s >= 450 ? 1 : 0;
const progOf = D => Math.min(1, Math.max(0, D.s) / D.T.len);
const scoreOf = D => Math.round(progOf(D) * 600) + D.got.size * 25 + D.bonus;
let DIF = (() => { const v = Math.floor(+LS.get("bh-lv", 1)); return v >= 0 && v < BH_MAX ? v : v >= BH_MAX ? BH_MAX - 1 : 1; })();   /* vượt bảng chỉ lặp level cuối */
const lvOf = (seed, mode) => mode === "free" ? DIF : seed % 3;
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L = LVC[Math.min(lv, BH_MAX - 1)], C = CFG[t] || CFG[0], T = genTrack(seed, L, C.spd);
  return { seed, mode, t, lv, CF: C, ch: ch || null, L, T, v: T.v, s: 0, x: 0, tx: 0, jz: 0, jv: 0, air: false, jbuf: 0, keys: 0, fall: 0, win: 0, got: new Set(), pops: [],
    bonus: 0, offSum: 0, over: false, reason: "end", time: 0, flash: 0, shake: 0, roll: 0, land: 0, wind: 0, beat: false, prevBest: 0, hist: [], dur: 1e9 };
}
function steer(D, dx) { if (D.over || D.fall > 0 || D.win > 0) return; D.tx = Math.max(D.x - 80, Math.min(D.x + 80, D.tx + dx)); }
function jump(D) { if (D.over || D.fall > 0 || D.win > 0) return; D.jbuf = .14; }
function startJump(D) { D.air = true; D.jv = GRAV * AIR_T / 2; D.jbuf = 0; sfx.jump(); }
function collect(D, g, i) {
  D.got.add(i); D.pops.push({ s: g.s, x: D.x, t: .6 }); sfx.gem(D.got.size);
  NPJuice.text($("play"), "+25", { color: "#7ee8ff", top: "17%", size: 4.5 });
}
function startFall(D) {
  D.fall = .001; sfx.fall(); D.shake = .3;
}
function loseNow(D, why) {
  if (D.over) return; D.over = true; D.reason = why; D.flash = 1; sfx.bad(); if (window.NPFx) NPFx.buzz([40, 30, 40]);
  setTimeout(() => { if (G === D) finish(D); }, 900);
}
function winNow(D) {
  if (D.over) return; const off = D.offSum / Math.max(1, D.time);   /* off = độ lệch trung bình khỏi giữa đường (0 = luôn giữa) */
  D.bonus = 300 + Math.round(150 * (1 - Math.min(1, off / .6))); D.over = true; D.reason = "win";
  sfx.end(); NPJuice.confetti($("play"), 24, CONF); burst(14); setTimeout(() => { if (G === D) finish(D); }, 1000);
}
function step(D, dt) {
  if (D.over) { D.flash = Math.max(0, D.flash - dt * 2.5); return; }
  D.time += dt; D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 3); D.land = Math.max(0, D.land - dt);
  for (const p of D.pops) p.t -= dt; D.pops = D.pops.filter(p => p.t > 0);
  if (D.fall > 0) { D.fall += dt; if (D.fall > .8) loseNow(D, "fall"); return; }
  if (D.win > 0) { D.win += dt; D.s += D.v * dt * Math.max(0, 1 - D.win / .9); D.roll += D.v * dt * Math.max(0, 1 - D.win / .9); if (D.win > .9) winNow(D); return; }
  D.wind = windAt(D); D.tx += D.wind * dt + ((D.keys & 2 ? 1 : 0) - (D.keys & 1 ? 1 : 0)) * MAXLAT * .85 * dt;
  D.tx = Math.max(-XLIM, Math.min(XLIM, Math.max(D.x - 80, Math.min(D.x + 80, D.tx))));
  let mv = (D.tx - D.x) * (1 - Math.exp(-16 * dt)); const cap = MAXLAT * dt; mv = Math.max(-cap, Math.min(cap, mv)); D.x += mv;
  D.s += D.v * dt; D.roll += D.v * dt;
  if (D.jbuf > 0) { D.jbuf -= dt; if (!D.air) startJump(D); }
  if (D.air) { D.jv -= GRAV * dt; D.jz += D.jv * dt; if (D.jz <= 0) { D.jz = 0; D.jv = 0; D.air = false; D.land = .2; sfx.land(); } }
  if (D.s > 0) D.offSum += Math.min(1.5, Math.abs(D.x - centerAt(D, D.s)) / hwAt(D.T, D.s)) * dt;
  if (!D.air && !onPath(D, D.s, D.x)) { startFall(D); return; }
  D.T.gems.forEach((g, i) => {
    if (D.got.has(i) || Math.abs(g.s - D.s) > 16) return;
    if (Math.abs(centerAt(D, g.s) + g.off * hwAt(D.T, g.s) - D.x) < 17 && (g.air ? D.jz > 7 : D.jz < 24)) collect(D, g, i);
  });
  if (D.s >= D.T.len) { D.win = .001; D.air = false; D.jz = 0; sfx.up(); }
  if (Math.floor(D.time * 5) !== D._q) { D._q = Math.floor(D.time * 5); hud(); }
}
function burst(n) {
  if (!isProSk() && n < 12) return;
  const host = $("play"), L = (skinOf().deco || ["🔮", "💎"]);
  for (let i = 0; i < n; i++) {
    if (host.querySelectorAll(".eb2").length > 30) break;
    const e = document.createElement("i"), a = Math.random() * 6.283, d = 14 + Math.random() * 30; e.className = "eb2"; e.textContent = L[i % L.length];
    e.style.left = "50%"; e.style.top = "42%"; e.style.setProperty("--dx", Math.cos(a) * d + "cqw"); e.style.setProperty("--dy", (Math.sin(a) * d * .8 - 4) + "cqw");
    e.style.setProperty("--rt", (Math.random() * 120 - 60) + "deg"); host.appendChild(e); setTimeout(() => e.remove(), 950);
  }
}
function HUD(D) { return [[scoreOf(D), "sc"], [Math.floor(progOf(D) * 100) + "%", "tm"], [D.got.size + "/" + GEMS, "ex"]]; }
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, BH_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "🛤️ " + Math.floor(progOf(D) * 100) + "%", "💎 " + D.got.size + "/" + GEMS, (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, BH_MAX - 1)][1], LVN[Math.min(D.lv, BH_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
/* chơi hộ / tiếp tục ván dở: lưu quãng đường, vị trí ngang, đá quý đã ăn (bitmask), thời gian; khôi phục đặt bi lại đúng chỗ trên đường */
function snapP(D) {
  if (!D || D.s < 4) return null; let m = 0; D.got.forEach(i => { m |= 1 << i; });
  return { s: Math.round(D.s), x: Math.round(D.x), g: m, t: Math.round(D.time * 10) / 10, o: Math.round(D.offSum * 10) / 10 };
}
function restoreP(D, p) {
  let s = Math.max(0, Math.min(D.T.len - 60, +p.s || 0)); const g = inGap(D.T, s); if (g) s = g.a - 40;
  D.s = s; D.roll = s; D.time = +p.t || 0; D.offSum = +p.o || 0; D.got = new Set(); const m = +p.g | 0; for (let i = 0; i < GEMS; i++) if (m & (1 << i)) D.got.add(i);
  D.x = D.tx = Math.max(-XLIM, Math.min(XLIM, +p.x || 0)); if (!onPath(D, D.s, D.x)) D.x = D.tx = centerAt(D, D.s); hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("bh-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
const ruleText = () => G ? T("hint" + G.t) : "";
function onBegin(D) { fitCanvas(); $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): level = bảng LVC (10 level hữu hạn); chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: BH_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, BH_MAX - 1); LS.set("bh-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
