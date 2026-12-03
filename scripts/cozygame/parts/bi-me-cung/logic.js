/* Bi Trượt Mê Cung — luật: vuốt (hoặc chạm cạnh viên bi / phím mũi tên) để chọn hướng; bi lăn THẲNG tới khi đụng tường, lăn qua hố đích thì rơi xuống và thắng.
   Ăn đủ 3 sao (nằm ở các ô đi vòng) được thêm điểm; ít lần lăn hơn lời giải ngắn nhất (par) → điểm thưởng cao. Loại Đua giờ / Ít nước / Sương mù thêm giới hạn riêng. */
const rankIdx = s => s >= 950 ? 4 : s >= 800 ? 3 : s >= 650 ? 2 : s >= 450 ? 1 : 0;
const scoreOf = D => D.pts + D.bonus;
const remain = D => D.CF.time ? Math.max(0, D.limit - D.time - D.pen) : 0;
const movesLeft = D => Math.max(0, D.maxMoves - D.moves);
let DIF = (() => { const v = Math.floor(+LS.get("bm-lv", 1)); return v >= 0 && v < BM_MAX ? v : v >= BM_MAX ? BM_MAX - 1 : 1; })();   /* vượt bảng chỉ lặp level cuối */
const lvOf = (seed, mode) => mode === "free" ? Math.min(DIF, BM_MAX - 1) : seed % 3;
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L = LVC[Math.min(lv, BM_MAX - 1)], F = genMaze(seed, L, 0), IMP = mode === "free" && lv >= BM_MAX - 1, C = IMP ? { time: 1, moves: 0, fog: 0 } : CFG[t] || CFG[0];   /* level 12: ép đua giờ 10 giây */
  const D = { seed, mode, t, lv, CF: C, ch: ch || null, M: F.M, gw: F.M.gw, gh: F.M.gh, N: F.M.N, F: F.M.F, view: null, warp: null, par: F.par, sol: F.sol, pos: F.M.start, dirs: [], got: new Set(), seen: new Set(), anim: null, queue: -1,
    fx: [], pops: [], hint: null, hints: 3, erases: 0, moves: 0, pen: 0, pts: 0, bonus: 0, over: false, reason: "end", time: 0, flash: 0, shake: 0, fall: 0, trail: [], trailT: 0, beat: false, prevBest: 0, dur: 1e9 };
  D.limit = IMP ? 10 : Math.round(F.par * 3.2 + 14); D.maxMoves = C.moves ? F.par + Math.max(3, Math.ceil(F.par * .6)) : 0; look(D, D.pos); return D;
}
const floorOf = (D, c) => Math.floor(c / D.N);
function look(D, c) {   /* sương mù: đánh dấu ô đã thấy (bán kính 1 quanh bi, trong cùng tầng) */
  const b = floorOf(D, c) * D.N, l = c - b, x = l % D.gw, y = (l / D.gw) | 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < D.gw && Y < D.gh) D.seen.add(b + Y * D.gw + X); }
}
function collect(D, c, quiet) {
  if (!D.M.stars.includes(c) || D.got.has(c)) return; D.got.add(c); D.pts += 60;
  if (!quiet) { D.pops.push({ c, t: .5 }); sfx.star(D.got.size); NPJuice.text($("play"), "+60", { color: "#ffd24a", top: "17%", size: 4.5 }); }
}
/* lăn bi theo hướng d. quiet = áp dụng tức thì, không hiệu ứng (khôi phục ván / bài đo). Trả true nếu bi đã lăn (đếm 1 lần lăn) */
function roll(D, d, quiet) {
  if (D.over || D.fall > 0) return false; if (D.anim || D.warp) { if (!quiet) D.queue = d; return false; }
  const path = slidePath(D.M, D.pos, d, D.M.goal);
  if (!path.length) { if (!quiet) { D.shake = .6; sfx.bump(); } return false; }
  D.moves++; D.dirs.push(d); D.hint = null; D.view = null;
  if (quiet) { for (const c of path) { collect(D, c, true); look(D, c); } D.pos = landOf(D.M, path[path.length - 1]); look(D, D.pos); if (D.pos === D.M.goal) winNow(D, true); else if (D.CF.moves && D.moves >= D.maxMoves) loseNow(D, "moves", true); return true; }
  D.anim = { from: D.pos, path, t: 0, k: 0, d, dur: .07 + path.length * .06 }; D.trail = []; sfx.roll(path.length); return true;
}
function endRoll(D) {
  const a = D.anim; D.anim = null; D.pos = a.path[a.path.length - 1]; D.trail = [a.from].concat(a.path.slice(0, -1)); D.trailT = .5;
  if (D.pos === D.M.goal) { D.fall = .5; sfx.fall(); return; }
  const to = landOf(D.M, D.pos);
  if (to !== D.pos) { D.warp = { t: .5, to, sw: false, trap: !!D.M.trap[D.pos] }; if (D.warp.trap) sfx.bad2(); else sfx.up(); return; }   /* ô thang / bẫy: bi chui xuống rồi hiện ở nơi khác */
  sfx.stop(); D.shake = .25; afterRoll(D);
}
function afterRoll(D) {
  hud(); if (D.CF.moves && D.moves >= D.maxMoves) { loseNow(D, "moves"); return; }
  if (D.queue >= 0) { const q = D.queue; D.queue = -1; roll(D, q); }
}
function restart(D) {
  if (D.over || (!D.dirs.length && !D.anim)) return false;
  D.anim = null; D.warp = null; D.view = null; D.queue = -1; D.pos = D.M.start; D.dirs = []; D.got = new Set(); D.pts = 0; D.seen = new Set(); look(D, D.pos); D.hint = null; D.trail = [];
  D.erases++; if (D.CF.time) D.pen += 4; if (D.CF.moves) D.moves++; sfx.bad2(); if (D.CF.moves && D.moves >= D.maxMoves) loseNow(D, "moves"); return true;
}
function winNow(D, quiet) {
  if (D.over) return; const extra = Math.max(0, D.moves - D.par), parT = D.par * 3 + 8;
  D.bonus = 300 + Math.max(0, 400 - extra * 50) + (D.CF.time ? Math.ceil(remain(D)) * 3 : Math.max(0, Math.floor(parT - D.time)) * 3) - Math.min(150, D.erases * 15) - (3 - D.hints) * 20; D.bonus = Math.max(100, D.bonus);
  D.over = true; D.reason = "win"; if (quiet) return; sfx.end(); NPJuice.confetti($("play"), 24, CONF); burst(14); setTimeout(() => { if (G === D) finish(D); }, 900);
}
function loseNow(D, why, quiet) {
  if (D.over) return; D.over = true; D.reason = why; D.anim = null; D.warp = null; D.queue = -1; if (quiet) return; D.flash = 1; sfx.bad(); if (window.NPFx) NPFx.buzz([40, 30, 40]);
  setTimeout(() => { if (G === D) finish(D); }, 900);
}
function useHint(D) {
  if (!D || D.over || D.hints <= 0 || D.anim || D.warp || D.fall > 0) return false;
  const B = bfs(D.M, D.pos, D.M.goal), g = D.M.goal; if (B.dist[g] < 1) return false; let c = g; while (B.prev[c] !== D.pos && B.prev[c] >= 0) c = B.prev[c];
  D.hint = { d: B.pd[c], t: 2.6 }; D.hints--; sfx.up(); hud(); return true;
}
function step(D, dt) {
  if (D.over) return; D.time += dt;
  for (const p of D.pops) p.t -= dt; D.pops = D.pops.filter(p => p.t > 0);
  if (D.hint) { D.hint.t -= dt; if (D.hint.t <= 0) D.hint = null; }
  D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 3); D.trailT = Math.max(0, D.trailT - dt);
  const a = D.anim;
  if (a) { a.t += dt; const kk = Math.min(a.path.length, Math.floor(Math.min(1, a.t / a.dur) * a.path.length + 1e-6)); while (a.k < kk) { collect(D, a.path[a.k], false); look(D, a.path[a.k]); a.k++; } if (a.t >= a.dur) endRoll(D); }
  const w = D.warp;
  if (w) { w.t -= dt; if (w.t <= .25 && !w.sw) { w.sw = true; D.pos = w.to; D.view = null; D.trail = []; look(D, D.pos); D.shake = .2; } if (w.t <= 0) { D.warp = null; afterRoll(D); } }
  if (D.fall > 0) { D.fall -= dt; if (D.fall <= 0) { D.fall = 0; winNow(D); } }
  if (D.CF.time && remain(D) <= 0 && D.fall <= 0) { loseNow(D, "time"); return; }
  if (Math.floor(D.time * 4) !== D._q) { D._q = Math.floor(D.time * 4); hud(); }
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
const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function HUD(D) {
  const u = $("bmH"); if (u) { u.textContent = "💡 " + T("hint") + " ×" + D.hints; u.disabled = D.hints <= 0 || D.over || !!D.anim || !!D.warp; }
  const v = $("bmU"); if (v) { v.textContent = "↺ " + T("redo"); v.disabled = D.over || !D.dirs.length; }
  return [[scoreOf(D), "sc"], [D.CF.time ? Math.ceil(remain(D)) + "s" : D.CF.moves ? "👣 " + movesLeft(D) : mmss(D.time), "tm"], [D.got.size + "/" + D.M.stars.length, "ex"]];
}
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, BM_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "👣 " + D.moves + "/" + D.par, "⭐ " + D.got.size + "/" + D.M.stars.length, (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, BM_MAX - 1)][1], LVN[Math.min(D.lv, BM_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
function snapP(D) {
  if (!D.dirs.length || D.dirs.length > 150) return null;
  return { d: D.dirs.join(""), m: D.moves, t: Math.round(D.time * 10) / 10, n: D.hints, e: D.erases, p: Math.round(D.pen) };
}
function restoreP(D, p) {
  for (const ch of String(p.d || "").slice(0, 150)) { const d = +ch; if (d >= 0 && d < 4) roll(D, d, true); if (D.over) break; }
  D.moves = Math.max(D.dirs.length, +p.m || 0); D.time = +p.t || 0; D.hints = Math.max(0, Math.min(3, +p.n || 0)); D.erases = +p.e || 0; D.pen = +p.p || 0; hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("bm-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
function ruleText() { return G ? T("hint" + G.t, { n: G.par }) + (G.F > 1 ? " " + T("stairs") : "") : ""; }
function onBegin(D) { fitCanvas(); const u = $("bmH"); if (u && !u._b) { u._b = 1; u.onclick = () => useHint(G); $("bmU").onclick = () => { if (G && restart(G)) hud(); }; } $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): level = bảng LVC (12 level hữu hạn); chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: BM_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, BM_MAX - 1); LS.set("bm-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
