/* Chia Ruộng — luật: kéo ngón tay qua các ô kề nhau để vẽ một VÙNG (tối đa n ô, có thể rẽ nhánh). Chạm vào vùng đã vẽ để xoá nó.
   Thắng khi mọi ô đều thuộc một vùng và MỖI vùng đúng n ô. Loại Đua giờ / Ít nước / Xoay bàn thêm giới hạn riêng. */
const rankIdx = s => s >= 1500 ? 4 : s >= 1050 ? 3 : s >= 700 ? 2 : s >= 420 ? 1 : 0;
const scoreOf = D => D.pts + D.bonus;
const remain = D => D.CF.time ? Math.max(0, D.limit - D.time - D.pen) : 0;
const movesLeft = D => Math.max(0, D.maxMoves - D.moves);
let DIF = (() => { const v = Math.floor(+LS.get("cr-lv", 1)); return v >= 0 && v < CR_MAX + 30 ? v : 1; })();   /* cho phép vượt trần (level tự nâng) */
const lvOf = (seed, mode) => mode === "free" ? DIF : seed % 3;
const isDone = (D, r) => D.sh ? r.piece != null : r.cells.length === D.n;
const doneCount = D => D.regions.reduce((a, r) => a + (isDone(D, r) ? 1 : 0), 0);
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const B = Math.max(0, lv - (CR_MAX - 1)), L = LVC[Math.min(lv, CR_MAX - 1)], F = L.fix ? fixField(L.fix, seed) : genField(seed, L.n + (B >= 6 && !L.mx ? 1 : 0), Math.min(14, L.k + B), L.mx), k = F.sol.length, n = Math.max(...F.sol.map(r => r.length)), C = CFG[t];
  const D = { seed, mode, t, lv, n, k, sh: L.sh ? 1 : 0, mix: F.sol.some(r => r.length !== F.sol[0].length) ? 1 : 0, sizeSet: new Set(F.sol.map(r => r.length)), CF: C, ch: ch || null, gw: F.gw, gh: F.gh, at: F.at, cells: F.cells, sol: F.sol, rot: 0, reg: new Int16Array(F.cells.length).fill(-1),
    regions: [], nid: 1, cur: null, armed: -1, fx: [], pops: [], hint: null, hints: 3, erases: 0, moves: 0, pen: 0, pts: 0, bonus: 0, over: false, reason: "end", time: 0,
    flash: 0, shake: 0, beat: false, prevBest: 0, dur: 1e9 };
  D.tray = F.sol.map(r => skey(r.map(c => [F.cells[c].x, F.cells[c].y]))); D.used = D.tray.map(() => false);
  D.limit = Math.round(F.cells.length * 2.3 + 8); D.maxMoves = C.moves ? k + Math.max(3, Math.ceil(k * .7)) : 0; return D;
}
function freeCol(D) { const used = new Set(D.regions.map(r => r.col)); let c = 0; while (used.has(c)) c++; return c; }
function addRegion(D, cells, quiet) {
  const r = { id: D.nid++, cells: cells.slice(), col: freeCol(D) }; D.regions.push(r); for (const c of cells) D.reg[c] = r.id; if (!quiet) D.pops.push({ id: r.id, t: .35 }); return r;
}
function dropRegion(D, r) { if (r.piece != null) D.used[r.piece] = false; D.regions = D.regions.filter(q => q !== r); for (const c of r.cells) D.reg[c] = -1; }
const regOf = (D, c) => D.regions.find(r => r.id === D.reg[c]) || null;
const adj = (D, a, b) => Math.abs(D.cells[a].x - D.cells[b].x) + Math.abs(D.cells[a].y - D.cells[b].y) === 1;
function eraseRegion(D, r, quiet) {
  dropRegion(D, r); D.erases++; if (D.CF.time) D.pen += 2; if (D.CF.moves) D.moves++; D.hint = null;
  if (!quiet) sfx.bad2(); return D.CF.moves && D.moves >= D.maxMoves && !D.over ? movesOut(D, quiet) : false;
}
function strokeStart(D, c) {
  if (D.over || c < 0) return; D.armed = -1;
  const r = regOf(D, c); if (r) { eraseRegion(D, r); D.armed = c; return; }
  D.cur = addRegion(D, [c], true); sfx.ok();
}
function strokeMove(D, c) {
  if (D.over || c < 0) return;
  if (D.armed >= 0 && !D.cur) { if (c === D.armed || D.reg[D.armed] >= 0) return; D.cur = addRegion(D, [D.armed], true); D.armed = -1; sfx.ok(); }
  const r = D.cur; if (!r) return; const L = r.cells;   /* nối được vào BẤT KỲ ô nào của vùng đang vẽ (để ra hình chữ T, dấu cộng…) */
  if (L.length >= D.n || D.reg[c] >= 0 || !L.some(q => adj(D, q, c))) return;
  L.push(c); D.reg[c] = r.id; sfx.tick(L.length);
}
const matchPiece = (D, r) => { const k = skey(r.cells.map(c => [D.cells[c].x, D.cells[c].y])); return D.tray.findIndex((q, i) => q === k && !D.used[i]); };
function strokeEnd(D, quiet) {
  D.armed = -1; const r = D.cur; D.cur = null; if (!r || D.over) return;
  if (D.sh && D.sizeSet.has(r.cells.length)) {   /* đề có khay hình: vùng đủ ô phải KHỚP một hình còn lại, không thì bị gỡ */
    const i = matchPiece(D, r);
    if (i < 0) { dropRegion(D, r); if (D.CF.time) D.pen += 2; if (!quiet) { D.flash = .6; sfx.bad(); toast(T("badshape"), 1500); } if (D.CF.moves && ++D.moves >= D.maxMoves) movesOut(D, quiet); return; }
    D.used[i] = true; r.piece = i;
  }
  if (isDone(D, r)) { D.pts += 100; D.pops.push({ id: r.id, t: .5 }); if (!quiet) { sfx.combo(doneCount(D)); burst(6); NPJuice.text($("play"), "+100", { color: "#ffd24a", top: "17%", size: 5 }); } }
  else if (!quiet && r.cells.length > 1) sfx.ok();
  if (r.cells.length > 1) D.moves++;
  if (D.regions.length === doneCount(D) && D.reg.every(v => v >= 0)) { winNow(D, quiet); return; }
  if (D.CF.moves && D.moves >= D.maxMoves) movesOut(D, quiet);
}
function clearAll(D) {
  if (D.over || !D.regions.length) return false; for (const r of D.regions.slice()) dropRegion(D, r);
  D.cur = null; D.hint = null; D.erases++; if (D.CF.time) D.pen += 4; if (D.CF.moves) D.moves++; sfx.bad2(); return true;
}
function winNow(D, quiet) {
  if (D.over) return; const par = D.cells.length * 2.4;
  D.bonus = 300 + (D.CF.time ? Math.ceil(remain(D)) * 4 : Math.max(0, Math.floor(par - D.time)) * 4) - Math.min(200, D.erases * 15); D.bonus = Math.max(100, D.bonus);
  D.over = true; D.reason = "win"; if (quiet) return; sfx.end(); NPJuice.confetti($("play"), 24, CONF); setTimeout(() => { if (G === D) finish(D); }, 900);
}
function loseNow(D, why, quiet) {
  if (D.over) return; D.over = true; D.reason = why; D.cur = null; if (quiet) return; D.flash = 1; sfx.bad(); if (window.NPFx) NPFx.buzz([40, 30, 40]);
  setTimeout(() => { if (G === D) finish(D); }, 900);
}
const movesOut = (D, quiet) => { loseNow(D, "moves", quiet); return true; };
function useHint(D) {
  if (!D || D.over || D.hints <= 0) return false; let best = null, bs = 1e9;
  for (const s of D.sol) {   /* vùng lời giải ít vướng nhất với những gì đã vẽ */
    const bad = s.reduce((a, c) => a + (D.reg[c] >= 0 && !(regOf(D, c).cells.length === s.length && regOf(D, c).cells.every(q => s.includes(q))) ? 1 : 0), 0), ok = s.every(c => D.reg[c] >= 0 && regOf(D, c).cells.length === s.length && regOf(D, c).cells.every(q => s.includes(q)));
    if (!ok && bad < bs) { bs = bad; best = s; }
  }
  if (!best) return false; D.hints--; D.hint = { cells: best, t: 2.4 }; sfx.up(); hud(); return true;
}
function step(D, dt) {
  if (D.over) return; D.time += dt;
  for (const p of D.pops) p.t -= dt; D.pops = D.pops.filter(p => p.t > 0); for (const f of D.fx) f.t -= dt; D.fx = D.fx.filter(f => f.t > 0);
  if (D.hint) { D.hint.t -= dt; if (D.hint.t <= 0) D.hint = null; }
  D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 3);
  if (D.CF.rot) { const r = Math.floor(D.time / ROT_EVERY) % 4; if (r !== D.rot) { D.rot = r; D.cur = null; D.armed = -1; D.shake = 1; toast(T("rot"), 1300); sfx.up(); } }
  if (D.CF.time && remain(D) <= 0) { loseNow(D, "time"); return; }
  if (Math.floor(D.time * 4) !== D._q) { D._q = Math.floor(D.time * 4); hud(); }
}
function burst(n) {
  if (!isProSk() && n < 12) return;
  const host = $("play"), L = (skinOf().deco || ["🌾", "⭐"]);
  for (let i = 0; i < n; i++) {
    if (host.querySelectorAll(".eb2").length > 30) break;
    const e = document.createElement("i"), a = Math.random() * 6.283, d = 14 + Math.random() * 30; e.className = "eb2"; e.textContent = L[i % L.length];
    e.style.left = "50%"; e.style.top = "42%"; e.style.setProperty("--dx", Math.cos(a) * d + "cqw"); e.style.setProperty("--dy", (Math.sin(a) * d * .8 - 4) + "cqw");
    e.style.setProperty("--rt", (Math.random() * 120 - 60) + "deg"); host.appendChild(e); setTimeout(() => e.remove(), 950);
  }
}
const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function HUD(D) {
  const u = $("crH"); if (u) { u.textContent = "💡 " + T("hint") + " ×" + D.hints; u.disabled = D.hints <= 0 || D.over; }
  const v = $("crU"); if (v) { v.textContent = "↺ " + T("redo"); v.disabled = D.over || !D.regions.length; }
  return [[scoreOf(D), "sc"], [D.CF.time ? Math.ceil(remain(D)) + "s" : D.CF.moves ? "✋ " + movesLeft(D) : mmss(D.time), "tm"], [D.k - doneCount(D), "ex"]];
}
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, CR_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "🟩 " + T("sets", { n: doneCount(D), k: D.k }), D.erases ? "↺ " + D.erases : "", (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, CR_MAX - 1)][1], LVN[Math.min(D.lv, CR_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
function snapP(D) {
  if (!D.regions.length) return null;
  return { r: D.regions.map(r => r.cells.slice()), s: D.pts, t: Math.round(D.time * 10) / 10, n: D.hints, e: D.erases, m: D.moves, p: Math.round(D.pen) };
}
function restoreP(D, p) {
  for (const cs of (p.r || []).slice(0, 40)) {
    if (!Array.isArray(cs) || !cs.length || cs.length > D.n) continue; const L = cs.map(v => v | 0);
    if (L.some((c, i) => c < 0 || c >= D.cells.length || D.reg[c] >= 0 || L.indexOf(c) !== i || (i && !adj(D, L[i - 1], c)))) continue;
    const rg = addRegion(D, L, true); if (D.sh && D.sizeSet.has(L.length)) { const i = matchPiece(D, rg); if (i >= 0) { D.used[i] = true; rg.piece = i; } }
  }
  D.pts = +p.s || D.pts; D.time = +p.t || 0; D.hints = Math.max(0, Math.min(3, +p.n || 0)); D.erases = +p.e || 0; D.moves = +p.m || 0; D.pen = +p.p || 0;
  D.rot = D.CF.rot ? Math.floor(D.time / ROT_EVERY) % 4 : 0; hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; level 4-6 chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("cr-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
function ruleText() { return G ? T(G.mix ? "hintm" : "hint" + G.t, { n: G.n }) + (G.sh ? " " + T("shp") : "") : ""; }
function onBegin(D) { fitCanvas(); const u = $("crH"); if (u && !u._b) { u._b = 1; u.onclick = () => useHint(G); $("crU").onclick = () => { if (G && clearAll(G)) hud(); }; } $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): level = bảng LVC (trần CR_MAX = 14); chỉ ván chia xong mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: CR_MAX, endless: true, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = i; LS.set("cr-lv", i); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
