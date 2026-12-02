/* Giữ Chấm Trong Đường Hẹp — luật: kéo ngón tay ở BẤT KỲ đâu (chế độ kéo tương đối, ngón không che đường) → chấm đi theo mượt; đưa chấm dọc đường hẹp từ vạch xuất phát tới đích.
   Chạm thành hoặc chướng ngại = mất 1 mạng (3 mạng), chấm về điểm kiểm tra gần nhất. Điểm: tiến độ (600) + sao (5×40) + thắng: 400 + đi nhanh (≤400) + đi sát giữa (≤300) + mạng còn (50/mạng). */
const rankIdx = s => s >= 1700 ? 4 : s >= 1400 ? 3 : s >= 1100 ? 2 : s >= 700 ? 1 : 0;
const progOf = D => Math.round(600 * D.pi / (D.lane.N - 1));
const scoreOf = D => progOf(D) + 40 * D.got.size + D.bonus;
const remain = D => D.CF.time ? Math.max(0, D.limit - D.time - D.pen) : 0;
let DIF = (() => { const v = Math.floor(+LS.get("gk-lv", 1)); return v >= 0 && v < GK_MAX ? v : v >= GK_MAX ? GK_MAX - 1 : 1; })();   /* vượt bảng chỉ lặp level cuối */
const lvOf = (seed, mode) => mode === "free" ? Math.min(DIF, GK_MAX - 1) : seed % 3;
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu đúng ván */
  const L = LVC[Math.min(lv, GK_MAX - 1)], IMP = mode === "free" && lv >= GK_MAX - 1, C = IMP ? { time: 1, pulse: 1, dark: 0 } : CFG[t] || CFG[0], lane = genLane(seed, L, C);
  const D = { seed, mode, t, lv, CF: C, ch: ch || null, lane, N: lane.N, dx: lane.px[0], dy: lane.py[0], tx: lane.px[0], ty: lane.py[0], ox: 0, oy: 0, gx: 0, gy: 0, hold: false, ci: 0, pi: 0, cp: 0, got: new Set(), lives: 3, hits: 0,
    started: false, time: 0, clock: 0, pen: 0, bonus: 0, over: false, reason: "end", flash: 0, shake: 0, stun: 0, inv: 0, hint: null, hints: 3, erases: 0, cenS: 0, cenW: 0, pops: [], trail: [], beat: false, prevBest: 0, dur: 1e9 };
  D.limit = IMP ? 12 : Math.round(lane.par * 1.5 + 8); return D;
}
function cpPos(D) { const i = D.cp ? D.lane.cps[D.cp - 1] : 0; return [D.lane.px[i], D.lane.py[i], i]; }
function setTarget(D, fx, fy) { if (D.over || D.stun > 0) return; D.tx = clamp(D.ox + fx - D.gx, 0, W); D.ty = clamp(D.oy + fy - D.gy, 0, H); }
function grab(D, fx, fy) { if (D.over || D.stun > 0) return; D.hold = true; D.gx = fx; D.gy = fy; D.ox = D.dx; D.oy = D.dy; D.tx = D.dx; D.ty = D.dy; if (!D.started) { D.started = true; sfx.go(); } }
function release(D) { D.hold = false; D.tx = D.dx; D.ty = D.dy; }
/* chấm ở (x,y) có đang chạm thành/chướng ngại không? */
function touching(D, x, y) {
  const t = D.clock, p = probe(D, x, y, t); D.ci = p.i;
  if (Math.abs(p.lat - offAt(D, p.i, t)) + DR * .85 > p.hw) return true;
  for (const o of D.lane.obs) { const q = obsPos(D, o, t); if (Math.hypot(x - q[0], y - q[1]) < DR * .85 + OBR) return true; }
  return false;
}
function hitNow(D, quiet) {
  D.lives--; D.hits++; D.hold = false; D.stun = .8; D.inv = 0; D.hint = null;
  if (quiet) { respawn(D); return; }
  D.flash = 1; D.shake = .6; sfx.hit(); if (window.NPFx) NPFx.buzz([40, 30, 40]); hud();
  if (D.lives <= 0) loseNow(D, "lives");
}
function respawn(D) {
  const [x, y, i] = cpPos(D); D.dx = D.tx = x; D.dy = D.ty = y; D.ci = i; D.stun = 0; D.inv = 1.3; D.hold = false; D.trail = [];
  if (D.lives <= 0) loseNow(D, "lives", true);
}
function collect(D, quiet) {
  const A = D.lane, t = D.clock;
  A.gems.forEach((g, k) => { if (D.got.has(k)) return; const q = gemPos(D, g, t); if (Math.hypot(D.dx - q[0], D.dy - q[1]) < DR + 8) { D.got.add(k); if (!quiet) { sfx.gem(D.got.size); D.pops.push({ x: q[0], y: q[1], t: .5 }); NPJuice.text($("play"), "+40", { color: "#ffd24a", top: "17%", size: 4.5 }); } } });
  while (D.cp < A.cps.length && D.ci >= A.cps[D.cp]) { D.cp++; if (!quiet) { sfx.cp(); NPJuice.text($("play"), "🚩 " + T("cpt"), { color: "#7dffb0", top: "17%", size: 4.5 }); } }
}
/* chấm đi theo mục tiêu: chia nhỏ bước ≤2,5px để không "nhảy xuyên" thành; chạm là dừng ngay */
function moveDot(D, dt, quiet) {
  const k = quiet ? 1 : 1 - Math.exp(-dt * 26), mx = (D.tx - D.dx) * k, my = (D.ty - D.dy) * k, n = Math.max(1, Math.ceil(Math.hypot(mx, my) / 2.5));
  for (let s = 0; s < n; s++) {
    D.dx += mx / n; D.dy += my / n;
    const bad = touching(D, D.dx, D.dy); if (bad && D.inv <= 0) { hitNow(D, quiet); return; }
    if (!bad && D.ci > D.pi) D.pi = D.ci;
    collect(D, quiet); if (D.pi >= D.N - 4) { winNow(D, quiet); return; }
  }
}
function step(D, dt) {
  if (D.over) return; D.clock += dt; if (D.started) D.time += dt;
  for (const p of D.pops) p.t -= dt; D.pops = D.pops.filter(p => p.t > 0);
  if (D.hint) { D.hint.t -= dt; if (D.hint.t <= 0) D.hint = null; }
  D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 3); D.inv = Math.max(0, D.inv - dt);
  if (D.stun > 0) { D.stun -= dt; if (D.stun <= 0) respawn(D); }
  else if (D.started) {
    moveDot(D, dt); if (D.over) return;
    const p = probe(D, D.dx, D.dy, D.clock), q = 1 - Math.min(1, Math.abs(p.lat - offAt(D, p.i, D.clock)) / Math.max(1, p.hw - DR)); D.cenS += q * dt; D.cenW += dt;
    if (D.hold && (D.trail.length === 0 || Math.hypot(D.dx - D.trail[D.trail.length - 1][0], D.dy - D.trail[D.trail.length - 1][1]) > 4)) { D.trail.push([D.dx, D.dy]); if (D.trail.length > 14) D.trail.shift(); }
  }
  if (D.CF.time && remain(D) <= 0 && !D.over) { loseNow(D, "time"); return; }
  if (Math.floor(D.time * 4) !== D._q) { D._q = Math.floor(D.time * 4); hud(); }
}
function winNow(D, quiet) {
  if (D.over) return; const cen = D.cenW > 0 ? D.cenS / D.cenW : 0, spd = Math.round(clamp(400 * (1 - (D.time + D.pen) / (D.lane.par * 1.6)), 0, 400));
  D.pi = D.N - 1; D.bonus = Math.max(100, 400 + spd + Math.round(300 * cen) + 50 * D.lives - D.erases * 20 - (3 - D.hints) * 15);
  D.over = true; D.reason = "win"; D.hold = false; if (quiet) return; sfx.end(); NPJuice.confetti($("play"), 24, CONF); burst(14); setTimeout(() => { if (G === D) finish(D); }, 900);
}
function loseNow(D, why, quiet) {
  if (D.over) return; D.over = true; D.reason = why; D.hold = false; if (quiet) return; D.flash = 1; sfx.bad(); if (window.NPFx) NPFx.buzz([40, 30, 40]);
  setTimeout(() => { if (G === D) finish(D); }, 900);
}
function restart(D) {   /* làm lại từ vạch xuất phát (giữ mạng, trừ điểm thưởng) */
  if (D.over || !D.started || (D.pi < 3 && !D.hits)) return false;
  D.cp = 0; D.pi = 0; D.got = new Set(); D.erases++; if (D.CF.time) D.pen += 4; D.hint = null; D.cenS = D.cenW = 0; const [x, y] = cpPos(D); D.dx = D.tx = x; D.dy = D.ty = y; D.ci = 0; D.hold = false; D.inv = 1; D.trail = []; sfx.bad2(); return true;
}
function useHint(D) { if (!D || D.over || D.hints <= 0) return false; D.hint = { t: 2.8 }; D.hints--; sfx.up(); hud(); return true; }
function burst(n) {
  if (!isProSk() && n < 12) return;
  const host = $("play"), L = (skinOf().deco || ["🔵", "⭐"]);
  for (let i = 0; i < n; i++) {
    if (host.querySelectorAll(".eb2").length > 30) break;
    const e = document.createElement("i"), a = Math.random() * 6.283, d = 14 + Math.random() * 30; e.className = "eb2"; e.textContent = L[i % L.length];
    e.style.left = "50%"; e.style.top = "42%"; e.style.setProperty("--dx", Math.cos(a) * d + "cqw"); e.style.setProperty("--dy", (Math.sin(a) * d * .8 - 4) + "cqw");
    e.style.setProperty("--rt", (Math.random() * 120 - 60) + "deg"); host.appendChild(e); setTimeout(() => e.remove(), 950);
  }
}
const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function HUD(D) {
  const u = $("gkH"); if (u) { u.textContent = "💡 " + T("hint") + " ×" + D.hints; u.disabled = D.hints <= 0 || D.over; }
  const v = $("gkU"); if (v) { v.textContent = "↺ " + T("redo"); v.disabled = D.over || !D.started; }
  return [[scoreOf(D), "sc"], [D.CF.time ? Math.ceil(remain(D)) + "s" : mmss(D.time), "tm"], ["❤".repeat(Math.max(0, D.lives)) || "💔", "ex"]];
}
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, GK_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "🛣️ " + Math.round(100 * D.pi / (D.N - 1)) + "%", "⭐ " + D.got.size + "/" + D.lane.gems.length, "💥 " + D.hits, (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, GK_MAX - 1)][1], LVN[Math.min(D.lv, GK_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
/* chơi hộ / khôi phục: lưu điểm kiểm tra, mạng, sao, thời gian (chấm quay về điểm kiểm tra, cần chạm lại để đi tiếp) */
function snapP(D) {
  if (!D.started || D.over) return null;
  return { c: D.cp, p: D.pi, l: D.lives, g: [...D.got].reduce((a, k) => a | (1 << k), 0), t: Math.round(D.time * 10) / 10, n: D.hints, e: D.erases, h: D.hits, b: Math.round(D.pen) };
}
function restoreP(D, p) {
  D.cp = clamp(+p.c | 0, 0, D.lane.cps.length); D.pi = clamp(+p.p | 0, 0, D.N - 2); D.lives = clamp(+p.l || 1, 1, 3); D.got = new Set(); for (let k = 0; k < 5; k++) if ((+p.g | 0) & (1 << k)) D.got.add(k);
  D.time = +p.t || 0; D.hints = clamp(+p.n | 0, 0, 3); D.erases = +p.e || 0; D.hits = +p.h || 0; D.pen = +p.b || 0; D.started = true; D.inv = 1.5; const [x, y, i] = cpPos(D); D.dx = D.tx = x; D.dy = D.ty = y; D.ci = i; hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("gk-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
function ruleText() { return G ? T("hint" + G.t) : ""; }
function onBegin(D) { fitCanvas(); const u = $("gkH"); if (u && !u._b) { u._b = 1; u.onclick = () => useHint(G); $("gkU").onclick = () => { if (G && restart(G)) hud(); }; } $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): 12 level hữu hạn; chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: GK_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, GK_MAX - 1); LS.set("gk-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
