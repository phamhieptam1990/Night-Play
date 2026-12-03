/* Bắn Bi Qua Khe Hẹp — vẽ canvas (nền, tường + khe, ná + bi, vạch ngắm, kệ bi đã lọt, hàng bi còn lại), nhập liệu (kéo-nhả như ná / phím), thẻ chia sẻ.
   Giao diện (skinOf) đổi: nền bg(), hiệu ứng fx(), màu tường/khe/bi (wallA/B, rim, ballA/B), kiểu tường wallStyle (plank|brick|ice|neon), dây ná band, sàn floorA/B, glow. */
const ctx = cv.getContext("2d"); let SC = 1;
const BASIC = { top: "#8fd0ff", bot: "#eaf8ff", floorA: "#6fbf5a", floorB: "#3f8a3a", wallA: "#d9a45f", wallB: "#a8703a", rim: "#ffd24a", ballA: "#bfe6ff", ballB: "#1f6fe0", band: "#7a4a22", post: "#8a5a2e",
  wallStyle: "plank", glow: "", cg: ["#4ea6ff", "#0e3a6e"] };
const SKN = () => Object.assign({}, BASIC, skinOf());
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#14305a" : "#8fd0ff"); g.addColorStop(1, dk ? "#26507f" : "#eaf8ff"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = dk ? "rgba(255,255,255,.12)" : "rgba(255,255,255,.85)"; for (let i = 0; i < 3; i++) { const x = ((tm * (6 + i * 3) + i * 140) % (w + 120)) - 60, y = 70 + i * 22; c.beginPath(); c.ellipse(x, y, 34, 12, 0, 0, TAU); c.ellipse(x + 22, y - 6, 22, 10, 0, 0, TAU); c.fill(); }
  c.fillStyle = dk ? "#1d4a35" : "#8fd46a"; c.beginPath(); c.moveTo(0, 300); c.quadraticCurveTo(120, 250, 240, 300); c.quadraticCurveTo(310, 270, 360, 290); c.lineTo(360, h); c.lineTo(0, h); c.fill();
}
function ballAt(c, sk, x, y, r, al) {
  c.save(); c.globalAlpha = al == null ? 1 : al; c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(x + r * .15, y + r * .85, r * .9, r * .3, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); g.addColorStop(0, sk.ballA); g.addColorStop(1, sk.ballB);
  if (sk.glow) { c.shadowColor = sk.ballB; c.shadowBlur = 12; } c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(x - r * .35, y - r * .4, r * .3, r * .18, -.6, 0, TAU); c.fill(); c.restore();
}
function panel(c, sk, x0, x1, tm) {   /* một tấm tường từ x0 tới x1 (toạ độ sân), cao WT */
  if (x1 - x0 < 1) return; const st = sk.wallStyle, w = x1 - x0; c.save(); c.beginPath(); c.rect(x0, WY, w, WT); c.clip();
  const g = c.createLinearGradient(0, WY, 0, WY + WT);
  if (st === "neon") { g.addColorStop(0, "#161a4a"); g.addColorStop(1, "#0a0c2a"); } else if (st === "ice") { g.addColorStop(0, "#e8f8ff"); g.addColorStop(1, "#8ecbee"); } else { g.addColorStop(0, sk.wallA); g.addColorStop(1, sk.wallB); }
  c.fillStyle = g; c.fillRect(x0, WY, w, WT); c.lineWidth = 1.6;
  if (st === "plank") { c.strokeStyle = "rgba(60,30,10,.4)"; for (let x = -40; x < W + 40; x += 38) { c.beginPath(); c.moveTo(x, WY); c.lineTo(x, WY + WT); c.stroke(); } c.beginPath(); c.moveTo(x0, WY + WT / 2); c.lineTo(x1, WY + WT / 2); c.globalAlpha = .35; c.stroke(); }
  else if (st === "brick") { c.strokeStyle = "rgba(40,30,30,.5)"; c.beginPath(); c.moveTo(x0, WY + WT / 2); c.lineTo(x1, WY + WT / 2); for (let x = -20; x < W + 40; x += 30) { c.moveTo(x, WY); c.lineTo(x, WY + WT / 2); c.moveTo(x + 15, WY + WT / 2); c.lineTo(x + 15, WY + WT); } c.stroke(); }
  else if (st === "ice") { c.strokeStyle = "rgba(255,255,255,.85)"; c.beginPath(); for (let x = -20; x < W + 40; x += 44) { c.moveTo(x, WY + WT); c.lineTo(x + 16, WY); } c.stroke(); c.fillStyle = "rgba(255,255,255,.9)"; const k = Math.floor(tm * 2) % 5; c.fillRect(x0 + 18 + k * 40 % Math.max(20, w - 30), WY + 4, 3, 3); }
  else { c.strokeStyle = "rgba(90,216,255,.55)"; c.beginPath(); for (let x = -40; x < W + 40; x += 24) { c.moveTo(x + (tm * 30) % 24, WY + WT); c.lineTo(x + 12 + (tm * 30) % 24, WY); } c.stroke(); }
  c.restore(); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x0, WY, w, 2);
  if (st === "neon") { c.save(); c.shadowColor = "#59d8ff"; c.shadowBlur = 10; c.strokeStyle = "#59d8ff"; c.lineWidth = 2; c.strokeRect(x0 + 1, WY + 1, w - 2, WT - 2); c.restore(); }
  else { c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 2; c.strokeRect(x0 + 1, WY + 1, w - 2, WT - 2); }
}
function wallAll(c, sk, D, tm) {
  const gw = D.gv, gx = gapC(D, D.fr), l = gx - gw / 2, r = gx + gw / 2;
  c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(0, WY + WT, l, 7); c.fillRect(r, WY + WT, W - r, 7);
  panel(c, sk, 0, l, tm); panel(c, sk, r, W, tm);
  c.save(); if (sk.glow) { c.shadowColor = sk.rim; c.shadowBlur = 10; } c.fillStyle = sk.rim;   /* hai mép khe */
  for (const x of [l, r]) { rr(c, x - 3, WY - 4, 6, WT + 8, 3); c.fill(); } c.restore();
  c.font = "900 12px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(0,0,0,.55)"; c.fillStyle = "#fff"; const tx = "↔ " + Math.round(gw);
  c.strokeText(tx, gx, WY - 10); c.fillText(tx, gx, WY - 10);
}
function shelf(c, sk, D) {   /* kệ phía trên tường: các viên đã lọt xếp thành hàng */
  const n = D.N, y = 108, x0 = (W - (n - 1) * 31) / 2;
  c.fillStyle = "rgba(0,0,0,.22)"; rr(c, x0 - 22, y + 10, (n - 1) * 31 + 44, 10, 5); c.fill(); c.fillStyle = sk.post; rr(c, x0 - 22, y + 8, (n - 1) * 31 + 44, 8, 4); c.fill();
  const sinking = D.ball.st === "sink" ? D.hits - 1 : -1;
  for (let i = 0; i < n; i++) { const x = x0 + i * 31; if (i < D.hits && i !== sinking) ballAt(c, sk, x, y, 9, 1); else { c.strokeStyle = "rgba(255,255,255,.4)"; c.setLineDash([3, 4]); c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.stroke(); c.setLineDash([]); } }
  return { x0, y };
}
function sling(c, sk, D, bx, by, pulling) {
  c.save(); c.lineCap = "round"; c.strokeStyle = sk.post; c.lineWidth = 8; c.beginPath(); c.moveTo(SX, SY + 36); c.lineTo(SX, SY + 6); c.moveTo(SX, SY + 6); c.lineTo(SX - 34, SY - 14); c.moveTo(SX, SY + 6); c.lineTo(SX + 34, SY - 14); c.stroke();
  c.strokeStyle = sk.band; c.lineWidth = pulling ? 4 : 5; c.beginPath(); c.moveTo(SX - 34, SY - 14); c.lineTo(bx, by); c.lineTo(SX + 34, SY - 14); c.stroke(); c.restore();
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0, b = D.ball, a = D.aim, pulling = a.on && b.st === "ready" && !D.over; c.save(); c.translate(sh, 0);
  const fg = c.createLinearGradient(0, SY - 30, 0, H); fg.addColorStop(0, sk.floorA); fg.addColorStop(1, sk.floorB); c.fillStyle = fg; c.fillRect(0, SY - 22, W, H - SY + 22); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(0, SY - 22, W, 3);
  const sf = shelf(c, sk, D); wallAll(c, sk, D, tm);
  const px = SX - Math.sin(a.a) * a.p * 60, py = SY + Math.cos(a.a) * a.p * 60 - (pulling ? 0 : 0);
  if (pulling && D.L.ga > 0) { const pts = trace(a.a, D.L.ga); c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 2; i < pts.length; i += 3) { c.beginPath(); c.arc(pts[i][0], pts[i][1], 2.2, 0, TAU); c.fill(); } }
  if (b.st === "ready" && !D.over) { sling(c, sk, D, pulling ? px : SX, pulling ? py : SY + 2, pulling); ballAt(c, sk, pulling ? px : SX, (pulling ? py : SY) + (pulling ? 0 : Math.sin(tm * 3) * 1.2), R, 1); }
  else sling(c, sk, D, SX, SY + 2, false);
  if (b.st === "fly") ballAt(c, sk, b.x, b.y, R, 1);
  else if (b.st === "sink") { const p = 1 - b.t / .55, e = p * p * (3 - 2 * p), i = D.hits - 1, tx = sf.x0 + i * 31, x0 = b.x, y0 = WY - R; ballAt(c, sk, x0 + (tx - x0) * e, y0 + (sf.y - y0) * e, R - e, 1); }
  else if (b.st === "miss") { const p = 1 - b.t / .6, e = p * p; ballAt(c, sk, b.x, b.y + (SY - b.y) * e, R, 1 - p * .9); if (p < .3) { c.fillStyle = "rgba(255,255,255," + (1 - p * 3) + ")"; c.beginPath(); c.arc(b.x, b.y - R, 10 + p * 40, 0, TAU); c.fill(); } }
  for (const f of D.fx) { c.globalAlpha = Math.min(1, f.t * 2); c.fillStyle = f.c; c.font = "900 20px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 3; const yy = f.y - (.9 - f.t) * 30; c.strokeText(f.txt, f.x, yy); c.fillText(f.txt, f.x, yy); c.globalAlpha = 1; }
  c.restore();
  const left = D.N - D.used - (b.st === "ready" && !D.over ? 1 : 0);   /* hàng bi còn lại ở góc dưới */
  for (let i = 0; i < left; i++) ballAt(c, sk, 26 + i * 17, H - 22, 6, 1);
  for (let i = 0; i < Math.max(0, D.lives); i++) { c.fillStyle = "#ff5a6e"; c.font = "16px sans-serif"; c.textAlign = "right"; c.fillText("♥", W - 12 - i * 18, H - 17); }
  const tx = T("rule"); c.font = "800 16px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + 40, rx = (W - tw) / 2;
  rr(c, rx, 8, tw, 32, 16); c.fillStyle = "rgba(20,14,40,.72)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = sk.ballB; c.beginPath(); c.arc(rx + 17, 24, 7, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(tx, rx + 30, 25); c.textAlign = "center"; c.textBaseline = "alphabetic";
  if (D.flash > 0) { c.fillStyle = "rgba(255,60,60," + D.flash * .26 + ")"; c.fillRect(0, 0, W, H); }
  if (D.CF.time && !D.over) { const f = Math.max(0, remain(D) / D.limit); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, H - 6, W, 6); c.fillStyle = f < .25 ? "#ff4a3d" : "#ffb23d"; c.fillRect(0, H - 6, W * f, 6); }
  if (sk.fx) sk.fx(c, W, H, tm, dk);
}
function draw() { if (!ctx || !cv.width) return; const D = G, c = ctx; c.setTransform(SC, 0, 0, SC, 0, 0); c.clearRect(0, 0, W, H); paint(c, D, D ? D.time : 0, isDark()); }
function fitCanvas() {
  const w = $("cvw"); if (!w) return; const aw = w.clientWidth, ah = w.clientHeight; if (!aw || !ah) return;
  const s = Math.min(aw / W, ah / H), dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = Math.floor(W * s) + "px"; cv.style.height = Math.floor(H * s) + "px"; cv.width = Math.floor(W * s * dpr); cv.height = Math.floor(H * s * dpr); SC = cv.width / W; draw();
}
new ResizeObserver(fitCanvas).observe($("cvw"));
const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
let down = null;
function pull(D, e) {   /* kéo ngược như ná: hướng bắn = ngược chiều kéo, lực theo độ dài kéo */
  const [x, y] = pt(e), dx = down.x - x, dy = Math.max(2, y - down.y), len = Math.hypot(dx, y - down.y);
  if (len < 12) { D.aim.on = 0; return; } D.aim.on = 1; D.aim.a = qa(Math.atan2(dx, dy)); D.aim.p = qp(len / 110);
}
cv.addEventListener("pointerdown", e => { const D = G; if (!D || D.over || paused || D.ball.st !== "ready") return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} const [x, y] = pt(e); down = { x, y }; });
cv.addEventListener("pointermove", e => { const D = G; if (!down || !D || D.over || D.ball.st !== "ready") return; pull(D, e); });
const upAt = e => { const D = G; if (!down) return; down = null; if (!D || D.over || paused || e.type === "pointercancel") { if (D) D.aim.on = 0; return; } if (D.aim.on && fire(D)) hud(); D.aim.on = 0; };
cv.addEventListener("pointerup", upAt); cv.addEventListener("pointercancel", upAt);
addEventListener("keydown", e => {
  const D = G; if (!D || D.over || $("game").hidden || paused) return;
  if (e.key === "ArrowLeft" || e.key === "a") { D.keys |= 1; e.preventDefault(); } else if (e.key === "ArrowRight" || e.key === "d") { D.keys |= 2; e.preventDefault(); }
  else if (e.key === "ArrowDown" || e.key === "s") { D.keys |= 4; e.preventDefault(); } else if (e.key === "ArrowUp" || e.key === "w") { D.keys |= 8; e.preventDefault(); }
  else if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (fire(D)) hud(); }
});
addEventListener("keyup", e => { const D = G; if (!D) return; const m = { ArrowLeft: 1, a: 1, ArrowRight: 2, d: 2, ArrowDown: 4, s: 4, ArrowUp: 8, w: 8 }[e.key]; if (m) D.keys &= ~m; });
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🔵 ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
