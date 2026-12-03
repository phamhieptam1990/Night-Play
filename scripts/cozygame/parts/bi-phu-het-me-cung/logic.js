/* Bi Phủ Hết Mê Cung — luật: vuốt (hoặc chạm cạnh viên bi / phím mũi tên) để chọn hướng; bi lăn THẲNG tới khi đụng đá/viền, mọi ô bi lăn qua đều được TÔ.
   Tô kín mọi ô trống là thắng. Mỗi ô tô được 10 điểm; thắng thêm điểm thưởng (ít lần lăn hơn lời giải ngắn nhất → thưởng cao). Có Hoàn tác (lùi 1 lần lăn), Làm lại, Gợi ý.
   Loại Đua giờ / Ít nước / Sương mù thêm giới hạn riêng. Lần lăn đã hoàn tác vẫn tính vào "số lần lăn" (D.moves) nên không lạm dụng được. */
const rankIdx = s => s >= 1000 ? 4 : s >= 800 ? 3 : s >= 600 ? 2 : s >= 400 ? 1 : 0;
const scoreOf = D => D.ncov * 10 + D.bonus;
const remain = D => D.CF.time ? Math.max(0, D.limit - D.time - D.pen) : 0;
const movesLeft = D => Math.max(0, D.maxMoves - D.moves);
let DIF = (() => { const v = Math.floor(+LS.get("bp-lv", 1)); return v >= 0 && v < BP_MAX ? v : v >= BP_MAX ? BP_MAX - 1 : 1; })();   /* vượt bảng chỉ lặp level cuối */
const lvOf = (seed, mode) => mode === "free" ? Math.min(DIF, BP_MAX - 1) : seed % 3;
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L = LVC[Math.min(lv, BP_MAX - 1)], F = genMaze(seed, L, 0), IMP = mode === "free" && lv >= BP_MAX - 1, C = IMP ? { time: 1, moves: 0, fog: 0 } : CFG[t] || CFG[0];   /* level 12: ép đua giờ 10 giây */
  const D = { seed, mode, t, lv, CF: C, ch: ch || null, M: F.M, gw: F.M.gw, gh: F.M.gh, par: F.par, sol: F.sol, pos: F.M.start, dirs: [], cov: new Uint8Array(F.M.blk.length), nz: F.M.nz, view: 0, zap: null, ncov: 0, seen: new Set(), anim: null, queue: -1,
    fx: [], pops: [], hint: null, hints: 3, erases: 0, undos: 0, moves: 0, pen: 0, bonus: 0, over: false, reason: "end", time: 0, flash: 0, shake: 0, fall: 0, trail: [], trailT: 0, beat: false, prevBest: 0, dur: 1e9 };
  D.nFree = F.M.nFree; D.limit = IMP ? 10 : Math.round(F.par * 3 + D.nFree * .5 + 14); D.maxMoves = C.moves ? F.par + Math.max(4, Math.ceil(F.par * .7)) : 0;
  mark(D, D.pos); look(D, D.pos); return D;
}
const layOf = (D, i) => (i / D.M.S) | 0;
function look(D, c) {   /* sương mù: đánh dấu ô đã thấy (bán kính 1 quanh bi, cùng tầng) */
  const S = D.M.S, z = (c / S) | 0, r = c % S, x = r % D.gw, y = (r / D.gw) | 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < D.gw && Y < D.gh) D.seen.add(z * S + Y * D.gw + X); }
}
function mark(D, c, quiet) {   /* tô ô c (nếu chưa tô) */
  if (D.cov[c]) return; D.cov[c] = 1; D.ncov++;
  if (!quiet) { D.pops.push({ c, t: .35 }); sfx.star(Math.min(8, D.ncov % 9)); }
}
/* áp dụng một lần lăn (đã biết path) vào trạng thái, không hiệu ứng */
function applyPath(D, path) { for (const c of path) { mark(D, c, true); look(D, c); } D.pos = path[path.length - 1]; }
const allDone = D => D.ncov >= D.nFree;
/* lăn bi theo hướng d. quiet = áp dụng tức thì, không hiệu ứng (khôi phục ván / bài đo). Trả true nếu bi đã lăn (đếm 1 lần lăn) */
function roll(D, d, quiet) {
  if (D.over || D.fall > 0) return false; if (D.anim) { if (!quiet) D.queue = d; return false; }
  const path = slidePath(D.M, D.pos, d);
  if (!path.length) { if (!quiet) { D.shake = .6; sfx.bump(); } return false; }
  D.moves++; D.dirs.push(d); D.hint = null;
  if (quiet) { applyPath(D, path); D.view = layOf(D, D.pos); if (allDone(D)) winNow(D, true); else if (D.CF.moves && D.moves >= D.maxMoves) loseNow(D, "moves", true); return true; }
  D.anim = { from: D.pos, path, t: 0, k: 0, d, dur: .07 + path.length * .055 }; D.view = layOf(D, D.pos); D.trail = []; sfx.roll(path.length); return true;
}
const path_tp = (a, k) => !!a.path.tp[k];
function endRoll(D) {
  const a = D.anim; D.anim = null; D.pos = a.path[a.path.length - 1]; D.view = layOf(D, D.pos); D.trail = [a.from].concat(a.path.slice(0, -1)); D.trailT = .5;
  if (allDone(D)) { D.fall = .6; sfx.fall(); return; }
  sfx.stop(); D.shake = .2; hud();
  if (D.CF.moves && D.moves >= D.maxMoves) { loseNow(D, "moves"); return; }
  if (D.queue >= 0) { const q = D.queue; D.queue = -1; roll(D, q); }
}
/* dựng lại ván từ đầu theo danh sách hướng (dùng cho Hoàn tác) */
function replay(D, dirs) {
  D.anim = null; D.queue = -1; D.pos = D.M.start; D.view = layOf(D, D.pos); D.zap = null; D.cov = new Uint8Array(D.M.blk.length); D.ncov = 0; D.seen = new Set(); D.dirs = []; D.hint = null; D.trail = [];
  mark(D, D.pos, true); look(D, D.pos); for (const d of dirs) { const p = slidePath(D.M, D.pos, d); if (p.length) { applyPath(D, p); D.dirs.push(d); D.view = layOf(D, D.pos); } }
}
function undo(D) {
  if (D.over || D.fall > 0 || !D.dirs.length) return false;
  replay(D, D.dirs.slice(0, -1)); D.undos++; if (D.CF.time) D.pen += 2; sfx.bad2(); return true;
}
function restart(D) {
  if (D.over || D.fall > 0 || (!D.dirs.length && !D.anim)) return false;
  replay(D, []); D.erases++; if (D.CF.time) D.pen += 4; if (D.CF.moves) D.moves++; sfx.bad2(); if (D.CF.moves && D.moves >= D.maxMoves) loseNow(D, "moves"); return true;
}
function winNow(D, quiet) {
  if (D.over) return; const extra = Math.max(0, D.moves - D.par), parT = D.par * 3 + D.nFree * .5 + 8;
  D.bonus = 300 + Math.max(0, 400 - extra * 40) + (D.CF.time ? Math.ceil(remain(D)) * 3 : Math.max(0, Math.floor(parT - D.time)) * 3) - Math.min(150, D.erases * 15 + D.undos * 5) - (3 - D.hints) * 20; D.bonus = Math.max(100, D.bonus);
  D.over = true; D.reason = "win"; if (quiet) return; sfx.end(); NPJuice.confetti($("play"), 24, CONF); burst(14); setTimeout(() => { if (G === D) finish(D); }, 900);
}
function loseNow(D, why, quiet) {
  if (D.over) return; D.over = true; D.reason = why; D.anim = null; D.queue = -1; if (quiet) return; D.flash = 1; sfx.bad(); if (window.NPFx) NPFx.buzz([40, 30, 40]);
  setTimeout(() => { if (G === D) finish(D); }, 900);
}
/* gợi ý: bot giải từ trạng thái hiện tại; nếu đề quá lớn mà bot hết sức thì dùng lời giải gốc khi đang đi đúng đường */
function useHint(D) {
  if (!D || D.over || D.hints <= 0 || D.anim || D.fall > 0) return false;
  let d = -1;   /* 1) đang đi đúng lời giải gốc → nước kế; 2) BFS ngắn nhất (đề nhỏ); 3) DFS tìm một đường (đề nhiều tầng) */
  if (D.dirs.every((x, i) => x === D.sol[i]) && D.dirs.length < D.sol.length) d = D.sol[D.dirs.length];
  if (d < 0) { const r = solveFrom(D.M, D.pos, D.cov, 12000); if (r && r.length) d = r[0]; }
  if (d < 0) { const r = dfsFrom(D.M, D.pos, D.cov, 60000); if (r && r.length) d = r[0]; }
  if (d < 0) { D.flash = .6; sfx.bad2(); return false; }   /* bí đường: nên Hoàn tác / Làm lại */
  D.view = layOf(D, D.pos); D.hint = { d, t: 2.6 }; D.hints--; sfx.up(); hud(); return true;
}
function step(D, dt) {
  if (D.over) return; D.time += dt;
  for (const p of D.pops) p.t -= dt; D.pops = D.pops.filter(p => p.t > 0);
  if (D.zap) { D.zap.t -= dt; if (D.zap.t <= 0) D.zap = null; }
  if (D.hint) { D.hint.t -= dt; if (D.hint.t <= 0) D.hint = null; }
  D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 3); D.trailT = Math.max(0, D.trailT - dt);
  const a = D.anim;
  if (a) { a.t += dt; const kk = Math.min(a.path.length, Math.floor(Math.min(1, a.t / a.dur) * a.path.length + 1e-6)); while (a.k < kk) { const q = a.path[a.k]; mark(D, q, false); look(D, q); D.view = layOf(D, q); if (path_tp(a, a.k)) { D.zap = { c: q, t: .5 }; sfx.star(7); } a.k++; } if (a.t >= a.dur) endRoll(D); }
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
