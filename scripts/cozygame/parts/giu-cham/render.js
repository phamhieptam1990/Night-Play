/* Giữ Chấm Trong Đường Hẹp — vẽ canvas (nền, đường + thành, điểm kiểm tra, đích, sao, chướng ngại, chấm, dây nối ngón tay, gợi ý, đường tối), kéo tương đối, thẻ chia sẻ.
   Giao diện (skinOf): style "path" (đường đất, mặc định) | "tube" (ống thuỷ tinh) | "rail" (ray neon) | "wire" (dây điện); màu floor/wall/wallHi/glow/dotA/dotB/star/obs/goal, bg(), fx(). */
const ctx = cv.getContext("2d"); let SC = 1, FP = null;
const BASIC = { style: "path", floor: "#f6e3b6", wall: "#3f8f4a", wallHi: "#7fd06a", glow: "", dotA: "#fff6b0", dotB: "#f08a1c", goal: "#ffffff", star: "#ffd24a", obs: "#d23b3b", cg: ["#9be07a", "#1f5a2a"] };
const SKN = () => Object.assign({}, BASIC, skinOf());
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#1d3a22" : "#b9ec9a"); g.addColorStop(1, dk ? "#102616" : "#86cf6c"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = dk ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.22)"; for (let i = 0; i < 34; i++) { const x = (i * 97) % w, y = (i * 53) % h; c.beginPath(); c.arc(x, y, 2 + i % 3, 0, 6.283); c.fill(); }
}
function starPath(c, x, y, r) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r * .45 : r; c[k ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); }
function edges(D, t) {   /* biên trái/phải theo thời gian: bề rộng khép mở + rung */
  const A = D.lane, N = A.N, E = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const h = hwAt(D, i, t), o = offAt(D, i, t); E[i * 4] = A.px[i] + A.nx[i] * (o + h); E[i * 4 + 1] = A.py[i] + A.ny[i] * (o + h); E[i * 4 + 2] = A.px[i] + A.nx[i] * (o - h); E[i * 4 + 3] = A.py[i] + A.ny[i] * (o - h); }
  return E;
}
function sidePath(c, E, N, s, from, to) { c.beginPath(); for (let i = from; i <= to; i++) c[i === from ? "moveTo" : "lineTo"](E[i * 4 + s * 2], E[i * 4 + 1 + s * 2]); }
function paintLane(c, D, sk, tm, E) {
  const A = D.lane, N = A.N, lw = Math.max(4, DR * .7), st = sk.style, a0 = Math.atan2(A.ny[0], A.nx[0]), h0 = hwAt(D, 0, tm), cx0 = A.px[0] + A.nx[0] * offAt(D, 0, tm), cy0 = A.py[0] + A.ny[0] * offAt(D, 0, tm);
  c.beginPath(); c.moveTo(E[0], E[1]); for (let i = 1; i < N; i++) c.lineTo(E[i * 4], E[i * 4 + 1]); for (let i = N - 1; i >= 0; i--) c.lineTo(E[i * 4 + 2], E[i * 4 + 3]); c.arc(cx0, cy0, h0, a0 + Math.PI, a0 + Math.PI * 2, true); c.closePath();
  c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = sk.floor; c.fill(); c.restore();
  if (st === "rail") { c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < N; i += 3) { c.moveTo(E[i * 4], E[i * 4 + 1]); c.lineTo(E[i * 4 + 2], E[i * 4 + 3]); } c.stroke(); }
  else if (st === "tube") { c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; sidePath(c, E, N, 0, 0, N - 1); c.stroke(); }
  else if (st === "wire") { c.strokeStyle = "rgba(255,200,90,.18)"; c.lineWidth = 2; c.setLineDash([3, 6]); c.beginPath(); for (let i = 0; i < N; i++) c[i ? "lineTo" : "moveTo"](A.px[i] + A.nx[i] * offAt(D, i, tm), A.py[i] + A.ny[i] * offAt(D, i, tm)); c.stroke(); c.setLineDash([]); }
  else { c.strokeStyle = "rgba(160,110,50,.3)"; c.lineWidth = 2; c.setLineDash([2, 9]); c.beginPath(); for (let i = 0; i < N; i++) c[i ? "lineTo" : "moveTo"](A.px[i] + A.nx[i] * offAt(D, i, tm), A.py[i] + A.ny[i] * offAt(D, i, tm)); c.stroke(); c.setLineDash([]); }
  for (const k of A.cps) { c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(E[k * 4], E[k * 4 + 1]); c.lineTo(E[k * 4 + 2], E[k * 4 + 3]); c.stroke(); c.setLineDash([]); }
  const wall = (w, col, fx) => { c.save(); if (fx && sk.glow) { c.shadowColor = sk.glow; c.shadowBlur = 11; } c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; sidePath(c, E, N, 0, 0, N - 1); c.stroke(); sidePath(c, E, N, 1, 0, N - 1); c.stroke(); c.beginPath(); c.arc(cx0, cy0, h0, a0 + Math.PI, a0 + Math.PI * 2, true); c.stroke(); c.restore(); };
  wall(lw + 1.5, "rgba(0,0,0,.32)", false); wall(lw, sk.wall, true); wall(Math.max(1.4, lw * .3), sk.wallHi, false);
  const e = N - 1, a = Math.max(0, N - 5);   /* vạch đích: dải ca-rô */
  for (let j = 0; j < 6; j++) { const u0 = j / 6, u1 = (j + 1) / 6; c.strokeStyle = j % 2 ? "#111" : sk.goal; c.lineWidth = 7; c.beginPath(); c.moveTo(E[e * 4] + (E[e * 4 + 2] - E[e * 4]) * u0, E[e * 4 + 1] + (E[e * 4 + 3] - E[e * 4 + 1]) * u0); c.lineTo(E[e * 4] + (E[e * 4 + 2] - E[e * 4]) * u1, E[e * 4 + 1] + (E[e * 4 + 3] - E[e * 4 + 1]) * u1); c.stroke(); }
  c.fillStyle = sk.goal; c.globalAlpha = .12 + .08 * Math.sin(tm * 4); c.beginPath(); c.arc(A.px[e], A.py[e], 22, 0, 6.283); c.fill(); c.globalAlpha = 1; void a;
}
function paintDark(c, D, tm) {   /* Đường tối: chỉ thấy quanh chấm; dấu chân sáng mờ + đích nhấp nháy */
  const R0 = DR * 4.2, g = c.createRadialGradient(D.dx, D.dy, R0 * .7, D.dx, D.dy, R0 * 2.2); g.addColorStop(0, "rgba(3,5,16,0)"); g.addColorStop(1, "rgba(3,5,16,.985)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const A = D.lane, e = A.N - 1; c.fillStyle = "rgba(255,255,255," + (.5 + .4 * Math.sin(tm * 5)) + ")"; c.beginPath(); c.arc(A.px[e], A.py[e], 5, 0, 6.283); c.fill();
  c.fillStyle = "rgba(255,255,255,.28)"; for (let i = 0; i <= D.pi; i += 6) { c.beginPath(); c.arc(A.px[i], A.py[i], 1.8, 0, 6.283); c.fill(); }
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const A = D.lane, t = D.clock, sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0, E = edges(D, t);
  c.save(); c.translate(sh, 0); paintLane(c, D, sk, t, E);
  A.gems.forEach((g, k) => { if (D.got.has(k)) return; const [X, Y] = gemPos(D, g, t); starPath(c, X, Y + Math.sin(t * 3 + k) * 1.5, 8); c.fillStyle = sk.star; c.fill(); c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 1.5; c.stroke(); });
  for (const o of A.obs) { const [X, Y] = obsPos(D, o, t); c.fillStyle = sk.obs; c.beginPath(); c.arc(X, Y, OBR, 0, 6.283); c.fill(); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2; c.stroke(); c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(X - 3, Y - 1, 6, 2); }
  if (D.hint && Math.sin(D.time * 12) > -.5) { c.strokeStyle = "#ffe14a"; c.lineWidth = 3; c.setLineDash([5, 6]); c.lineCap = "round"; c.beginPath(); for (let i = D.ci; i < Math.min(A.N, D.ci + 34); i++) c[i === D.ci ? "moveTo" : "lineTo"](A.px[i] + A.nx[i] * offAt(D, i, t), A.py[i] + A.ny[i] * offAt(D, i, t)); c.stroke(); c.setLineDash([]); }
  if (D.CF.dark && !D.over) paintDark(c, D, t);
  if (FP && D.hold && !D.over) { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.6; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(D.dx, D.dy); c.lineTo(FP[0], FP[1]); c.stroke(); c.setLineDash([]); c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(FP[0], FP[1], 15, 0, 6.283); c.fill(); c.stroke(); }
  for (let i = 0; i < D.trail.length; i++) { c.fillStyle = "rgba(255,255,255," + (i / D.trail.length * .35) + ")"; c.beginPath(); c.arc(D.trail[i][0], D.trail[i][1], DR * (.35 + .5 * i / D.trail.length), 0, 6.283); c.fill(); }
  const blink = D.inv > 0 && Math.floor(D.inv * 12) % 2, r = DR * (D.stun > 0 ? .6 + .4 * D.stun / .8 : 1);
  if (!blink) {
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(D.dx + 1, D.dy + r * .6, r * .9, r * .4, 0, 0, 6.283); c.fill();
    const g = c.createRadialGradient(D.dx - r * .3, D.dy - r * .35, r * .1, D.dx, D.dy, r * 1.05); g.addColorStop(0, D.stun > 0 ? "#ffd0d0" : sk.dotA); g.addColorStop(1, D.stun > 0 ? "#e02a2a" : sk.dotB);
    c.save(); if (sk.glow || D.CF.dark) { c.shadowColor = sk.dotB; c.shadowBlur = 14; } c.fillStyle = g; c.beginPath(); c.arc(D.dx, D.dy, r, 0, 6.283); c.fill(); c.restore();
    c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(D.dx - r * .3, D.dy - r * .38, r * .3, r * .18, -.6, 0, 6.283); c.fill();
  }
  for (const p of D.pops) { c.fillStyle = "rgba(255,230,120," + p.t * 1.6 + ")"; c.beginPath(); c.arc(p.x, p.y, 8 + (.5 - p.t) * 40, 0, 6.283); c.fill(); }
  c.restore();
  const tx = D.started ? T("rule") : T("start"); c.font = "800 16px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + 40, rx = (W - tw) / 2;
  rr(c, rx, 8, tw, 32, 16); c.fillStyle = "rgba(20,14,40,.72)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = sk.dotB; c.beginPath(); c.arc(rx + 17, 24, 7, 0, 6.283); c.fill(); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(tx, rx + 30, 25); c.textAlign = "center"; c.textBaseline = "alphabetic";
  if (D.flash > 0) { c.fillStyle = "rgba(255,60,60," + D.flash * .26 + ")"; c.fillRect(0, 0, W, H); }
  if (D.CF.time && !D.over) { const f = Math.max(0, remain(D) / D.limit); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, H - 6, W, 6); c.fillStyle = f < .25 ? "#ff4a3d" : "#ffb23d"; c.fillRect(0, H - 6, W * f, 6); }
  if (sk.fx) sk.fx(c, W, H, tm, dk, D);
}
function draw() { if (!ctx || !cv.width) return; const D = G, c = ctx; c.setTransform(SC, 0, 0, SC, 0, 0); c.clearRect(0, 0, W, H); paint(c, D, D ? D.clock : 0, isDark()); }
function fitCanvas() {
  const w = $("cvw"); if (!w) return; const aw = w.clientWidth, ah = w.clientHeight; if (!aw || !ah) return;
  const s = Math.min(aw / W, ah / H), dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = Math.floor(W * s) + "px"; cv.style.height = Math.floor(H * s) + "px"; cv.width = Math.floor(W * s * dpr); cv.height = Math.floor(H * s * dpr); SC = cv.width / W; draw();
}
new ResizeObserver(fitCanvas).observe($("cvw"));
const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
cv.addEventListener("pointerdown", e => { const D = G; if (!D || D.over || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} FP = pt(e); grab(D, FP[0], FP[1]); hud(); });
cv.addEventListener("pointermove", e => { const D = G; if (!D || !D.hold) return; FP = pt(e); setTarget(D, FP[0], FP[1]); });
const upAt = () => { FP = null; if (G) release(G); };
cv.addEventListener("pointerup", upAt); cv.addEventListener("pointercancel", upAt);
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🟡 ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
