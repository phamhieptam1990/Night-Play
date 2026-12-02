/* Cắt Đôi Liên Hoàn — vòng chơi: startRound (đặt lưỡi dao) → kéo/nhả → cut (chấm độ lệch so với đúng giữa phần đang cắt, cắt rời một bên xuống khay, phần còn lại trượt vào giữa khung, không phóng to) → hoạt ảnh → nhát kế. 3 mạng; thắng khi cắt đủ n nhát.
   Điểm: quỹ 1900 chia đều theo số nhát, mỗi nhát được base×(0,3 + 0,7×độ chuẩn)×(1 + 0,05×combo, tối đa +40%); thắng cộng 100 điểm mỗi mạng còn lại (tối đa 3000). */
const rankIdx = s => s >= 2300 ? 4 : s >= 1800 ? 3 : s >= 1200 ? 2 : s >= 600 ? 1 : 0;
const scoreOf = D => Math.min(MAXS, Math.round(D.pts) + D.bonus);
let DIF = (() => { const v = Math.floor(+LS.get("cd-lv", 0)); return v >= 0 && v < CD_MAX ? v : v >= CD_MAX ? CD_MAX - 1 : 0; })();   /* vượt bảng chỉ lặp level cuối */
const lvOf = (seed, mode) => mode === "free" ? Math.min(DIF, CD_MAX - 1) : seed % 3;
const wobOf = D => D.wob * Math.sin(D.time * 3.1);
const bladeAt = D => Math.max(.02, Math.min(.98, D.rd.b + wobOf(D)));
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L = LVC[Math.min(lv, CD_MAX - 1)], C = CFG[t] || CFG[0], g = genRounds(seed, L);
  const D = { seed, mode, t, lv, L, CF: C, ch: ch || null, n: L.n, tol: L.tol, guide: C.ng ? 0 : L.g, tl: L.tl, wob: L.wob + C.wb, rounds: g.rs, item: g.item, seg: { x: 0, len: 1 }, cuts: [], m: 1, ri: -1, rd: null, an: null,
    lives: LIVES, pts: 0, bonus: 0, combo: 0, best: 0, ok: 0, perf: 0, base: 1900 / L.n, time: 0, clk: 0, lim: 0, over: false, reason: "end", flash: 0, shake: 0, pops: [], drag: null, beat: false, prevBest: 0, dur: 1e9, _q: 0 };
  if (C.clock) D.lim = D.clk = 8 + L.n * 3.2;   /* đua giờ: tổng giờ = thời gian một người chơi khá + dư */
  startRound(D); return D;
}
function startRound(D) {
  D.ri++; const r = D.rounds[Math.min(D.ri, D.n - 1)]; D.rd = { b: r.b0, t: 0, axis: "x", side: r.side }; D.drag = null; D.an = null;
}
const tolOf = D => tolAt(D.tol, Math.max(0, D.ri));   /* dung sai của nhát hiện tại */
function lineLen(D) { return Math.max(60, rectOf(D.seg).w); }   /* bước kéo: ít nhất 1/60 phần — phần nhỏ thì khó đặt chuẩn */
function nudge(D, d) { if (D && !D.over && !D.an) D.rd.b = Math.max(.02, Math.min(.98, D.rd.b + d)); }
/* cắt tại vị trí lưỡi dao hiện tại (auto = hết giờ nhát). Trả độ lệch (phần của miếng đang cắt) */
function cut(D, auto) {
  if (!D || D.over || D.an || !D.rd) return null;
  const p = bladeAt(D), err = Math.abs(p - .5), tol = tolOf(D), good = err <= tol, perfect = err <= PERF, S = D.seg, side = D.rd.side;
  let acc = 0; if (good) { acc = 1 - err / tol; D.combo++; D.best = Math.max(D.best, D.combo); D.ok++; if (perfect) D.perf++; sfx.ok(D.combo); }
  else { D.lives--; D.combo = 0; D.flash = 1; D.shake = .5; sfx.bad(); if (window.NPFx) NPFx.buzz([40, 30, 40]); }
  const gain = good ? Math.round(D.base * (.3 + .7 * acc) * (1 + Math.min(D.combo, 8) * .05)) : 0; D.pts += gain;
  const cl = side < 0 ? p : 1 - p, from = rectOf(S), line = from.x + from.w * p;   /* bên bị cắt rời chiếm cl phần của miếng */
  const X = { x: side < 0 ? S.x : S.x + S.len * p, len: S.len * cl }, K = { x: side < 0 ? S.x + S.len * p : S.x, len: S.len * (1 - cl) };
  const k = D.cuts.length + 1, ent = { len: X.len, k, good, lab: good ? fracTxt(k) : "≈" + Math.max(1, Math.round(X.len * 100)) + "%" }; D.cuts.push(ent); D.seg = { x: (1 - K.len) / 2, len: K.len }; D.m = K.len;   /* phần còn lại dời vào GIỮA khung, giữ nguyên cỡ thật */
  const pe = Math.round((p - .5) * 1000) / 10;
  D.pops.push({ s: perfect ? T("perf") : (pe > 0 ? "+" : "") + pe.toFixed(1) + "%", c: good ? (perfect ? "#ffe066" : "#fff") : "#ff6b6b", t: .9, x: line, y: CK_Y - 8 });
  D.an = { t: 0, dur: .8, X: rectOf(X), K: rectOf(K), K2: rectOf(D.seg), line, side, good, gain, ent }; D.drag = null; D.last = { err, good, auto: !!auto }; hud();
  if (perfect) { sfx.chuan(D.combo); burst(good ? 8 : 0); }
  return err;
}
function winNow(D) {
  if (D.over) return; D.bonus = D.lives * 100; D.over = true; D.reason = "win"; D.an = null; sfx.end(); NPJuice.confetti($("play"), 24, CONF); burst(14);
  setTimeout(() => { if (G === D) finish(D); }, 900);
}
function loseNow(D, why) {
  if (D.over) return; D.over = true; D.reason = why; sfx.bad(); setTimeout(() => { if (G === D) finish(D); }, 1000);
}
function step(D, dt) {
  if (D.over) return; D.time += dt;
  for (const p of D.pops) p.t -= dt; D.pops = D.pops.filter(p => p.t > 0);
  D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 3);
  if (D.CF.clock) { D.clk -= dt; if (D.clk <= 0) { D.clk = 0; loseNow(D, "time"); return; } }
  if (D.an) { D.an.t += dt; if (D.an.t >= D.an.dur) { D.an = null; if (D.lives <= 0) loseNow(D, "lives"); else if (D.ri >= D.n - 1) winNow(D); else startRound(D); } }
  else if (D.rd) { D.rd.t += dt; if (D.tl > 0 && D.rd.t >= D.tl) cut(D, true); }
  if (Math.floor(D.time * 4) !== D._q) { D._q = Math.floor(D.time * 4); hud(); }
}
function burst(n) {
  if (!isProSk() && n < 12) return;
  const host = $("play"), L = (skinOf().deco || ["🍰", "⭐"]);
  for (let i = 0; i < n; i++) {
    if (host.querySelectorAll(".eb2").length > 30) break;
    const e = document.createElement("i"), a = Math.random() * 6.283, d = 14 + Math.random() * 30; e.className = "eb2"; e.textContent = L[i % L.length];
    e.style.left = "50%"; e.style.top = "42%"; e.style.setProperty("--dx", Math.cos(a) * d + "cqw"); e.style.setProperty("--dy", (Math.sin(a) * d * .8 - 4) + "cqw");
    e.style.setProperty("--rt", (Math.random() * 120 - 60) + "deg"); host.appendChild(e); setTimeout(() => e.remove(), 950);
  }
}
function HUD(D) {
  return [[scoreOf(D), "sc"], ["❤️ " + Math.max(0, D.lives), "lv"], D.CF.clock ? [Math.ceil(D.clk) + "s", "tm"] : [Math.min(D.n, D.ri + 1) + "/" + D.n, "wv"]];
}
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, CD_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "✂️ " + D.ok + "/" + D.n, "🎯 " + D.perf, "🔥 ×" + D.best, (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, CD_MAX - 1)][1], LVN[Math.min(D.lv, CD_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
function snapP(D) {   /* chơi hộ / tiếp tục ván dở: nhát đang cắt + mạng + điểm + phần còn lại + chuỗi phần đã cắt (đề phụ thuộc người chơi nên lưu hẳn) */
  if (!D || D.over || D.ri < 1) return null;
  return { r: D.ri, l: D.lives, p: Math.round(D.pts), c: D.combo, b: D.best, k: D.ok, f: D.perf, sx: D.seg.x, m: D.seg.len, cu: D.cuts.map(a => [a.len, a.k, a.good ? 1 : 0, a.lab]), t: Math.round(D.time * 10) / 10, cl: Math.round(D.clk * 10) / 10 };
}
function restoreP(D, p) {
  D.ri = Math.max(0, Math.min(D.n - 1, +p.r || 0)) - 1; D.m = Math.max(1e-7, +p.m || 1); D.seg = { x: Math.max(0, +p.sx || 0), len: D.m }; D.cuts = (p.cu || []).map(a => ({ len: +a[0], k: +a[1], good: !!a[2], lab: a[3] })); startRound(D);
  D.lives = Math.max(1, Math.min(LIVES, +p.l || LIVES)); D.pts = Math.max(0, +p.p || 0); D.combo = Math.max(0, +p.c || 0); D.best = Math.max(D.combo, +p.b || 0); D.ok = +p.k || 0; D.perf = +p.f || 0;
  D.time = +p.t || 0; if (D.CF.clock && p.cl > 0) D.clk = Math.min(D.lim, +p.cl); hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("cd-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
function ruleText() { return G ? T("hint" + G.t) : ""; }
function onBegin(D) { fitCanvas(); $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): 10 level hữu hạn, level 10 phi nhân; chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: CD_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, CD_MAX - 1); LS.set("cd-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
