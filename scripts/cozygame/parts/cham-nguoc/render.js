/* Chạm Theo Chiều Ngược — vẽ canvas (nền, ô, đề sáng, mũi tên, thanh cửa sổ/tiến độ/đồng hồ), chạm/vuốt/phím, thẻ chia sẻ.
   Giao diện (skinOf) đổi: nền bg(), hình ô shape (round|circle|bevel|leaf), màu ô padA/padB/edge, đề opp/same, hiệu ứng fx(), hoạ tiết trên ô pd(), linh vật giữa face. */
const ctx = cv.getContext("2d"); let SC = 1;
const BASIC = { padA: "#fdfbe9", padB: "#d9edc2", edge: "#5f9a45", idle: "rgba(60,110,40,.22)", opp: "#2b7de0", same: "#f08a1c", okC: "#2fbf6a", badC: "#e04848", shape: "round", glow: "", face: ["🐸", "😵"], cg: ["#7fd45a", "#1d4f1a"] };
const SKN = () => Object.assign({}, BASIC, skinOf());
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {   /* ao sen: nước xanh + lá sen + gợn sóng */
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#12382a" : "#bfeaa8"); g.addColorStop(1, dk ? "#0a2418" : "#7fcf8a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = dk ? "rgba(200,255,200,.1)" : "rgba(255,255,255,.4)"; c.lineWidth = 2;
  for (let i = 0; i < 6; i++) { const x = (i * 71 + 30) % w, y = (i * 97 + 50) % h, k = (tm * .4 + i * .3) % 1; c.beginPath(); c.ellipse(x, y, 10 + k * 26, 4 + k * 10, 0, 0, 6.283); c.globalAlpha = 1 - k; c.stroke(); } c.globalAlpha = 1;
}
const PAD = { cx: 12, cy: 64, cs: 106, gp: 9 };
function padRects(lay) {   /* hình chữ nhật của từng ô theo bố cục (toạ độ canvas 360×480) */
  const P = LAY[lay], a = PAD;
  return P.map(q => lay === "lr" ? { x: q[0] < 0 ? 12 : 188, y: 112, w: 160, h: 240, px: q[0], py: 0 } : lay === "ud" ? { x: 12, y: q[1] < 0 ? 76 : 238, w: 336, h: 150, px: 0, py: q[1] }
    : { x: a.cx + (q[0] + 1) * (a.cs + a.gp), y: a.cy + (q[1] + 1) * (a.cs + a.gp), w: a.cs, h: a.cs, px: q[0], py: q[1] });
}
function padPath(c, sh, x, y, w, h) {
  const m = Math.min(w, h);
  if (sh === "circle") { c.beginPath(); c.arc(x + w / 2, y + h / 2, m / 2, 0, 6.283); }
  else if (sh === "bevel") { const k = m * .2; c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w - k, y); c.lineTo(x + w, y + k); c.lineTo(x + w, y + h - k); c.lineTo(x + w - k, y + h); c.lineTo(x + k, y + h); c.lineTo(x, y + h - k); c.lineTo(x, y + k); c.closePath(); }
  else if (sh === "leaf") { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, [m * .42, 6, m * .42, 6]) : c.rect(x, y, w, h); }
  else rr(c, x, y, w, h, m * .16);
}
function arrow(c, x, y, s, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath();
  c.moveTo(s, 0); c.lineTo(s * .2, -s * .62); c.lineTo(s * .2, -s * .26); c.lineTo(-s * .8, -s * .26); c.lineTo(-s * .8, s * .26); c.lineTo(s * .2, s * .26); c.lineTo(s * .2, s * .62); c.closePath(); c.fill(); c.restore();
}
function drawPad(c, sk, r, st, tm) {   /* st: null (nghỉ) | {col, mark, a} đề sáng | {col, txt} đúng/sai */
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, m = Math.min(r.w, r.h), ang = Math.atan2(r.py, r.px);
  c.save(); c.fillStyle = "rgba(0,0,0,.28)"; padPath(c, sk.shape, r.x, r.y + 5, r.w, r.h); c.fill(); c.restore();
  const g = c.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, st ? st.col : sk.padA); g.addColorStop(1, st ? st.col : sk.padB);
  c.save(); if (sk.glow && st) { c.shadowColor = st.col; c.shadowBlur = 18; } c.fillStyle = g; padPath(c, sk.shape, r.x, r.y, r.w, r.h); c.fill(); c.restore();
  if (st) { const hg = c.createLinearGradient(0, r.y, 0, r.y + r.h); hg.addColorStop(0, "rgba(255,255,255,.35)"); hg.addColorStop(.5, "rgba(255,255,255,0)"); c.fillStyle = hg; padPath(c, sk.shape, r.x, r.y, r.w, r.h); c.fill(); }
  c.lineWidth = 3; c.strokeStyle = st ? "rgba(255,255,255,.85)" : sk.edge; padPath(c, sk.shape, r.x, r.y, r.w, r.h); c.stroke();
  if (sk.pd) sk.pd(c, r, tm, !!st);
  if (!st) arrow(c, cx, cy, m * .26, ang, sk.idle);
  else if (st.a) { const k = 1 + .06 * Math.sin(tm * 12); arrow(c, cx, cy, m * .3 * k, ang, "#fff"); c.fillStyle = "#fff"; c.font = "800 18px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(st.mark, r.x + 22, r.y + 22); }
  else if (st.txt) { c.fillStyle = "#fff"; c.font = "800 " + Math.round(m * .5) + "px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(st.txt, cx, cy + 2); }
  c.textBaseline = "alphabetic";
}
function stateOf(D, i, R, sk, tm) {
  const cur = D.cur; if (!cur) return null; const cs = cur.w.c;
  if (!cur.res) { const j = cs.findIndex(q => q.p === i); return j >= 0 && !cur.done[j] ? { col: cs[j].f ? sk.same : sk.opp, a: 1, mark: cs[j].f ? "＝" : "⇄" } : (cs.some((q, k) => cur.done[k] && q.a === i) ? { col: sk.okC, txt: "✓" } : null); }
  if (cur.wrong === i) return { col: sk.badC, txt: "✗" };
  if (cs.some((q, k) => q.a === i && cur.done[k])) return { col: sk.okC, txt: "✓" };
  return null;
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const R = padRects(D.L.lay), cur = D.cur, sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0;
  c.save(); c.translate(sh, 0); c.textAlign = "center";
  R.forEach((r, i) => drawPad(c, sk, r, stateOf(D, i, R, sk, tm), tm));
  if (cur && cur.res === "bad") for (const q of cur.w.c) { const r = R[q.a]; c.save(); c.strokeStyle = sk.okC; c.lineWidth = 5; c.setLineDash([10, 7]); c.globalAlpha = .6 + .4 * Math.sin(tm * 14); padPath(c, sk.shape, r.x - 3, r.y - 3, r.w + 6, r.h + 6); c.stroke(); c.restore(); }
  const big = D.L.lay === "ring" || D.L.lay === "cross", fs = big ? 54 : 34; c.font = fs + "px Inter,system-ui,sans-serif"; c.textBaseline = "middle"; c.fillStyle = "#000";
  c.fillText(cur && cur.res === "bad" ? sk.face[1] : sk.face[0], 180, 232); c.textBaseline = "alphabetic";
  for (const p of D.pops) { const r = R[p.p]; c.globalAlpha = Math.min(1, p.t / .3); c.fillStyle = "#fff"; c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 4; c.font = "800 24px Inter,system-ui,sans-serif"; const y = r.y + r.h * .3 - (1 - p.t / .6) * 30; c.strokeText(p.s, r.x + r.w / 2, y); c.fillText(p.s, r.x + r.w / 2, y); } c.globalAlpha = 1;
  c.restore();
  /* dải trên: mạng + chú giải NGƯỢC / CÙNG (cam chỉ hiện khi có đảo luật) */
  c.font = "22px Inter,system-ui,sans-serif"; c.textAlign = "left"; c.fillStyle = "#000"; for (let i = 0; i < LIVES; i++) { c.globalAlpha = i < D.lives ? 1 : .3; c.fillText(i < D.lives ? "❤️" : "🖤", 14 + i * 30, 36); } c.globalAlpha = 1;
  const pill = (x, tx, col, k) => { c.font = "800 15px Inter,system-ui,sans-serif"; const w = c.measureText(tx).width + 24 + (k ? 10 : 0); c.save(); if (k) { c.shadowColor = col; c.shadowBlur = 14; } rr(c, x - w, 14 - (k ? 3 : 0), w, 32 + (k ? 6 : 0), 17); c.fillStyle = col; c.fill(); c.restore(); c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(tx, x - w / 2, 36); return w; };
  const flip = D.L.fl > 0 || D.CF.fl > 0; let rx = W - 12;
  if (flip) rx -= pill(rx, "＝ " + T("same"), sk.same, D.flipT > 0 && Math.sin(D.time * 16) > -.2) + 8; pill(rx, "⇄ " + T("opp"), sk.opp, 0);
  if (cur) {   /* thanh cửa sổ chạm (còn lại) + tiến độ lượt */
    const f = cur.res ? 0 : Math.max(0, 1 - cur.t / cur.win); c.fillStyle = "rgba(0,0,0,.3)"; rr(c, 12, 410, 336, 12, 6); c.fill();
    if (f > 0) { c.fillStyle = f < .25 ? "#ff4a3d" : cur.w.c.some(q => q.f) ? sk.same : sk.opp; rr(c, 12, 410, Math.max(10, 336 * f), 12, 6); c.fill(); }
  }
  c.fillStyle = "rgba(0,0,0,.25)"; rr(c, 12, 430, 336, 6, 3); c.fill(); c.fillStyle = "#fff"; rr(c, 12, 430, Math.max(6, 336 * Math.min(1, (D.wi + (cur && cur.res ? 1 : 0)) / D.n)), 6, 3); c.fill();
  if (D.combo >= 2) { c.textAlign = "center"; c.font = "800 22px Inter,system-ui,sans-serif"; c.fillStyle = "#fff"; c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 4; c.strokeText("🔥 COMBO ×" + D.combo, 180, 462); c.fillText("🔥 COMBO ×" + D.combo, 180, 462); }
  if (D.CF.clock && !D.over) { const f = Math.max(0, D.clk / D.lim); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, H - 6, W, 6); c.fillStyle = f < .25 ? "#ff4a3d" : "#ffb23d"; c.fillRect(0, H - 6, W * f, 6); }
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
const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
const padAt = (D, p) => padRects(D.L.lay).findIndex(r => p[0] >= r.x - 4 && p[0] <= r.x + r.w + 4 && p[1] >= r.y - 4 && p[1] <= r.y + r.h + 4);
let down = null;
cv.addEventListener("pointerdown", e => {   /* chạm ô là ăn ngay (phản xạ); bắt đầu ngoài ô thì vuốt theo hướng để chọn ô */
  const D = G; if (!D || D.over || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); const p = pt(e), i = padAt(D, p);
  if (i >= 0) { tap(D, i); down = null; return; } try { cv.setPointerCapture(e.pointerId); } catch (_) {} down = { p, fired: false };
});
cv.addEventListener("pointermove", e => {
  const D = G; if (!down || down.fired || !D || D.over) return; const p = pt(e), dx = p[0] - down.p[0], dy = p[1] - down.p[1], d = Math.hypot(dx, dy); if (d < 28) return;
  let best = -1, bi = -1; padRects(D.L.lay).forEach((r, i) => { const v = (dx * r.px + dy * r.py) / (d * Math.hypot(r.px, r.py)); if (v > best) { best = v; bi = i; } });
  if (best > .7) { down.fired = true; tap(D, bi); }
});
const upAt = () => { down = null; }; cv.addEventListener("pointerup", upAt); cv.addEventListener("pointercancel", upAt);
const KEYS = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], q: [-1, -1], e: [1, -1], z: [-1, 1], c: [1, 1] };
addEventListener("keydown", e => {
  const D = G, k = KEYS[e.key]; if (!k || !D || D.over || $("game").hidden || paused) return; e.preventDefault(); const i = padKey(D.L.lay, k[0], k[1]); if (i >= 0) tap(D, i);
});
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🐸 ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
