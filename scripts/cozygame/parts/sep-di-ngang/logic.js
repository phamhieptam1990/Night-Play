/* Sếp Đi Ngang — luật chơi. Mỗi màn hình m có trạng thái ms: 0 LÀM VIỆC · 1 đang mở trò (e) · 2 ĐANG CHƠI LÉN (tích điểm) · 3 đang đóng trò để quay lại làm (r).
   "Lộ" = ms 2 hoặc 3 (màn hình còn hiện trò chơi). Sếp đứng nhìn (look) mà màn hình bị nhắm đang lộ = BỊ BẮT GẶP: mất 1 điểm tin cậy, bị khoá tay 1 giây, sếp sẽ quay lại sớm.
   Làm việc liên tục ≥3 giây thì sếp "mất hứng": đồng hồ chờ lượt sau chạy chậm lại (đổi lấy việc không có điểm). Hết giờ: đạt mục tiêu là thắng; hết 3 điểm tin cậy là bị mời lên phòng. */
const rankIdx = s => s >= 900 ? 4 : s >= 650 ? 3 : s >= 400 ? 2 : s >= 200 ? 1 : 0;
const scoreOf = D => Math.min(3000, Math.floor(D.acc) + D.bonus);
const remain = D => Math.max(0, D.dur - D.time);
let DIF = (() => { const v = Math.floor(+LS.get("sn-lv", 1)); return v >= 0 && v < SN_MAX ? v : v >= SN_MAX ? SN_MAX - 1 : 1; })();
const mkMon = () => ({ ms: 0, e: 0, r: 0, rT: 1, st: 0, act: 0, ws: 0 });
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L = LVC[Math.min(lv, SN_MAX - 1)], CF = CFG[t] || CFG[0], S = [];
  for (let si = 0; si < CF.st; si++) S.push({ si, vi: 0, cd: firstCd(seed, si, L, CF), k: -1, t: 0, v: null, hit: false, cg: false });
  return { seed, mode, t, lv, L, CF, ch: ch || null, dur: Math.round(L.dur * CF.dm), goal: goalOf(L, CF), time: 0, acc: 0, bonus: 0, lives: 3, caught: 0, near: 0, maxMult: 1, workT: 0, stun: 0, pref: 0,
    mons: Array.from({ length: CF.mons }, mkMon), S, cow: 0, cowTx: "", over: false, reason: "end", flash: 0, shake: 0, scold: 0, prevBest: 0, dur0: 1e9 };
}
const exposed = m => m.ms === 2 || m.ms === 3;
function startSlack(D, mi) { const m = D.mons[mi]; if (D.over || D.stun > 0 || m.ms !== 0) return; m.ms = 1; m.e = .14; m.act = D.pref; sfx.start(); }
function startBack(D, mi) { const m = D.mons[mi]; if (D.over || D.stun > 0) return; if (m.ms === 1) { m.ms = 0; return; } if (m.ms !== 2) return; m.ms = 3; m.rT = m.r = ACT[m.act][4] * D.L.sw; sfx.back(); }
function tapMon(D, mi) { if (!D || D.over) return; const m = D.mons[mi]; if (m.ms === 0) startSlack(D, mi); else startBack(D, mi); }
function tapWork(D) { if (!D || D.over) return; D.mons.forEach((m, i) => { if (m.ms === 1 || m.ms === 2) startBack(D, i); }); }
function tapChip(D, k) {
  if (!D || D.over || k >= D.L.nA) return; D.pref = k; sfx.pick(k);
  if (D.CF.mons === 1 && D.mons[0].ms === 0) startSlack(D, 0);
}
/* một lượt sếp đã tới bước vào "nhìn" ở màn hình mi? (dùng để thưởng "suýt soát" khi vừa kịp quay lại làm) */
function onSafe(D, mi) {
  for (const S of D.S) { const v = S.v; if (!v || v.fake || v.segs[S.k][0] !== "warn" || v.mon !== mi) continue;
    if (v.segs[S.k][1] - S.t <= .5) { D.near++; D.bonus += 40; sfx.near(); NPJuice.text($("play"), T("nearT"), { color: "#7dffb0", top: "17%", size: 5 }); } }
}
function caught(D, S) {
  S.hit = true; D.lives--; D.caught++; D.stun = 1; D.flash = 1; D.shake = .7; D.scold = 1.4; D.mons.forEach(m => { m.ms = 0; m.st = 0; });
  sfx.caught(); if (window.NPFx) NPFx.buzz([70, 40, 110]); NPJuice.text($("play"), T("caughtT"), { color: "#ff5a5a", top: "17%", size: 6 });
  if (D.lives <= 0) { D.over = true; D.reason = "fired"; finishSoon(D, 1500); }
}
function finishSoon(D, ms) { setTimeout(() => { if (G !== D) return; if (D.reason === "win") { sfx.end(); NPJuice.confetti($("play"), 24, CONF); } finish(D); }, ms || 900); }
function enterSeg(D, S) {
  const v = S.v, nm = v.segs[S.k][0]; S.t = 0;
  if (nm === "warn") { sfx.step(0); if (v.cough) { D.cow = 1; sfx.cough(); } }
  else if (nm === "fake") { D.cow = 1; sfx.cough(); }
  else if (nm === "back") sfx.step(.5);
  else if (nm === "look") { S.hit = false; sfx.look(); }
}
function stepStream(D, S, dt) {
  if (!S.v) {
    S.cd -= dt * (D.workT >= 3 ? .4 : 1);
    if (S.cd <= 0) { S.v = genVisit(D.seed, S.si, S.vi, D.L, D.CF); S.k = 0; S.hit = false; S.cg = false; enterSeg(D, S); }
    return;
  }
  const v = S.v, sg = v.segs[S.k]; S.t += dt;
  if (sg[0] === "warn" && ((S.stp = (S.stp || 0) - dt) <= 0)) { S.stp = .3; sfx.step(S.t / sg[1]); }
  if (sg[0] === "look" && !S.hit && exposed(D.mons[v.mon])) caught(D, S);
  if (S.t >= sg[1]) {
    if (++S.k >= v.segs.length) { S.cd = S.hit ? Math.min(v.gap, 2.2) : v.gap; S.vi++; S.v = null; S.k = -1; return; }
    enterSeg(D, S);
  }
}
function step(D, dt) {
  D.flash = Math.max(0, D.flash - dt * 2.2); D.shake = Math.max(0, D.shake - dt * 2.4); D.scold = Math.max(0, D.scold - dt); D.cow = Math.max(0, D.cow - dt * 1.1);
  if (D.over) { D.time += dt; return; }
  D.time += dt; D.stun = Math.max(0, D.stun - dt); let allWork = true;
  D.mons.forEach((m, i) => {
    if (m.ms === 1) { m.e -= dt; if (m.e <= 0) { m.ms = 2; m.st = 0; } }
    else if (m.ms === 2) { m.st += dt; D.acc += rateOf(D, m) * dt; D.maxMult = Math.max(D.maxMult, mult(m.st)); }
    else if (m.ms === 3) { m.r -= dt; if (m.r <= 0) { m.ms = 0; m.st = 0; onSafe(D, i); } }
    if (m.ms !== 0) allWork = false;
  });
  D.workT = allWork ? D.workT + dt : 0;
  D.S.forEach(S => { if (!D.over) stepStream(D, S, dt); });
  if (!D.over && D.time >= D.dur) { D.over = true; D.reason = scoreOf(D) >= D.goal ? "win" : "end"; finishSoon(D, 700); }
}
function HUD(D) { return [[scoreOf(D), "sc"], ["❤️".repeat(D.lives) + "🖤".repeat(3 - D.lives), "tr"], [Math.ceil(remain(D)) + "s", "tm"]]; }
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, SN_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "🎯 " + n + "/" + D.goal, "🚨 " + D.caught, "😅 " + D.near,
    D.maxMult > 1.5 ? "🔥×" + D.maxMult.toFixed(1) : "", (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, SN_MAX - 1)][1], LVN[Math.min(D.lv, SN_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
/* chơi hộ / tiếp tục ván dở: lưu điểm, mạng, giờ và vị trí lượt sếp từng luồng; lượt đang dở coi như đã qua (sếp đi khuất), khôi phục lại ở trạng thái làm việc */
function snapP(D) {
  if (!D || D.over || D.time < 1) return null;
  return { t: Math.round(D.time * 10) / 10, a: Math.round(D.acc), b: D.bonus, l: D.lives, c: D.caught, n: D.near, v: D.S.map(S => S.v ? S.vi + 1 : S.vi), p: D.pref };
}
function restoreP(D, p) {
  D.time = Math.max(0, Math.min(D.dur - 2, +p.t || 0)); D.acc = Math.max(0, +p.a || 0); D.bonus = Math.max(0, +p.b || 0); D.lives = Math.max(1, Math.min(3, p.l | 0 || 3));
  D.caught = p.c | 0; D.near = p.n | 0; D.pref = Math.max(0, Math.min(D.L.nA - 1, p.p | 0));
  D.S.forEach((S, i) => { S.vi = (p.v && p.v[i]) | 0; S.v = null; S.k = -1; S.cd = 1.6 + i; }); D.mons.forEach(m => Object.assign(m, mkMon())); hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("sn-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
const ruleText = () => G ? T("hint" + G.t, { n: G.goal }) : "";
function onBegin(D) { fitCanvas(); $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): 12 level hữu hạn trong bảng LVC; chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: SN_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, SN_MAX - 1); LS.set("sn-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
