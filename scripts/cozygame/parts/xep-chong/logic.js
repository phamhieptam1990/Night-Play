/* Xếp Chồng Thăng Bằng — luật: khối chờ trượt ngang phía trên tháp; chạm (hoặc kéo ngang rồi thả) để thả, nút ↻ xoay 45°. Khối rơi theo vật lý (physics.js) lên bàn/tháp.
   Có khối rơi khỏi bàn hoặc tháp sập thì thua; xếp hết N khối là thắng. Điểm = chiều cao tháp (cm) + thưởng khối đặt gọn + thưởng thắng.
   Tất định: bước 1/60 giây cố định, các lần thả lưu dạng [tick, x, góc] nên chơi hộ mô phỏng lại đúng ván (snapP/restoreP). */
const rankIdx = s => s >= 900 ? 4 : s >= 700 ? 3 : s >= 500 ? 2 : s >= 300 ? 1 : 0;
const scoreOf = D => D.pts + D.bonus;
let DIF = (() => { const v = Math.floor(+LS.get("xt-lv", 1)); return v >= 0 && v < XT_MAX ? v : v >= XT_MAX ? XT_MAX - 1 : 1; })();
const lvOf = (seed, mode) => mode === "free" ? DIF : seed % 3;
const heightOf = D => { let y = TOP; for (const b of D.blocks) for (const p of b.ws) for (const v of p.v) if (v[1] < y) y = v[1]; return y; };
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L0 = LVC[Math.min(lv, XT_MAX - 1)], C = CFG[t] || CFG[0], L = Object.assign({}, L0);
  if (C.wind) L.wind = Math.max(L.wind, 50) * 2.2; if (C.rock) { L.rock = Math.max(L.rock, .035) * 1.5; L.shk = Math.max(L.shk, 6); }
  const n = C.few ? Math.max(6, Math.ceil(L.n * .6)) : L.n, W = newWorld(), tb = addBody(W, mkTable(L));
  const D = { seed, mode, t, lv, CF: C, L, N: n, ch: ch || null, W, tb, blocks: [], seq: pickSeq(seed, n, L.md, lv), placed: 0, state: "ready", held: null, swT: 0, tick: 0, time: 0, drops: [], pts: 0, bonus: 0, hMax: 0, topY: TOP,
    streak: 0, neat: 0, over: false, reason: "end", flash: 0, shake: 0, fx: [], pops: [], cam: 0, since: 0, calm: 0, snap: null, q: false, drag: null, phase: sub(seed, 5)() * 6.28, prevBest: 0, dur: 1e9 };
  W.drive = () => driveTable(D); W.t = 0; spawn(D); return D;
}
/* bàn: lắc nghiêng (rock), rung ngang (shk), nghiêng sẵn (tilt) — theo thời gian mô phỏng nên tất định */
function driveTable(D) {
  const L = D.L, t = D.W.t, b = D.tb, wr = 6.283 * .3, ws = 6.283 * .45;
  b.a = L.tilt + L.rock * Math.sin(wr * t); b.w = L.rock * wr * Math.cos(wr * t);
  b.x = CX + L.shk * Math.sin(ws * t); b.vx = L.shk * ws * Math.cos(ws * t); b.y = TOP + TBH / 2; b.vy = 0;
}
const windNow = D => D.L.wind * Math.sin(D.tick / 60 * .9 + D.phase);
function spawn(D) {
  if (D.placed >= D.N) return; const k = D.seq[D.placed], sz = D.L.sz, r = UNIT * sz * 1.05;
  D.held = { k, rot: 0, x: CX, r, y: Math.min(D.topY - 120 - r, TOP - 150) }; D.swT = 0; D.state = "ready"; D.since = 0; D.calm = 0;
}
function heldX(D) { const h = D.held, amp = Math.min(120, CX - h.r - 6); return D.drag != null ? Math.max(h.r + 6, Math.min(W - h.r - 6, D.drag)) : CX + amp * Math.sin(D.L.sw * D.swT / 60); }
function rotate(D, dir) { if (!D || D.over || D.state !== "ready" || !D.held) return false; D.held.rot = (D.held.rot + (dir || 1) + 8) % 8; if (!D.q) sfx.tick(D.held.rot); return true; }
function dropNow(D, x) {
  if (D.over || D.state !== "ready" || !D.held) return false; const h = D.held, b = mkBlock(h.k, D.L.sz, D.L.fr, x == null ? heldX(D) : x, h.y, h.rot * Math.PI / 4);
  b.vy = 30; addBody(D.W, b); D.blocks.push(b); D.drops.push([D.tick, Math.round(b.x * 10), h.rot]); D.snap = D.blocks.map(o => [o.x, o.y, o.a]); D.placed++; D.held = null; D.state = "fall"; D.since = 0; D.calm = 0; D.drag = null;
  if (!D.q) sfx.drop(); return true;
}
function loseNow(D, why, quiet) {
  if (D.over) return; D.over = true; D.reason = why; D.held = null; if (quiet || D.q) return; D.flash = 1; D.shake = .8; sfx.bad(); if (window.NPFx) NPFx.buzz([40, 30, 40]);
  setTimeout(() => { if (G === D) finish(D); }, 1100);
}
function winNow(D) {
  if (D.over) return; D.bonus += 100 + D.N * 4; D.over = true; D.reason = "win"; D.held = null; if (D.q) return; sfx.end(); NPJuice.confetti($("play"), 24, CONF); burst(14);
  setTimeout(() => { if (G === D) finish(D); }, 1000);
}
function pop(D, t, c) { if (!D.q) NPJuice.text($("play"), t, { color: c || "#ffd24a", top: "17%", size: 4.5 }); }
/* xong một khối: tính chiều cao + thưởng đặt gọn; kiểm tra tháp sập; còn khối thì thả khối kế */
function settle(D) {
  const y = heightOf(D), h = TOP - y, nb = D.blocks[D.blocks.length - 1]; D.topY = Math.min(D.topY, y);
  let moved = 0; D.snap.forEach((s, i) => { if (i < D.snap.length - 1) moved = Math.max(moved, Math.hypot(D.blocks[i].x - s[0], D.blocks[i].y - s[1]) + Math.abs(D.blocks[i].a - s[2]) * 30); });
  if (D.hMax > 110 && h < D.hMax * .55) { loseNow(D, "fall"); return; }
  D.hMax = Math.max(D.hMax, h); D.topY = TOP - D.hMax; const old = D.pts; D.pts = Math.max(D.pts, Math.round(D.hMax / 2) * (D.CF.few ? 1.5 : 1) | 0);
  const onTop = Math.abs(nb.x - D.tb.x) < D.L.tw / 2 + 10 && moved < 3;
  if (onTop) { D.streak++; const b = 12 + Math.min(D.streak, 6) * 3; D.bonus += b; D.neat++; if (!D.q) { sfx.star(D.streak); pop(D, "+" + (b + D.pts - old) + (D.streak > 2 ? " 🔥" + D.streak : "")); } }
  else { D.streak = 0; if (!D.q) { sfx.ok(); if (D.pts > old) pop(D, "+" + (D.pts - old), "#8fe3a0"); } }
  if (D.placed >= D.N) { winNow(D); return; } spawn(D);
}
function step(D, dt) {
  if (D.over) { if (!D.q) { D.flash = Math.max(0, D.flash - dt * 2); D.shake = Math.max(0, D.shake - dt * 2); } return; }
  D.tick++; D.time = D.tick / 60; D.W.wind = windNow(D); stepWorld(D.W);
  if (D.held) D.swT++; if (D.W.hit > 18 && !D.q) sfx.hit(Math.min(1, D.W.hit / 120));
  for (const b of D.blocks) if (b.y > TOP + 90 || Math.abs(b.x - CX) > 330) { loseNow(D, "fall"); return; }
  if (D.state === "fall") {
    D.since++; let mx = 0; for (const b of D.blocks) mx = Math.max(mx, bodySpeed(b)); const lim = D.L.rock > 0 || D.L.shk > 0 ? 14 : 8;
    D.calm = mx < lim ? D.calm + 1 : 0; if ((D.since > 40 && D.calm > 22) || D.since > 210) settle(D);
  }
  if (!D.q) {
    const tg = Math.min(0, D.topY - 215); D.cam += (tg - D.cam) * .07; for (const p of D.pops) p.t -= dt; D.pops = D.pops.filter(p => p.t > 0);
    D.flash = Math.max(0, D.flash - dt * 2.5); D.shake = Math.max(0, D.shake - dt * 2.5);
  }
}
function burst(n) {
  if (!isProSk() && n < 12) return;
  const host = $("play"), L = (skinOf().deco || ["🧱", "⭐"]);
  for (let i = 0; i < n; i++) {
    if (host.querySelectorAll(".eb2").length > 30) break;
    const e = document.createElement("i"), a = Math.random() * 6.283, d = 14 + Math.random() * 30; e.className = "eb2"; e.textContent = L[i % L.length];
    e.style.left = "50%"; e.style.top = "42%"; e.style.setProperty("--dx", Math.cos(a) * d + "cqw"); e.style.setProperty("--dy", (Math.sin(a) * d * .8 - 4) + "cqw");
    e.style.setProperty("--rt", (Math.random() * 120 - 60) + "deg"); host.appendChild(e); setTimeout(() => e.remove(), 950);
  }
}
const cmOf = D => Math.round(D.hMax / 4);
function HUD(D) {
  const u = $("xtR"); if (u) { u.textContent = "↻ " + T("rot"); u.disabled = D.over || D.state !== "ready"; }
  const v = $("xtD"); if (v) { v.textContent = "⬇ " + T("drp"); v.disabled = D.over || D.state !== "ready"; }
  return [[Math.round(scoreOf(D)), "sc"], [D.placed + "/" + D.N, "tm"], [cmOf(D) + " cm", "ex"]];
}
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, XT_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "🧱 " + D.placed + "/" + D.N, "📏 " + cmOf(D) + " cm", D.neat ? "✨ " + D.neat : "", (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, XT_MAX - 1)][1], LVN[Math.min(D.lv, XT_MAX - 1)][2]]) + " · " + cmOf(D) + " cm";
function snapP(D) {
  if (!D.drops.length || D.drops.length > 44) return null;
  return { d: D.drops.map(a => a[0] + "." + a[1] + "." + a[2]).join(","), k: D.tick };
}
function restoreP(D, p) {
  D.q = true; const run = to => { while (D.tick < to && !D.over) step(D, 1 / 60); };
  for (const s of String(p.d || "").split(",").slice(0, 44)) { const a = s.split(".").map(Number); if (a.length !== 3 || !isFinite(a[0])) continue; run(a[0]); if (D.over) break; if (D.held) D.held.rot = ((a[2] % 8) + 8) % 8; dropNow(D, a[1] / 10); }
  run(+p.k || D.tick); D.q = false; D.cam = Math.min(0, D.topY - 215); hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("xt-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
function ruleText() { return G ? T("hint" + G.t, { n: G.N }) : ""; }
function onBegin(D) { fitCanvas(); const u = $("xtR"); if (u && !u._b) { u._b = 1; u.onclick = () => { rotate(G); hud(); }; $("xtD").onclick = () => { dropNow(G); hud(); }; } $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): 12 level hữu hạn; chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: XT_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, XT_MAX - 1); LS.set("xt-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
