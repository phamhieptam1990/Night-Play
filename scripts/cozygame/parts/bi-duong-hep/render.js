/* Bi Lăn Trên Đường Hẹp — vẽ canvas kiểu 2.5D: con đường là các lát từ xa (gần đường chân trời) tới gần, chiếu phối cảnh giả (k = 1/(1+d/FOC)), có mặt bên dày, lan can, khe hở, đá quý, cổng đích.
   Giao diện (skinOf) đổi: màu mặt đường top1/top2, mặt bên side, lan can rail, nền bg(), chi tiết từng lát top(), hiệu ứng fx(), bi marbleA/marbleB, đá quý gem. */
const ctx = cv.getContext("2d"); let SC = 1;
const BASIC = { top1: "#e0b36a", top2: "#cf9f55", side: "#8a5a2a", rail: "#5a3614", edge: "#f4d79a", gem: "#8ff0ff", gemB: "#1d9bd6", marbleA: "#d9f6ff", marbleB: "#1d6fc4", glow: "", cg: ["#8fd4ff", "#2a5f9c"], sky: ["#7cc8ff", "#e9f8ff"], fog: "#e9f8ff" };
const SKN = () => Object.assign({}, BASIC, skinOf());
const kOf = d => 1 / (1 + d / FOC), yOf = k => YH + (YB - YH) * k;
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#14305a" : "#6fc0f8"); g.addColorStop(.5, dk ? "#27487c" : "#b9e4ff"); g.addColorStop(1, dk ? "#102240" : "#e9f8ff"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = dk ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.85)";
  for (let i = 0; i < 6; i++) { const x = ((i * 97 + tm * (6 + i * 2)) % (w + 160)) - 80, y = 80 + (i * 61) % 300, r = 18 + (i * 7) % 16; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.arc(x + r, y + 4, r * .8, 0, 6.283); c.arc(x - r, y + 6, r * .7, 0, 6.283); c.fill(); }
}
function paintPath(c, D, sk, tm) {
  const T = D.T, s0 = D.s, lo = Math.floor((s0 - 70) / SL) * SL;
  for (let s = Math.floor((s0 + DMAX) / SL) * SL; s >= lo; s -= SL) {
    if (s < -140 || s > T.len + 170 || inGap(T, s + SL / 2)) continue;
    const dA = s - s0, dB = s + SL - s0, kA = kOf(dA), kB = kOf(dB), yA = yOf(kA) + .8, yB2 = yOf(kB), cA = centerAt(D, s), cB = centerAt(D, s + SL), hA = hwAt(T, s), hB = hwAt(T, s + SL);
    const al = W / 2 + (cA - hA) * kA, ar = W / 2 + (cA + hA) * kA, bl = W / 2 + (cB - hB) * kB, br = W / 2 + (cB + hB) * kB, th = 15 * kA, fin = s >= T.len, idx = Math.floor(s / (SL * 2));
    c.globalAlpha = Math.max(0, Math.min(1, 1.7 * (1 - dA / DMAX)));
    c.fillStyle = sk.side; c.beginPath(); c.moveTo(al, yA); c.lineTo(ar, yA); c.lineTo(ar, yA + th); c.lineTo(al, yA + th); c.fill();
    c.fillStyle = s >= T.len && s < T.len + SL * 2 ? (idx % 2 ? "#fff" : "#222") : fin ? sk.top2 : (idx % 2 ? sk.top1 : sk.top2);
    c.beginPath(); c.moveTo(al, yA); c.lineTo(ar, yA); c.lineTo(br, yB2); c.lineTo(bl, yB2); c.closePath(); c.fill();
    if (sk.top) sk.top(c, { al, ar, bl, br, yA, yB: yB2, kA, s, idx, D, tm });
    if (!fin) { c.strokeStyle = sk.edge; c.lineWidth = Math.max(1, 3.2 * kA); c.lineCap = "round"; c.beginPath(); c.moveTo(al, yA); c.lineTo(bl, yB2); c.moveTo(ar, yA); c.lineTo(br, yB2); c.stroke(); }
  }
  c.globalAlpha = 1;
}
function paintGate(c, D, sk) {
  const T = D.T, d = T.len - D.s; if (d < -30 || d > DMAX) return; const k = kOf(d), y = yOf(k), cx = W / 2 + centerAt(D, T.len) * k, hw = T.endHw * k * .8, h = 80 * k;
  c.globalAlpha = Math.max(0, Math.min(1, 1.7 * (1 - d / DMAX))); c.strokeStyle = sk.rail; c.lineWidth = Math.max(2, 6 * k); c.lineCap = "round";
  c.beginPath(); c.moveTo(cx - hw, y); c.lineTo(cx - hw, y - h); c.moveTo(cx + hw, y); c.lineTo(cx + hw, y - h); c.stroke();
  c.fillStyle = "#e8454f"; rr(c, cx - hw, y - h, hw * 2, Math.max(4, 16 * k), 4 * k); c.fill();
  c.fillStyle = "#fff"; c.font = "800 " + Math.max(6, 13 * k) + "px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("🏁 FINISH 🏁", cx, y - h + Math.max(2, 8 * k)); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.globalAlpha = 1;
}
function gemShape(c, x, y, r, sk, tm) {
  c.save(); c.translate(x, y); c.scale(Math.abs(Math.cos(tm * 2.2 + x * .05)) * .5 + .5, 1);
  if (sk.glow) { c.shadowColor = sk.gem; c.shadowBlur = 10; }
  c.fillStyle = sk.gem; c.beginPath(); c.moveTo(0, -r); c.lineTo(r * .85, 0); c.lineTo(0, r); c.lineTo(-r * .85, 0); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.fillStyle = sk.gemB; c.beginPath(); c.moveTo(0, -r); c.lineTo(r * .85, 0); c.lineTo(0, r * .2); c.closePath(); c.globalAlpha *= .55; c.fill(); c.globalAlpha = 1;
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.moveTo(-r * .4, -r * .3); c.lineTo(0, -r * .7); c.stroke(); c.restore();
}
function paintGems(c, D, sk, tm) {
  const T = D.T;
  for (let i = T.gems.length - 1; i >= 0; i--) {
    const g = T.gems[i], d = g.s - D.s; if (D.got.has(i) || d < -30 || d > DMAX) continue;
    const k = kOf(d), x = W / 2 + (centerAt(D, g.s) + g.off * hwAt(T, g.s)) * k, y = yOf(k) - (g.air ? 36 : 13) * k - Math.sin(tm * 3 + i) * 2 * k;
    c.globalAlpha = Math.max(0, Math.min(1, 1.7 * (1 - d / DMAX)));
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, yOf(k) - 2 * k, 7 * k, 3 * k, 0, 0, 6.283); c.fill(); gemShape(c, x, y, 9 * k, sk, tm);
  }
  c.globalAlpha = 1;
}
function paintBall(c, D, sk) {
  const f = D.fall > 0 ? D.fall : 0, R = BALL_R * 1.4 * (1 - .45 * Math.min(1, f / .8)), bx = W / 2 + D.x, gy = YB - 3, by = YB - 10 - D.jz + 640 * f * f;
  const sq = D.land > 0 ? .22 * D.land / .2 : 0, hs = Math.max(.3, 1 - D.jz / 90);
  if (!f) { c.fillStyle = "rgba(0,0,0," + .3 * hs + ")"; c.beginPath(); c.ellipse(bx, gy, R * (1 + .1 * (1 - hs)), R * .42, 0, 0, 6.283); c.fill(); }
  c.save(); c.globalAlpha = f ? Math.max(0, 1 - f / .85) : 1; c.translate(bx, by); c.scale(1 + sq, 1 - sq);
  const g = c.createRadialGradient(-R * .35, -R * .4, R * .1, 0, 0, R * 1.05); g.addColorStop(0, sk.marbleA); g.addColorStop(1, sk.marbleB);
  if (sk.glow) { c.shadowColor = sk.marbleB; c.shadowBlur = 12; } c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.fill(); c.shadowBlur = 0;
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.clip(); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2.6;   /* vạch xoay cho thấy bi đang lăn */
  const ph = D.roll / (R * .9); c.beginPath(); c.ellipse(0, R * .95 * Math.sin(ph), R * 1.1, R * .38, 0, 0, 6.283); c.stroke(); c.restore();
  c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(-R * .35, -R * .4, R * .32, R * .2, -.6, 0, 6.283); c.fill(); c.restore();
}
function paintHud(c, D, sk, tm) {
  const tx = T("rule"); c.font = "800 15px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + 34, rx = (W - tw) / 2;
  rr(c, rx, 8, tw, 30, 15); c.fillStyle = "rgba(20,14,40,.72)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = sk.gem; c.beginPath(); c.arc(rx + 16, 23, 6, 0, 6.283); c.fill(); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(tx, rx + 28, 24); c.textAlign = "center"; c.textBaseline = "alphabetic";
  const p = progOf(D); rr(c, 22, 46, W - 44, 7, 3.5); c.fillStyle = "rgba(20,14,40,.5)"; c.fill(); rr(c, 22, 46, Math.max(7, (W - 44) * p), 7, 3.5); c.fillStyle = sk.gem; c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(22 + (W - 44) * p, 49.5, 5.5, 0, 6.283); c.fill(); c.strokeStyle = sk.gemB; c.lineWidth = 2; c.stroke();
  if (D.CF.wind) {   /* gió: mũi tên chỉ hướng + vạch gió bay ngang */
    const w = D.wind / (90 + 12 * D.lv), ax = W / 2 + w * 60; c.fillStyle = "rgba(20,14,40,.6)"; rr(c, W / 2 - 74, 60, 148, 24, 12); c.fill(); c.fillStyle = "#fff"; c.font = "800 14px Inter,system-ui,sans-serif"; c.fillText("💨", W / 2 - 52, 77);
    c.strokeStyle = "#8ff0ff"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(W / 2 - 24, 72); c.lineTo(W / 2 - 24 + w * 70, 72); c.stroke();
    c.fillStyle = "#8ff0ff"; c.beginPath(); c.arc(ax + 14, 72, 4, 0, 6.283); c.fill();
    c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const y = 100 + (i * 47) % 300, x = ((i * 83 + tm * D.wind * 2.4) % (W + 80) + W + 80) % (W + 80) - 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sign(D.wind || 1) * 26, y); c.stroke(); }
  }
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0; c.save(); c.translate(sh, 0);
  paintPath(c, D, sk, tm); paintGate(c, D, sk); paintGems(c, D, sk, tm); paintBall(c, D, sk);
  for (const q of D.pops) { const a = q.t / .6; c.globalAlpha = a; c.strokeStyle = sk.gem; c.lineWidth = 2; c.beginPath(); c.arc(W / 2 + D.x, YB - 12 - (1 - a) * 18, 8 + (1 - a) * 22, 0, 6.283); c.stroke(); c.globalAlpha = 1; }
  c.restore(); paintHud(c, D, sk, tm);
  if (D.flash > 0) { c.fillStyle = "rgba(255,60,60," + D.flash * .26 + ")"; c.fillRect(0, 0, W, H); }
  if (sk.fx) sk.fx(c, W, H, tm, dk);
}
function draw() { if (!ctx || !cv.width) return; const D = G, c = ctx; c.setTransform(SC, 0, 0, SC, 0, 0); c.clearRect(0, 0, W, H); paint(c, D, D ? D.time : 0, isDark()); }
function fitCanvas() {
  const w = $("cvw"); if (!w) return; const aw = w.clientWidth, ah = w.clientHeight; if (!aw || !ah) return;
  const s = Math.min(aw / W, ah / H), dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = Math.floor(W * s) + "px"; cv.style.height = Math.floor(H * s) + "px"; cv.width = Math.floor(W * s * dpr); cv.height = Math.floor(H * s * dpr); SC = cv.width / W; draw();
}
new ResizeObserver(fitCanvas).observe($("cvw"));
/* điều khiển: kéo ngang = lái (tính theo ĐỘ DỊCH ngón tay nên không cần chạm đúng chỗ bi), chạm nhanh không dịch = nhảy; phím ← → / A D lái, ↑ / cách = nhảy */
const GAIN = 1.4; let drag = null;
cv.addEventListener("pointerdown", e => { const D = G; if (!D || D.over || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} drag = { x: e.clientX, mv: 0, t: performance.now() }; });
cv.addEventListener("pointermove", e => {
  const D = G; if (!drag || !D || D.over) return; const r = cv.getBoundingClientRect(), dx = (e.clientX - drag.x) / r.width * W * GAIN; drag.x = e.clientX; drag.mv += Math.abs(dx); steer(D, dx);
});
const dragEnd = e => { const D = G, f = drag; drag = null; if (f && D && !D.over && e.type === "pointerup" && f.mv < 9 && performance.now() - f.t < 320) { jump(D); } };
cv.addEventListener("pointerup", dragEnd); cv.addEventListener("pointercancel", dragEnd);
const KB = { ArrowLeft: 1, a: 1, ArrowRight: 2, d: 2 };
addEventListener("keydown", e => { const D = G; if (!D || D.over || $("game").hidden || paused) return; if (KB[e.key]) { D.keys |= KB[e.key]; e.preventDefault(); } else if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { jump(D); e.preventDefault(); } });
addEventListener("keyup", e => { const D = G; if (D && KB[e.key]) D.keys &= ~KB[e.key]; });
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🔮 ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
