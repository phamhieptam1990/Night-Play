/* Bi Trượt Mê Cung — vẽ canvas (nền, sàn, tường, sao, hố đích, viên bi + vệt lăn, gợi ý), vuốt/chạm/phím để chọn hướng, thẻ chia sẻ.
   Giao diện (skinOf) đổi: màu sàn floorA/floorB, tường wall/wallHi (glow = tường phát sáng), bi marbleA/marbleB, hố holeA, nền bg(), hiệu ứng fx(). */
const ctx = cv.getContext("2d"); let SC = 1;
const BASIC = { floorA: "#f6e3b6", floorB: "#efd6a0", wall: "#7a4a22", wallHi: "#b27a42", wallSh: "rgba(60,30,8,.35)", glow: "", marbleA: "#bff0ff", marbleB: "#1d6fc4", paint: "rgba(255,150,40,.62)", paintHi: "#ffd36a", star: "#ffd24a", cg: ["#e8a845", "#5a3410"] };
const SKN = () => Object.assign({}, BASIC, skinOf());
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#3a2a1a" : "#e9c78d"); g.addColorStop(1, dk ? "#241810" : "#c99a5c"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = dk ? "rgba(255,220,160,.06)" : "rgba(90,50,10,.07)"; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const y = 20 + i * 31; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y - 8, w * .7, y + 10, w, y - 2); c.stroke(); }
}
function geo(D) {   /* nhiều tầng: chừa nhãn tầng ở trên (PADT2) + hàng tầng thu nhỏ ở dưới (STRIP) */
  const m = D.nz > 1, top = m ? PADT2 : PADT, aw = W - 2 * PADX - (m ? 14 : 0), ah = H - top - PADB - (m ? STRIP : 0), cs = Math.min(aw / D.gw, ah / D.gh);
  return { cs, x0: (W - D.gw * cs) / 2 - (m ? 5 : 0), y0: top + (ah - D.gh * cs) / 2 };
}
const cx = (g, i, D) => g.x0 + ((i % D.M.S % D.gw) + .5) * g.cs, cy = (g, i, D) => g.y0 + ((((i % D.M.S) / D.gw) | 0) + .5) * g.cs;
function ballPos(D, g) {   /* toạ độ bi (pixel) + tầng bi đang ở */
  const a = D.anim; if (!a) return [cx(g, D.pos, D), cy(g, D.pos, D), layOf(D, D.pos)];
  const p = Math.min(1, a.t / a.dur), e = p * .5 + p * p * .5, pts = [a.from].concat(a.path), f = e * a.path.length, i = Math.min(a.path.length - 1, Math.floor(f)), q = f - i;
  return [cx(g, pts[i], D) + (cx(g, pts[i + 1], D) - cx(g, pts[i], D)) * q, cy(g, pts[i], D) + (cy(g, pts[i + 1], D) - cy(g, pts[i], D)) * q, layOf(D, pts[q < .5 ? i : i + 1])];
}
function starPath(c, x, y, r) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r * .45 : r; c[k ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); }
function paintStones(c, D, g, sk) {
  const cs = g.cs, M = D.M, m = Math.max(2, cs * .06), r = Math.max(4, cs * .2), base = D.view * M.S;
  for (let y = 0; y < D.gh; y++) for (let x = 0; x < D.gw; x++) {
    const i = base + y * D.gw + x; if (!M.blk[i] || (D.CF.fog && !D.seen.has(i))) continue; const X = g.x0 + x * cs, Y = g.y0 + y * cs;
    c.fillStyle = sk.wallSh; rr(c, X + m, Y + m + cs * .1, cs - 2 * m, cs - 2 * m, r); c.fill();
    c.save(); if (sk.glow) { c.shadowColor = sk.glow; c.shadowBlur = 10; } c.fillStyle = sk.wall; rr(c, X + m, Y + m, cs - 2 * m, cs - 2 * m - cs * .06, r); c.fill(); c.restore();
    c.fillStyle = sk.wallHi; rr(c, X + m + cs * .08, Y + m + cs * .06, cs - 2 * m - cs * .16, (cs - 2 * m) * .26, r * .6); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
  }
  const bx = g.x0, by = g.y0, bw = D.gw * cs, bh = D.gh * cs, lw = Math.max(4, cs * .14);   /* viền ngoài */
  c.lineWidth = lw; c.lineJoin = "round"; c.strokeStyle = sk.wallSh; rr(c, bx - lw / 2, by - lw / 2 + 2, bw + lw, bh + lw, lw); c.stroke();
  c.save(); if (sk.glow) { c.shadowColor = sk.glow; c.shadowBlur = 10; } c.strokeStyle = sk.wall; rr(c, bx - lw / 2, by - lw / 2, bw + lw, bh + lw, lw); c.stroke(); c.restore();
  c.lineWidth = Math.max(1.5, lw * .3); c.strokeStyle = sk.wallHi; rr(c, bx - lw * .62, by - lw * .62, bw + lw * 1.24, bh + lw * 1.24, lw); c.globalAlpha = .6; c.stroke(); c.globalAlpha = 1;
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const g = geo(D), cs = g.cs, M = D.M, bp = ballPos(D, g); if (D.anim) D.view = bp[2]; const base = D.view * M.S, sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0, R = cs * .34;
  c.save(); c.translate(sh, 0); if (D.nz > 1) drawPlates(c, D, g, sk);
  c.fillStyle = "rgba(0,0,0,.28)"; rr(c, g.x0 - 3, g.y0 + 5, D.gw * cs + 6, D.gh * cs + 4, 10); c.fill();
  for (let y = 0; y < D.gh; y++) for (let x = 0; x < D.gw; x++) {
    const i = base + y * D.gw + x; c.fillStyle = (x + y) % 2 ? sk.floorA : sk.floorB; c.fillRect(g.x0 + x * cs, g.y0 + y * cs, cs + .5, cs + .5);
    if (M.blk[i]) continue; const X = g.x0 + x * cs, Y = g.y0 + y * cs;
    if (D.cov[i]) { const pop = D.pops.find(p => p.c === i), k = pop ? 1 + pop.t * .5 : 1; c.fillStyle = sk.paint; c.fillRect(X, Y, cs + .5, cs + .5); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(X + cs * .06, Y + cs * .06, cs * .88 * k, cs * .2); }
    else if (!D.CF.fog || D.seen.has(i)) { c.fillStyle = sk.wall; c.globalAlpha = .4; c.beginPath(); c.arc(X + cs / 2, Y + cs / 2, cs * .09, 0, 6.283); c.fill(); c.globalAlpha = 1; }   /* chấm = ô chưa tô */
  }
  if (sk.fl) sk.fl(c, D, g, tm);
  if (D.CF.fog) { c.fillStyle = "rgba(8,10,28,.8)"; for (let i = 0; i < D.M.S; i++) if (!D.seen.has(base + i)) c.fillRect(g.x0 + (i % D.gw) * cs, g.y0 + ((i / D.gw) | 0) * cs, cs + .5, cs + .5); }
  if (layOf(D, M.start) === D.view) { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.arc(cx(g, M.start, D), cy(g, M.start, D), cs * .26, 0, 6.283); c.stroke(); c.setLineDash([]); }   /* ô xuất phát */
  paintStones(c, D, g, sk); if (D.nz > 1) drawPipes(c, D, g, tm, sk);
  const bx = bp[0], by = bp[1], r = R, here = layOf(D, D.pos) === D.view || !!D.anim;   /* bi chỉ hiện trên tầng nó đang ở */
  if (here) draw_ball(c, D, g, sk, bx, by, r);
  if (D.fall > 0) { const f = D.fall / .6; c.fillStyle = "rgba(255,255,255," + (.5 * f) + ")"; c.fillRect(g.x0, g.y0, D.gw * cs, D.gh * cs); starPath(c, W / 2, g.y0 + D.gh * cs / 2, cs * (1 + (1 - f) * 2)); c.fillStyle = sk.star; c.fill(); }
  if (D.hint && !D.anim && here && Math.sin(D.time * 10) > -.4) {   /* gợi ý: mũi tên chỉ hướng nên lăn */
    const d = D.hint.d, ax = bx + DX[d] * cs * .72, ay = by + DY[d] * cs * .72, an = d * Math.PI / 2; c.save(); c.translate(ax, ay); c.rotate(an); c.fillStyle = "#ffe14a"; c.strokeStyle = "#5a3a00"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(cs * .22, 0); c.lineTo(-cs * .14, -cs * .2); c.lineTo(-cs * .14, cs * .2); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  c.restore(); if (D.nz > 1) drawLayerUI(c, D, sk, bp);
  const tx = T("rule", { n: D.par }); c.font = "800 16px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + 40, rx = (W - tw) / 2;
  rr(c, rx, 8, tw, 32, 16); c.fillStyle = "rgba(20,14,40,.72)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = sk.marbleB; c.beginPath(); c.arc(rx + 17, 24, 7, 0, 6.283); c.fill(); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(tx, rx + 30, 25); c.textAlign = "center"; c.textBaseline = "alphabetic";
  if (D.flash > 0) { c.fillStyle = "rgba(255,60,60," + D.flash * .26 + ")"; c.fillRect(0, 0, W, H); }
  if (D.CF.time && !D.over) { const f = Math.max(0, remain(D) / D.limit); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, H - 6, W, 6); c.fillStyle = f < .25 ? "#ff4a3d" : "#ffb23d"; c.fillRect(0, H - 6, W * f, 6); }
  if (sk.fx) sk.fx(c, W, H, tm, dk);
}
function draw_ball(c, D, g, sk, bx, by, r) {
  if (D.anim) { c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = r * .9; c.lineCap = "round"; c.beginPath(); c.moveTo(cx(g, D.anim.from, D), cy(g, D.anim.from, D)); c.lineTo(bx, by); c.stroke(); }
  else if (D.trailT > 0 && D.trail.length) { c.strokeStyle = "rgba(255,255,255," + D.trailT * .5 + ")"; c.lineWidth = r * .9; c.lineCap = "round"; c.beginPath(); c.moveTo(cx(g, D.trail[0], D), cy(g, D.trail[0], D)); c.lineTo(bx, by); c.stroke(); }
  c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(bx + r * .12, by + r * .55, r * .95, r * .45, 0, 0, 6.283); c.fill();
  const bg = c.createRadialGradient(bx - r * .35, by - r * .4, r * .1, bx, by, r * 1.05); bg.addColorStop(0, sk.marbleA); bg.addColorStop(1, sk.marbleB);
  c.save(); if (sk.glow) { c.shadowColor = sk.marbleB; c.shadowBlur = 10; } c.fillStyle = bg; c.beginPath(); c.arc(bx, by, r, 0, 6.283); c.fill(); c.restore();
  c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(bx - r * .35, by - r * .4, r * .32, r * .2, -.6, 0, 6.283); c.fill();
}
function draw() { if (!ctx || !cv.width) return; const D = G, c = ctx; c.setTransform(SC, 0, 0, SC, 0, 0); c.clearRect(0, 0, W, H); paint(c, D, D ? D.time : 0, isDark()); }
function fitCanvas() {
  const w = $("cvw"); if (!w) return; const aw = w.clientWidth, ah = w.clientHeight; if (!aw || !ah) return;
  const s = Math.min(aw / W, ah / H), dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = Math.floor(W * s) + "px"; cv.style.height = Math.floor(H * s) + "px"; cv.width = Math.floor(W * s * dpr); cv.height = Math.floor(H * s * dpr); SC = cv.width / W; draw();
}
new ResizeObserver(fitCanvas).observe($("cvw"));
const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
const dirOf = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3);
let down = null;
cv.addEventListener("pointerdown", e => { const D = G; if (!D || D.over || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); const p = pt(e), k = thumbAt(D, p); if (k >= 0) { D.view = k; draw(); return; }   /* chạm hàng tầng thu nhỏ: xem tầng đó */
  try { cv.setPointerCapture(e.pointerId); } catch (_) {} down = { p, fired: false }; });
