/* Thổi Bóng Bay Sắp Nổ — luật: giữ tay (chạm giữ / phím cách) để THỔI bóng to dần, thả tay để CHỐT điểm = độ to × hệ số bóng × 250.
   Bóng NỔ khi độ to s chạm ngưỡng ẩn b → mất điểm quả đó. Chốt trong vùng báo (rung, đỏ, cót két) = "sát nút": combo +1 và thưởng thêm. Hết n quả: đạt mục tiêu của level là thắng.
   Giai đoạn bóng D.st: 0 vào sân · 1 chờ giữ tay · 2 đang thổi · 3 kết quả (bay lên / nổ). Mọi kết quả đi qua settle() nên khôi phục ván dở (snapP/restoreP) cho đúng y như chơi thật. */
const rankIdx = s => s >= 1100 ? 4 : s >= 850 ? 3 : s >= 600 ? 2 : s >= 350 ? 1 : 0;
const scoreOf = D => D.pts + D.bonus;
const remain = D => D.CF.time ? Math.max(0, D.limit - D.pt) : 0;
let DIF = (() => { const v = Math.floor(+LS.get("bb-lv", 1)); return v >= 0 && v < BB_MAX ? v : v >= BB_MAX ? BB_MAX - 1 : 1; })();   /* vượt bảng chỉ lặp level cuối */
const lvOf = (seed, mode) => mode === "free" ? Math.min(DIF, BB_MAX - 1) : seed % 3;
const cueOf = (D, s) => { const B = D.deck[Math.min(D.i, D.n - 1)]; return Math.max(0, Math.min(1, (s - (B.b - B.w)) / B.w)); };
/* rung nhầm (Bóng nhát / loại Bóng giả): trả 0..1 khi độ to đang nằm trong cửa sổ rung giả của quả bóng */
const decoyOf = (D, s) => { const B = D.deck[Math.min(D.i, D.n - 1)]; return B.fk && s >= B.fk[0] && s <= B.fk[1] ? .55 + .3 * Math.sin(D.time * 14) : 0; };
function newGame(seed, mode, t, ch) {
  const lv = lvOf(seed, mode); seed = seed - seed % 3 + lv % 3;   /* độ khó nằm trong hạt giống → chia sẻ/thách đấu/đấu lại đúng ván */
  const L = LVC[Math.min(lv, BB_MAX - 1)], CF = CFG[t] || CFG[0], deck = genDeck(seed, L, CF), perfect = perfectOf(deck);
  const D = { seed, mode, t, lv, L, CF, ch: ch || null, deck, n: L.n, perfect, goal: Math.round(perfect * L.g), i: 0, s: 0, st: 0, stT: 0, how: "", held: false, res: [], pts: 0, bonus: 0, combo: 0, maxCombo: 0,
    bursts: 0, over: false, reason: "end", time: 0, pt: 0, limit: Math.round(L.n * (.62 / L.v + .9)) + 3, tn: 0, ck: 0, fly: null, pieces: [], flash: 0, shake: 0, near: 0, beat: false, prevBest: 0, dur: 1e9 };
  return D;
}
/* áp dụng kết quả một quả bóng (cả khi chơi thật lẫn khôi phục): nổ hoặc chốt ở độ to s */
function settle(D, bursted, s) {
  const B = D.deck[D.i]; if (bursted) { D.res.push(-1); D.combo = 0; D.bursts++; D.i++; return { pts: 0, danger: false }; }
  const pts = ptsOf(B, s), danger = s >= B.b - B.w && B.w > .02; D.res.push(s); D.pts += pts; D.i++;
  if (danger) { D.combo++; D.maxCombo = Math.max(D.maxCombo, D.combo); D.bonus += Math.min(200, 40 * D.combo); } else D.combo = 0;
  return { pts, danger };
}
function press(D) {
  if (!D || D.over) return; D.held = true;
  if (D.st === 1) { D.st = 2; D.s = Math.max(D.s, 0); D.tn = 0; D.ck = 0; sfx.start(); }
}
function release(D) {
  if (!D) return; D.held = false; if (D.over || D.st !== 2) return;
  if (D.s < .035) { D.st = 1; D.s = 0; return; }   /* chạm nhẹ quá thì chưa tính */
  bankNow(D);
}
function bankNow(D) {
  const B = D.deck[D.i], s = D.s, r = settle(D, false, s), n = D.pts + D.bonus;
  D.st = 3; D.stT = 0; D.how = "bank"; D.fly = { s, pts: r.pts, danger: r.danger }; sfx.bank(s); hud();
  if (r.danger) { sfx.combo(D.combo + 4); NPJuice.text($("play"), T("close", { n: D.combo }), { color: "#ffd24a", top: "17%", size: 5 }); NPJuice.confetti($("play"), 10 + D.combo * 4, CONF); burst(12 + D.combo * 2); }
  else if (B.m >= 1.6) NPJuice.text($("play"), "+" + r.pts, { color: "#7dffb0", top: "17%", size: 4.5 });
  if (D.i >= D.n) { D.over = true; D.reason = endReason(D); } if (D.over) finishSoon(D);
}
function finishSoon(D) {   /* kết thúc ván: chờ hoạt ảnh quả cuối xong rồi mới sang màn điểm */
  setTimeout(() => { if (G !== D) return; if (D.reason === "win") { sfx.end(); NPJuice.confetti($("play"), 24, CONF); } finish(D); }, 1400);
}
const endReason = D => D.reason === "time" ? "time" : scoreOf(D) >= D.goal ? "win" : "end";
function popNow(D, byTime) {
  const B = D.deck[D.i], s = Math.min(1, D.s); settle(D, true, s); D.st = 3; D.stT = 0; D.how = "burst"; D.flash = 1; D.shake = .6; D.fly = { s, lost: ptsOf(B, B.b), col: B.col };
  const R = 22 + s * 100; D.pieces = [];
  for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283 + Math.random() * .3, v = 150 + Math.random() * 260; D.pieces.push({ x: CXB + Math.cos(a) * R * .6, y: CYB + Math.sin(a) * R * .6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: Math.random() * 6, vr: (Math.random() - .5) * 18, z: 7 + Math.random() * 11, life: 1.2 }); }
  sfx.pop(); if (window.NPFx) NPFx.buzz([60, 40, 90]); burst(14); NPJuice.text($("play"), T("boom"), { color: "#ff5a5a", top: "17%", size: 6 });
  if (byTime) { D.reason = "time"; D.over = true; } else if (D.i >= D.n) { D.over = true; D.reason = endReason(D); }
  if (D.over) finishSoon(D);
}
function nextBalloon(D) { if (D.over) return; D.s = 0; D.st = 0; D.stT = 0; D.how = ""; D.fly = null; D.near = 0; hud(); }
function step(D, dt) {
  if (D.over && D.st !== 3) return; D.time += dt;
  D.flash = Math.max(0, D.flash - dt * 2.2); D.shake = Math.max(0, D.shake - dt * 2.4);
  for (const p of D.pieces) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.r += p.vr * dt; p.life -= dt; } D.pieces = D.pieces.filter(p => p.life > 0 && p.y < H + 40);
  if (D.st === 0) { D.stT += dt; if (D.stT >= .5) { D.st = 1; D.stT = 0; if (D.held) press(D); } return; }
  if (D.st === 3) { D.stT += dt; if (!D.over && D.stT >= (D.how === "burst" ? 1.05 : .85)) nextBalloon(D); return; }
  D.pt += dt; if (D.CF.time && remain(D) <= 0) { if (D.st === 2) popNow(D, true); else { D.over = true; D.reason = "time"; sfx.bad(); NPJuice.text($("play"), T("time"), { color: "#ff5a5a", top: "17%", size: 5 }); setTimeout(() => { if (G === D) finish(D); }, 900); } return; }
  if (D.st !== 2) return;
  if (!D.held) { release(D); return; }
  const B = D.deck[D.i]; D.s += B.v * dt; D.stT += dt;
  if (D.s >= B.b) { popNow(D); return; }
  const qr = cueOf(D, D.s), q = Math.max(qr, decoyOf(D, D.s)); D.near = qr;
  D.tn -= dt; if (D.tn <= 0) { D.tn = .075; sfx.blow(D.s); }
  if (q > 0) { D.ck -= dt; if (D.ck <= 0) { D.ck = .2 - .13 * q; sfx.creak(q); } }
}
function burst(n) {
  if (!isProSk() && n < 12) return;
  const host = $("play"), L = (skinOf().deco || ["🎈", "⭐"]);
  for (let i = 0; i < n; i++) {
    if (host.querySelectorAll(".eb2").length > 30) break;
    const e = document.createElement("i"), a = Math.random() * 6.283, d = 14 + Math.random() * 30; e.className = "eb2"; e.textContent = L[i % L.length];
    e.style.left = "50%"; e.style.top = "42%"; e.style.setProperty("--dx", Math.cos(a) * d + "cqw"); e.style.setProperty("--dy", (Math.sin(a) * d * .8 - 4) + "cqw");
    e.style.setProperty("--rt", (Math.random() * 120 - 60) + "deg"); host.appendChild(e); setTimeout(() => e.remove(), 950);
  }
}
function HUD(D) {
  const mid = D.CF.time ? [Math.ceil(remain(D)) + "s", "tm"] : [Math.min(D.i + 1, D.n) + "/" + D.n, "bl"];
  return [[scoreOf(D), "sc"], mid, [D.combo > 1 ? "🔥×" + D.combo : D.combo ? "×1" : "–", "cb"]];
}
function endChips(D) {
  const n = scoreOf(D), lv = LVN[Math.min(D.lv, BB_MAX - 1)];
  return [lv[0] + " " + L2([lv[1], lv[2]]), TYPES[D.t][0] + " " + L2([TYPES[D.t][1], TYPES[D.t][2]]), "🎯 " + n + "/" + D.goal, "🎈 " + (D.n - D.bursts) + "/" + D.n, "💥 " + D.bursts,
    D.maxCombo ? "🔥×" + D.maxCombo : "", (D.prevBest > 0 && n > D.prevBest) ? T("rec") : ""];
}
const shareT = D => L2([LVN[Math.min(D.lv, BB_MAX - 1)][1], LVN[Math.min(D.lv, BB_MAX - 1)][2]]) + " · " + L2([TYPES[D.t][1], TYPES[D.t][2]]);
/* chơi hộ / tiếp tục ván dở: lưu danh sách kết quả từng quả ("x" = nổ, số = độ to ×1000 lúc chốt) rồi phát lại qua settle() */
function snapP(D) {
  if (!D.res.length || D.res.length >= D.n || D.over) return null;
  return { r: D.res.map(x => x < 0 ? "x" : Math.round(x * 1000)).join(","), t: Math.round(D.pt * 10) / 10 };
}
function restoreP(D, p) {
  for (const tk of String(p.r || "").split(",").slice(0, D.n)) { if (D.i >= D.n) break; if (tk === "x") settle(D, true, 0); else settle(D, false, Math.max(0, Math.min(.99, (+tk || 0) / 1000))); }
  D.pt = +p.t || 0; D.st = 0; D.stT = 0; D.s = 0;
  if (D.i >= D.n) { D.over = true; D.reason = endReason(D); } hud();
}
function renderLevels() {
  let b = $("lvs"); if (!b) { b = document.createElement("div"); b.className = "lvs"; b.id = "lvs"; $("home").insertBefore(b, $("tys")); }
  b.innerHTML = ""; LVN.slice(0, 3).forEach((t, i) => {
    const e = document.createElement("button"); e.type = "button";   /* 3 chip cố định; các level sau chỉ mở bằng lên level */
    e.className = "lv" + (DIF === i || (i === 2 && DIF > 2) ? " on" : "");
    e.textContent = t[0] + " " + L2([t[1], t[2]]); e.onclick = () => { DIF = i; LS.set("bb-lv", i); renderLevels(); }; b.appendChild(e);
  });
}
const ruleText = () => G ? T("hint" + G.t, { n: G.goal }) : "";
function onBegin(D) { fitCanvas(); $("gHint").textContent = ruleText(); }
function onLang(D) { $("gHint").textContent = ruleText(); hud(); }
new MutationObserver(() => { if (!$("home").hidden) renderLevels(); }).observe($("home"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#bLang")) setTimeout(renderLevels, 0); });
renderLevels();
/* lên level khi kết thúc màn (shared/levelup.js): 12 level hữu hạn trong bảng LVC; chỉ ván thắng mới mở level tiếp */
window.NPLevel && NPLevel.attach({ levels: BB_MAX, endless: false, cur: () => G ? G.lv : -1, won: () => !!G && G.reason === "win",
  skip: () => !G || G.mode !== "free" || !!G.ch,
  go: i => { DIF = Math.min(i, BB_MAX - 1); LS.set("bb-lv", DIF); if (PF.pro && PF.pro.trial) PF.lockPro(); begin(newSeed(), "free", G ? G.t : TY, null); } });
