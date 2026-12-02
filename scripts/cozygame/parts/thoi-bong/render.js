/* Thổi Bóng Bay Sắp Nổ — vẽ khung chơi (nền, hàng bóng đã chơi, thanh mục tiêu, nhãn loại bóng, bóng rung/đổi đỏ, mảnh nổ, bóng bay lên khi chốt), vào-ra điều khiển (giữ chạm / phím cách), thẻ chia sẻ. */
const ctx = cv.getContext("2d"); let SC = 1;
function bgBasic(c, w, h, tm, dk) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#2a2058" : "#8fd4ff"); g.addColorStop(1, dk ? "#4a2a70" : "#ffe3f0"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = dk ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.75)";
  for (let i = 0; i < 4; i++) { const x = ((tm * (6 + i * 3) + i * 120) % (w + 160)) - 80, y = 90 + i * 85; for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 28], [52, 0, 22], [26, 8, 24]]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 6.283); c.fill(); } }
  if (dk) { c.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 24; i++) c.fillRect((i * 97) % w, (i * 53) % (h * .6), 1.6, 1.6); }
}
function geoBalloon(D) {   /* toạ độ + độ nghiêng của bóng hiện tại (rung khi sắp nổ, đảo khi có gió) */
  const B = D.deck[Math.max(0, Math.min(D.st === 3 ? D.i - 1 : D.i, D.n - 1))], q = D.st === 2 ? cueOf(D, D.s) : 0, qs = D.st === 2 ? Math.max(q, decoyOf(D, D.s)) : 0, r = radius(D.s);   /* q = báo thật (đỏ mặt), qs = rung (kể cả rung giả) */
  let dx = Math.sin(D.time * 70) * qs * 5.5, dy = Math.cos(D.time * 83) * qs * 3, rot = Math.sin(D.time * 45) * qs * .05;
  if (D.CF.wind) { dx += Math.sin(D.time * 1.9 + B.ph) * (10 + D.s * 26); dy += Math.sin(D.time * 2.6 + B.ph) * 4; rot += Math.sin(D.time * 1.9 + B.ph) * .09; }
  return { B, q, r, x: CXB + dx, y: CYB + dy, rot };
}
function paintTop(c, D, sk) {
  const n = D.n, gap = Math.min(30, 300 / n), x0 = W / 2 - gap * (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap, v = D.res[i], B = D.deck[i], cur = i === D.i && !D.over, col = sk.pal[B.col % sk.pal.length][1];
    c.beginPath(); c.arc(x, 22, 10, 0, 6.283);
    if (v == null) { c.fillStyle = cur ? "rgba(255,230,120,.95)" : "rgba(255,255,255,.28)"; c.fill(); if (cur) { c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.stroke(); } }
    else if (v < 0) { c.fillStyle = "rgba(255,70,70,.9)"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 4, 18); c.lineTo(x + 4, 26); c.moveTo(x + 4, 18); c.lineTo(x - 4, 26); c.stroke(); }
    else { c.fillStyle = col; c.fill(); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2; c.stroke(); c.fillStyle = "#fff"; c.font = "800 10px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.fillText(Math.round(v * 100), x, 26); }
  }
  const bx = 34, bw = W - 68, f = clamp01(scoreOf(D) / Math.max(1, D.goal)), ok = scoreOf(D) >= D.goal;
  rr(c, bx, 44, bw, 12, 6); c.fillStyle = "rgba(10,8,30,.5)"; c.fill(); rr(c, bx, 44, Math.max(12, bw * f), 12, 6); c.fillStyle = ok ? "#3ddc84" : "#ffc928"; c.fill();
  c.font = "800 12px Inter,system-ui,sans-serif"; c.textAlign = "left"; c.fillStyle = "#fff"; c.fillText("🎯 " + T("goal", { n: D.goal }), bx, 74); c.textAlign = "right"; c.fillText(ok ? "✓" : "", W - bx, 74);
}
function paintKind(c, B, st) {   /* nhãn loại bóng hiện tại: tên + hệ số điểm */
  const KD = KINDS[B.k], tx = L2([KD.vi, KD.en]); c.font = "800 14px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + 28, rx = (W - tw) / 2, a = Math.min(1, st / .25);
  c.globalAlpha = a; rr(c, rx, 84, tw, 26, 13); c.fillStyle = "rgba(20,14,40,.7)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(tx, W / 2, 98); c.textBaseline = "alphabetic"; c.globalAlpha = 1;
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) { paintPump(c, null, tm, sk); return; }
  const sh = D.shake > 0 ? Math.sin(D.time * 80) * 5 * D.shake : 0; c.save(); c.translate(sh, 0);
  paintTop(c, D, sk);
  const g = geoBalloon(D), B = g.B, showG = !D.CF.wind && D.i < D.n; if (showG && D.st < 3) paintGauge(c, D, B, sk);
  if (D.st < 3 || (D.st === 3 && D.how === "bank")) {
    let x = g.x, y = g.y, r = g.r, al = 1;
    if (D.st === 0) { const k = clamp01(D.stT / .5), e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); r *= Math.max(.01, e); y += (1 - k) * 60; }
    if (D.st === 3) { const k = clamp01(D.stT / .85), e = k * k; y -= e * (CYB + 150); x += Math.sin(k * 9) * 10 * k; al = 1 - Math.max(0, k - .7) / .3; r = radius(D.fly.s); }
    c.save(); c.translate(x, y); c.rotate(g.rot); c.translate(-x, -y);
    if (D.st < 3) paintString(c, x, y, r, tm, sk);
    paintBalloon(c, x, y, r, B, D.st === 2 ? g.q : 0, tm, sk, al); c.restore();
    if (D.st === 1 || D.st === 2) {   /* số điểm đang có nếu chốt lúc này */
      const v = ptsOf(B, D.s), fs = Math.max(20, Math.min(46, r * .5)); c.font = "900 " + fs + "px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 6; c.strokeStyle = "rgba(20,10,40,.55)"; c.lineJoin = "round"; c.strokeText("+" + v, x, y + r * .42); c.fillStyle = sk.ink; c.fillText("+" + v, x, y + r * .42); c.textBaseline = "alphabetic";
    }
    if (D.st === 3 && D.fly) { const k = clamp01(D.stT / .85); c.globalAlpha = 1 - k * .6; c.font = "900 44px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.lineWidth = 7; c.strokeStyle = "rgba(20,10,40,.6)"; c.lineJoin = "round";
      const tt = "+" + D.fly.pts; c.strokeText(tt, CXB, CYB + 40 - k * 60); c.fillStyle = D.fly.danger ? "#ffd24a" : "#fff"; c.fillText(tt, CXB, CYB + 40 - k * 60); c.globalAlpha = 1; }
  }
  if (D.st === 3 && D.how === "burst" && D.fly) {   /* nổ: vòng sáng, tia, mảnh, số điểm mất */
    const k = clamp01(D.stT / .5), R = radius(D.fly.s); c.strokeStyle = "rgba(255,255,255," + (1 - k) + ")"; c.lineWidth = 10 * (1 - k) + 2; c.beginPath(); c.arc(CXB, CYB, R * (.7 + k * .9), 0, 6.283); c.stroke();
    c.strokeStyle = "rgba(255,230,120," + (1 - k) + ")"; c.lineWidth = 4; c.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(CXB + Math.cos(a) * R * (.8 + k * .5), CYB + Math.sin(a) * R * (.8 + k * .5)); c.lineTo(CXB + Math.cos(a) * R * (1.05 + k * 1.1), CYB + Math.sin(a) * R * (1.05 + k * 1.1)); c.stroke(); }
    c.globalAlpha = Math.min(1, D.stT * 4) * (1 - clamp01((D.stT - .6) / .4)); c.font = "900 30px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.lineWidth = 6; c.strokeStyle = "rgba(20,10,40,.6)"; c.lineJoin = "round"; const lt = "−" + D.fly.lost;
    c.strokeText(lt, CXB, CYB + 12); c.fillStyle = "#ff6b6b"; c.fillText(lt, CXB, CYB + 12); c.globalAlpha = 1;
  }
  const pal = sk.pal[(D.fly && D.fly.col != null ? D.fly.col : g.B.col) % sk.pal.length];
  for (const p of D.pieces) { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.min(1, p.life * 2); c.fillStyle = pal[(p.z | 0) % 2 ? 1 : 0]; c.beginPath(); c.moveTo(0, -p.z); c.lineTo(p.z * .9, p.z * .6); c.lineTo(-p.z * .9, p.z * .4); c.closePath(); c.fill(); c.restore(); }
  c.restore();
  if (D.st < 3 && !D.over) paintKind(c, g.B, D.st === 0 ? D.stT : 1);
  if (D.near > 0 && D.st === 2) { const a = D.near * (.14 + .1 * Math.sin(D.time * 22)); c.fillStyle = "rgba(255,40,40," + a + ")"; c.fillRect(0, 0, W, H); }
  if (D.flash > 0) { c.fillStyle = "rgba(255,255,255," + D.flash * .55 + ")"; c.fillRect(0, 0, W, H); }
  paintPump(c, D, tm, sk);
  if (D.CF.time && !D.over) { const f = clamp01(remain(D) / D.limit); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, H - 6, W, 6); c.fillStyle = f < .25 ? "#ff4a3d" : "#ffb23d"; c.fillRect(0, H - 6, W * f, 6); }
  if (sk.fx) sk.fx(c, W, H, tm, dk, D);
}
function draw() { if (!ctx || !cv.width) return; const D = G, c = ctx; c.setTransform(SC, 0, 0, SC, 0, 0); c.clearRect(0, 0, W, H); paint(c, D, D ? D.time : performance.now() / 1000, isDark()); }
function fitCanvas() {
  const w = $("cvw"); if (!w) return; const aw = w.clientWidth, ah = w.clientHeight; if (!aw || !ah) return;
  const s = Math.min(aw / W, ah / H), dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = Math.floor(W * s) + "px"; cv.style.height = Math.floor(H * s) + "px"; cv.width = Math.floor(W * s * dpr); cv.height = Math.floor(H * s * dpr); SC = cv.width / W; draw();
}
new ResizeObserver(fitCanvas).observe($("cvw"));
/* điều khiển: giữ chạm / giữ chuột / giữ phím cách = thổi; nhả = chốt. Mất tiêu điểm hoặc huỷ chạm cũng coi như nhả để không bị kẹt tay */
cv.addEventListener("pointerdown", e => { const D = G; if (!D || D.over || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} press(D); });
const up = e => { if (G) release(G); };
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("lostpointercapture", up); cv.addEventListener("contextmenu", e => e.preventDefault());
addEventListener("blur", up);
addEventListener("keydown", e => { if ((e.key !== " " && e.key !== "Enter") || e.repeat || !G || G.over || $("game").hidden || paused) return; e.preventDefault(); press(G); });
addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") up(); });
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🎈 ") + T("title"), 540, 100);
  const n = D.n, gap = Math.min(150, 960 / n);   /* hàng bóng: to = chốt được nhiều, ✕ = nổ */
  D.deck.forEach((B, i) => {
    const px = 540 - gap * (n - 1) / 2 + i * gap, v = D.res[i], py = 420 + (i % 2) * 70;
    if (v == null) return; if (v < 0) { x.font = "800 90px " + F; x.fillStyle = "#fff"; x.fillText("💥", px, py + 30); return; }
    paintBalloon(x, px, py, 26 + v * 70, B, 0, 0, sk, 1);
  });
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 800); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 980);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1070);
  x.fillStyle = "#fff"; x.font = "800 44px " + F; x.fillText("🎈 " + (D.n - D.bursts) + "/" + D.n + "   💥 " + D.bursts + (D.maxCombo ? "   🔥×" + D.maxCombo : ""), 540, 1160);
  x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1260); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1318); return c;
}