cv.addEventListener("pointermove", e => {   /* vuốt: đủ dài là lăn ngay, không cần nhấc tay */
  const D = G; if (!down || down.fired || !D || D.over) return; const p = pt(e), dx = p[0] - down.p[0], dy = p[1] - down.p[1];
  if (Math.hypot(dx, dy) > geo(D).cs * .45) { down.fired = true; roll(D, dirOf(dx, dy)); hud(); }
});
const upAt = e => {
  const D = G; if (!down) return; const f = down; down = null; if (f.fired || !D || D.over || e.type === "pointercancel") return;
  const p = pt(e), g = geo(D), [bx, by, bz] = ballPos(D, g), dx = p[0] - bx, dy = p[1] - by;   /* chạm: bi lăn về phía ngón tay */
  if (bz === D.view && Math.hypot(dx, dy) > g.cs * .4) { roll(D, dirOf(dx, dy)); hud(); }
};
cv.addEventListener("pointerup", upAt); cv.addEventListener("pointercancel", upAt);
addEventListener("keydown", e => {
  const D = G, k = { ArrowRight: 0, d: 0, ArrowDown: 1, s: 1, ArrowLeft: 2, a: 2, ArrowUp: 3, w: 3 }[e.key]; if (k == null || !D || D.over || $("game").hidden || paused) return; e.preventDefault(); roll(D, k); hud();
});
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🎨 ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
