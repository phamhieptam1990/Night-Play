/* Bắn Bi Qua Khe Hẹp — luật: kéo ngược như ná (kéo càng xa bi bay càng mạnh), nhả tay để bắn. Bi lọt khe là ghi điểm rồi KHE KHÉP HẸP LẠI nên các viên sau càng khó; đập tường (kể cả cạnh khe) thì mất 1 mạng.
   Một ván = 10 viên. Hết mạng là thua; bắn hết 10 viên khi còn mạng là thắng (mở level kế). Điểm: 60/viên + liền tay (+12/lần, tối đa +96) + trúng giữa khe (+30) + khe càng hẹp càng nhiều điểm. */
const rankIdx = s => s >= 1700 ? 4 : s >= 1300 ? 3 : s >= 900 ? 2 : s >= 450 ? 1 : 0;
const scoreOf = D => Math.min(3000, D.pts + D.bonus);
const remain = D => D.CF.time ? Math.max(0, D.limit - D.time) : 0;
let QUIET = false;   /* QUIET = chạy lại ván khi khôi phục / bot: không âm thanh, không hiệu ứng, không hẹn giờ */
const SFX = (k, a) => { if (!QUIET) sfx[k](a); };
let DIF = (() => { const v = Math.floor(+LS.get("bk-lv", 1)); return v >= 0 && v < BM_MAX ? v : v >= BM_MAX ? BM_MAX - 1 : 1; })();   /* vượt bảng chỉ lặp level cuối */
const lvOf = (seed, mode) => mode === "free" ? Math.min(DIF, BM_MAX - 1) : seed % 3;
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L = LVC[Math.min(lv, BM_MAX - 1)], C = CFG[t] || CFG[0], K = genGap(seed, L, C);
  return { seed, mode, t, lv, CF: C, ch: ch || null, L, cx: K.cx, A: K.A, w: K.w, ph: K.ph, cr: K.cr, g0: L.g0, fh: 0, gv: L.g0, N: SHOTS, used: 0, lives: L.lives, hits: 0, combo: 0, best: 0, pts: 0, bonus: 0,
    res: [], ball: mkBall(0, .6), aim: { a: 0, p: .6, on: 0 }, drops: [], fr: 0, time: 0, fx: [], over: false, reason: "end", flash: 0, shake: 0, keys: 0, beat: false, prevBest: 0, dur: 1e9, limit: Math.round(SHOTS * 3.4 + 10) };
}
function fire(D, a, p) {
  const b = D.ball; if (!D || D.over || b.st !== "ready") return false;
  a = qa(a == null ? D.aim.a : a); p = qp(p == null ? D.aim.p : p); Object.assign(b, mkBall(a, p)); b.st = "fly"; b.t = 0; D.aim.on = 0; D.used++; D.drops.push([D.fr, Math.round(a * 1000), Math.round(p * 100)]); SFX("shoot", p); return true;
}
function say(txt, color, top) { if (!QUIET) NPJuice.text($("play"), txt, { color, top: top || "22%", size: 4.5 }); }
function onPass(D) {
  const b = D.ball, slack = b.gw / 2 - R, mid = b.d <= slack * .3, gw0 = b.gw;
  b.st = "sink"; b.t = .55; D.hits++; D.combo++; D.best = Math.max(D.best, D.combo); D.res.push("h");
  const add = 60 + Math.min(8, D.combo - 1) * 12 + (mid ? 30 : 0) + Math.round(Math.max(0, 120 - gw0) * .6); D.pts += add;
  D.g0 = Math.max(D.L.mn, gapW(D, D.fr) - D.L.shr * D.CF.sh); D.fh = D.fr;   /* khe KHÉP LẠI */
  D.fx.push({ x: b.x, y: WY - 30, t: .9, txt: "+" + add, c: mid ? "#ffd24a" : "#ffffff" }); SFX("hit", D.combo);
  if (D.combo >= 2) say(T("cmb")[Math.min(3, D.combo - 2)] + " x" + D.combo, "#ffd24a", "30%"); else if (mid) say("+" + add, "#7ee8ff");
  if (!QUIET) burst(6);
}
function onMiss(D) {
  const b = D.ball; b.st = "miss"; b.t = .6; b.hy = b.y; D.lives--; D.combo = 0; D.res.push("m"); D.flash = 1; D.shake = .3; SFX("miss"); if (!QUIET && window.NPFx) NPFx.buzz([30, 20, 30]);
  D.fx.push({ x: b.x, y: WY + WT + 18, t: .8, txt: "✕", c: "#ff6b6b" }); if (D.lives <= 0) loseNow(D, "out");
}
function nextBall(D) { if (D.used >= D.N) { winNow(D); return; } Object.assign(D.ball, mkBall(D.aim.a, D.aim.p)); D.ball.st = "ready"; hud(); }
function winNow(D) {
  if (D.over) return; D.bonus = 200 + D.lives * 60 + (D.CF.time ? Math.ceil(remain(D)) * 3 : 0); D.over = true; D.reason = "win";
  if (QUIET) return; SFX("end"); NPJuice.confetti($("play"), 24, CONF); burst(14); setTimeout(() => { if (G === D) finish(D); }, 900);
}
function loseNow(D, why) {
  if (D.over) return; D.over = true; D.reason = why; if (QUIET) return; D.flash = 1; SFX("bad"); setTimeout(() => { if (G === D) finish(D); }, 900);
}
function step(D, dt) {
  if (D.over) { D.flash = Math.max(0, D.flash - dt * 2.5); return; }
  D.fr++; D.time = D.fr / 60; D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 3);
  D.gv += (gapW(D, D.fr) - D.gv) * Math.min(1, dt * 9);   /* chỉ để vẽ: khe khép lại mượt */
  for (const f of D.fx) f.t -= dt; D.fx = D.fx.filter(f => f.t > 0);
  const b = D.ball;
  if (b.st === "fly") {
    b.t += dt; const e = flyStep(D, b, D.fr);
    if (e === 3) SFX("bump"); else if (e === 1) onPass(D); else if (e === 2 || b.t > 7) { SFX("wall"); onMiss(D); }
  } else if (b.st === "sink" || b.st === "miss") { b.t -= dt; if (b.t <= 0) { b.st = "wait"; b.t = .25; } }
  else if (b.st === "wait") { b.t -= dt; if (b.t <= 0) nextBall(D); }
  else if (b.st === "ready") {
    const k = (D.keys & 2 ? 1 : 0) - (D.keys & 1 ? 1 : 0), u = (D.keys & 8 ? 1 : 0) - (D.keys & 4 ? 1 : 0);
    if (k) D.aim.a = qa(D.aim.a + k * 1.1 * dt); if (u) D.aim.p = qp(D.aim.p + u * .8 * dt);
  }
  if (!D.over && D.CF.time && remain(D) <= 0) loseNow(D, "time");
  if (!QUIET && D.fr % 15 === 0) hud();
}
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
function HUD(D) { return [[scoreOf(D), "sc"], D.CF.time ? [Math.ceil(remain(D)) + "s", "tmT"] : [(D.N - D.used) + "", "tm"], ["❤️".repeat(Math.max(0, D.lives)) || "💔", "ex"]]; }
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, BM_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "🎯 " + D.hits + "/" + D.N, "🔥 x" + D.best, (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, BM_MAX - 1)][1], LVN[Math.min(D.lv, BM_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
/* chơi hộ / tiếp tục ván dở: chỉ cần các lần bắn (khung hình + góc + lực) và khung hiện tại — chạy lại từ đầu cho ra đúng trạng thái (đề tất định theo hạt giống) */
function snapP(D) {
  if (!D || D.over || (D.fr < 30 && !D.drops.length)) return null;
  return { d: D.drops.map(a => a.join(":")).join(","), n: D.fr, a: Math.round(D.aim.a * 1000), q: Math.round(D.aim.p * 100) };
}
function restoreP(D, p) {
  const ds = String(p.d || "").split(",").filter(Boolean).slice(0, SHOTS).map(s => s.split(":").map(Number)), n = Math.max(0, Math.min(60 * 400, +p.n || 0)); QUIET = true;
  try {
    for (const [f, a, q] of ds) { while (D.fr < f && !D.over) step(D, 1 / 60); if (D.over) break; fire(D, a / 1000, q / 100); }
    while (D.fr < n && !D.over) step(D, 1 / 60);
    if (+p.q > 0) { D.aim.a = qa((+p.a || 0) / 1000); D.aim.p = qp(p.q / 100); }
  } finally { QUIET = false; }
  hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("bk-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
const ruleText = () => G ? T("hint" + G.t) : "";
function onBegin(D) { fitCanvas(); $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): level = bảng LVC (12 level hữu hạn); chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: BM_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, BM_MAX - 1); LS.set("bk-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
