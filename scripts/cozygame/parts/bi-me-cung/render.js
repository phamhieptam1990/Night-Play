/* Bi Trượt Mê Cung — vẽ canvas (nền, sàn, tường, sao, hố đích, viên bi + vệt lăn, gợi ý), vuốt/chạm/phím để chọn hướng, thẻ chia sẻ.
   Giao diện (skinOf) đổi: màu sàn floorA/floorB, tường wall/wallHi (glow = tường phát sáng), bi marbleA/marbleB, hố holeA, nền bg(), hiệu ứng fx(). */
const ctx = cv.getContext("2d"); let SC = 1;
const BASIC = { floorA: "#f6e3b6", floorB: "#efd6a0", wall: "#7a4a22", wallHi: "#b27a42", wallSh: "rgba(60,30,8,.35)", glow: "", marbleA: "#bff0ff", marbleB: "#1d6fc4", holeA: "#2a1608", holeB: "#7a4a22", star: "#ffd24a", cg: ["#e8a845", "#5a3410"] };
const SKN = () => Object.assign({}, BASIC, skinOf());
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#3a2a1a" : "#e9c78d"); g.addColorStop(1, dk ? "#241810" : "#c99a5c"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = dk ? "rgba(255,220,160,.06)" : "rgba(90,50,10,.07)"; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const y = 20 + i * 31; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y - 8, w * .7, y + 10, w, y - 2); c.stroke(); }
}
function geo(D) {
  const aw = W - 2 * PADX, ah = H - PADT - PADB, cs = Math.min(aw / D.gw, ah / D.gh);
  return { cs, x0: (W - D.gw * cs) / 2, y0: PADT + (ah - D.gh * cs) / 2 };
}
const cx = (g, i, D) => g.x0 + (((i % D.N) % D.gw) + .5) * g.cs, cy = (g, i, D) => g.y0 + ((((i % D.N) / D.gw) | 0) + .5) * g.cs;
function ballPos(D, g) {   /* toạ độ bi (pixel) + tỉ lệ rơi hố */
  const a = D.anim; if (!a) return [cx(g, D.pos, D), cy(g, D.pos, D)];
  const p = Math.min(1, a.t / a.dur), e = p * .5 + p * p * .5, pts = [a.from].concat(a.path), f = e * a.path.length, i = Math.min(a.path.length - 1, Math.floor(f)), q = f - i;
  return [cx(g, pts[i], D) + (cx(g, pts[i + 1], D) - cx(g, pts[i], D)) * q, cy(g, pts[i], D) + (cy(g, pts[i + 1], D) - cy(g, pts[i], D)) * q];
}
function starPath(c, x, y, r) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r * .45 : r; c[k ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); }
const wallVis = (D, i, j) => !D.CF.fog || D.seen.has(i) || (j != null && D.seen.has(j));
function wallSegs(D, g, f) {   /* các đoạn tường của tầng f */
  const cs = g.cs, M = D.M, b = f * D.N, segs = [];
  for (let y = 0; y < D.gh; y++) for (let x = 0; x < D.gw; x++) {
    const i = b + y * D.gw + x, X = g.x0 + x * cs, Y = g.y0 + y * cs;
    if (M.wr[i] && x + 1 < D.gw && wallVis(D, i, i + 1)) segs.push([X + cs, Y, X + cs, Y + cs]);
    if (M.wd[i] && y + 1 < D.gh && wallVis(D, i, i + D.gw)) segs.push([X, Y + cs, X + cs, Y + cs]);
  }
  return segs;
}
function paintWalls(c, D, g, sk, f) {
  const cs = g.cs, lw = Math.max(4, cs * .17), segs = wallSegs(D, g, f);
  const line = (L, w, col, dx, dy) => { c.beginPath(); for (const s of L) { c.moveTo(s[0] + dx, s[1] + dy); c.lineTo(s[2] + dx, s[3] + dy); } c.lineWidth = w; c.strokeStyle = col; c.lineCap = "round"; c.stroke(); };
  const bx = g.x0, by = g.y0, bw = D.gw * cs, bh = D.gh * cs, brd = [[bx, by, bx + bw, by], [bx + bw, by, bx + bw, by + bh], [bx + bw, by + bh, bx, by + bh], [bx, by + bh, bx, by]];
  line(segs.concat(brd), lw + 1, sk.wallSh, 0, lw * .35);
  if (sk.glow) { c.save(); c.shadowColor = sk.glow; c.shadowBlur = 12; line(segs.concat(brd), lw, sk.wall, 0, 0); c.restore(); } else line(segs.concat(brd), lw, sk.wall, 0, 0);
  line(segs.concat(brd), Math.max(1.5, lw * .32), sk.wallHi, -lw * .12, -lw * .14);
}
function paint(c, D, tm, dk, withBg) {
  paintBoard(c, D, tm, dk, withBg); if (D) paintTop(c, D, tm, dk);
}
function paintBoard(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const g = geo(D), cs = g.cs, M = D.M, bf = floorOf(D, D.pos), fv = D.view != null ? D.view : bf, B0 = fv * D.N, sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0, R = cs * .34;
  c.save(); c.translate(sh, 0);
  c.fillStyle = "rgba(0,0,0,.28)"; rr(c, g.x0 - 3, g.y0 + 5, D.gw * cs + 6, D.gh * cs + 4, 10); c.fill();
  for (let y = 0; y < D.gh; y++) for (let x = 0; x < D.gw; x++) { c.fillStyle = (x + y) % 2 ? sk.floorA : sk.floorB; c.fillRect(g.x0 + x * cs, g.y0 + y * cs, cs + .5, cs + .5); }
  if (sk.fl) sk.fl(c, D, g, tm);
  if (D.F > 1 && !D.CF.fog) for (const nf of [fv - 1, fv + 1]) if (nf >= 0 && nf < D.F) { const sg = wallSegs(D, g, nf); c.save(); c.globalAlpha = .17; c.strokeStyle = sk.wall; c.lineWidth = Math.max(2, cs * .12); c.lineCap = "round"; c.setLineDash([cs * .18, cs * .12]); c.beginPath(); for (const q of sg) { c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); } c.stroke(); c.restore(); }   /* tầng kề hiện mờ phía sau */
  if (D.CF.fog) { c.fillStyle = "rgba(8,10,28,.8)"; for (let i = 0; i < D.N; i++) if (!D.seen.has(B0 + i) && B0 + i !== M.goal) c.fillRect(g.x0 + (i % D.gw) * cs, g.y0 + ((i / D.gw) | 0) * cs, cs + .5, cs + .5); }
  if (floorOf(D, M.start) === fv) { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.arc(cx(g, M.start, D), cy(g, M.start, D), cs * .26, 0, 6.283); c.stroke(); c.setLineDash([]); }   /* ô xuất phát */
  paintSpecials(c, D, g, fv, tm);
  const gx = cx(g, M.goal, D), gy = cy(g, M.goal, D), hg = c.createRadialGradient(gx, gy, 1, gx, gy, cs * .4); hg.addColorStop(0, "#000"); hg.addColorStop(.7, sk.holeA); hg.addColorStop(1, sk.holeB);   /* hố đích */
  if (floorOf(D, M.goal) === fv) { c.fillStyle = hg; c.beginPath(); c.arc(gx, gy, cs * .4, 0, 6.283); c.fill(); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 2.5; c.beginPath(); c.arc(gx, gy, cs * (.4 + .03 * Math.sin(tm * 4)), 0, 6.283); c.stroke(); }
  for (const s of M.stars) if (floorOf(D, s) === fv && !D.got.has(s) && (!D.CF.fog || D.seen.has(s))) { const X = cx(g, s, D), Y = cy(g, s, D) + Math.sin(tm * 3 + s) * 1.5; starPath(c, X, Y, cs * .27); c.fillStyle = sk.star; c.fill(); c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 1.6; c.stroke(); }
  paintWalls(c, D, g, sk, fv);
  const [bx0, by0] = ballPos(D, g), wp = D.warp ? Math.abs(D.warp.t - .25) / .25 : 1, fl = D.fall > 0 ? D.fall / .5 : 1, bx = D.fall > 0 ? gx + (bx0 - gx) * fl : bx0, by = D.fall > 0 ? gy + (by0 - gy) * fl : by0, r = R * (D.fall > 0 ? .2 + .8 * fl : 1) * Math.max(.05, wp);
  if (bf !== fv) { c.restore(); return; }
  if (D.anim) { c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = r * .9; c.lineCap = "round"; c.beginPath(); c.moveTo(cx(g, D.anim.from, D), cy(g, D.anim.from, D)); c.lineTo(bx, by); c.stroke(); }
  else if (D.trailT > 0 && D.trail.length && floorOf(D, D.trail[0]) === bf) { c.strokeStyle = "rgba(255,255,255," + D.trailT * .5 + ")"; c.lineWidth = r * .9; c.lineCap = "round"; c.beginPath(); c.moveTo(cx(g, D.trail[0], D), cy(g, D.trail[0], D)); c.lineTo(bx, by); c.stroke(); }
  c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(bx + r * .12, by + r * .55, r * .95, r * .45, 0, 0, 6.283); c.fill();
  const bg = c.createRadialGradient(bx - r * .35, by - r * .4, r * .1, bx, by, r * 1.05); bg.addColorStop(0, sk.marbleA); bg.addColorStop(1, sk.marbleB);
  c.save(); if (sk.glow) { c.shadowColor = sk.marbleB; c.shadowBlur = 10; } c.fillStyle = bg; c.beginPath(); c.arc(bx, by, r, 0, 6.283); c.fill(); c.restore();
  c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(bx - r * .35, by - r * .4, r * .32, r * .2, -.6, 0, 6.283); c.fill();
  if (D.hint && !D.anim && Math.sin(D.time * 10) > -.4) {   /* gợi ý: mũi tên chỉ hướng nên lăn */
    const d = D.hint.d, ax = bx + DX[d] * cs * .72, ay = by + DY[d] * cs * .72, an = d * Math.PI / 2; c.save(); c.translate(ax, ay); c.rotate(an); c.fillStyle = "#ffe14a"; c.strokeStyle = "#5a3a00"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(cs * .22, 0); c.lineTo(-cs * .14, -cs * .2); c.lineTo(-cs * .14, cs * .2); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  c.restore();
}
function paintTop(c, D, tm, dk) {
  const sk = SKN(), tx = T("rule", { n: D.par }); c.font = "800 16px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + 40, rx = (W - tw) / 2;
  rr(c, rx, 8, tw, 32, 16); c.fillStyle = "rgba(20,14,40,.72)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = sk.marbleB; c.beginPath(); c.arc(rx + 17, 24, 7, 0, 6.283); c.fill(); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(tx, rx + 30, 25); c.textAlign = "center"; c.textBaseline = "alphabetic";
  if (D.F > 1) paintTabs(c, D, sk);
  if (D.flash > 0) { c.fillStyle = "rgba(255,60,60," + D.flash * .26 + ")"; c.fillRect(0, 0, W, H); }
  if (D.CF.time && !D.over) { const f = Math.max(0, remain(D) / D.limit); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, H - 6, W, 6); c.fillStyle = f < .25 ? "#ff4a3d" : "#ffb23d"; c.fillRect(0, H - 6, W * f, 6); }
  if (sk.fx) sk.fx(c, W, H, tm, dk);
}
/* ô thang (cặp ▲/▼ ghi số tầng đích) và ô bẫy (hố đỏ: rơi về điểm xuất phát) của tầng đang xem */
function paintSpecials(c, D, g, fv, tm) {
  const M = D.M, cs = g.cs, b = fv * D.N; c.textAlign = "center"; c.textBaseline = "middle";
  for (let l = 0; l < D.N; l++) {
    const i = b + l; if (D.CF.fog && !D.seen.has(i)) continue; const X = cx(g, i, D), Y = cy(g, i, D);
    if (M.link[i] >= 0) {
      const up = floorOf(D, M.link[i]) > fv, k = cs * (.36 + .02 * Math.sin(tm * 5)); rr(c, X - k, Y - k, k * 2, k * 2, cs * .12); c.fillStyle = up ? "#ffb23d" : "#3fd0c0"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
      c.fillStyle = "#2a1608"; c.font = "800 " + Math.round(cs * .36) + "px Inter,system-ui,sans-serif"; c.fillText((up ? "▲" : "▼") + (floorOf(D, M.link[i]) + 1), X, Y + 1);
    } else if (M.trap[i]) {
      c.fillStyle = "#3a0a12"; c.beginPath(); c.arc(X, Y, cs * .3, 0, 6.283); c.fill(); c.strokeStyle = "#ff5a5a"; c.lineWidth = 2; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#ff7a7a"; c.font = "800 " + Math.round(cs * .34) + "px Inter,system-ui,sans-serif"; c.fillText("✕", X, Y + 1);
    }
  }
  c.textAlign = "center"; c.textBaseline = "alphabetic";
}
const tabR = (i, F) => { const w = 36, gp = 5, tot = F * w + (F - 1) * gp; return [W - 12 - tot + i * (w + gp), 46, w, 26]; };
function paintTabs(c, D, sk) {   /* hàng nhãn tầng: tầng đang xem tô đậm, chấm bi = tầng bi đang ở, chấm đen = tầng có hố đích; chạm để xem tầng khác */
  const bf = floorOf(D, D.pos), fv = D.view != null ? D.view : bf;
  c.font = "800 15px Inter,system-ui,sans-serif"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = isDark() ? "#fff" : "#2a1608"; c.fillText(T("fl") + " " + (fv + 1) + "/" + D.F, 14, 59);
  for (let i = 0; i < D.F; i++) {
    const [x, y, w, h] = tabR(i, D.F); rr(c, x, y, w, h, 9); c.fillStyle = i === fv ? "#ffb23d" : "rgba(20,14,40,.55)"; c.fill(); c.strokeStyle = i === bf ? "#fff" : "rgba(255,255,255,.3)"; c.lineWidth = i === bf ? 2 : 1; c.stroke();
    c.textAlign = "center"; c.fillStyle = i === fv ? "#2a1608" : "#fff"; c.fillText(i + 1, x + w / 2 - (i === bf || floorOf(D, D.M.goal) === i ? 5 : 0), y + h / 2 + 1);
    if (i === bf) { c.fillStyle = sk.marbleB; c.beginPath(); c.arc(x + w - 8, y + 8, 4.5, 0, 6.283); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1; c.stroke(); }
    if (floorOf(D, D.M.goal) === i) { c.fillStyle = "#000"; c.beginPath(); c.arc(x + w - 8, y + h - 8, 4.5, 0, 6.283); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1; c.stroke(); }
  }
  c.textAlign = "center"; c.textBaseline = "alphabetic";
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
cv.addEventListener("pointerdown", e => { const D = G; if (!D || D.over || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} const q = pt(e); if (D.F > 1 && q[1] > 42 && q[1] < 76) { for (let i = 0; i < D.F; i++) { const [x, , w] = tabR(i, D.F); if (q[0] >= x - 2 && q[0] <= x + w + 2) { D.view = i === floorOf(D, D.pos) ? null : i; } } return; } down = { p: q, fired: false }; });
cv.addEventListener("pointermove", e => {   /* vuốt: đủ dài là lăn ngay, không cần nhấc tay */
  const D = G; if (!down || down.fired || !D || D.over) return; const p = pt(e), dx = p[0] - down.p[0], dy = p[1] - down.p[1];
  if (Math.hypot(dx, dy) > geo(D).cs * .45) { down.fired = true; roll(D, dirOf(dx, dy)); hud(); }
});
const upAt = e => {
  const D = G; if (!down) return; const f = down; down = null; if (f.fired || !D || D.over || e.type === "pointercancel") return;
  const p = pt(e), g = geo(D), [bx, by] = ballPos(D, g), dx = p[0] - bx, dy = p[1] - by;   /* chạm: bi lăn về phía ngón tay */
  if (Math.hypot(dx, dy) > g.cs * .4) { roll(D, dirOf(dx, dy)); hud(); }
};
cv.addEventListener("pointerup", upAt); cv.addEventListener("pointercancel", upAt);
addEventListener("keydown", e => {
  const D = G, k = { ArrowRight: 0, d: 0, ArrowDown: 1, s: 1, ArrowLeft: 2, a: 2, ArrowUp: 3, w: 3 }[e.key]; if (k == null || !D || D.over || $("game").hidden || paused) return; e.preventDefault(); roll(D, k); hud();
});
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🔵 ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
