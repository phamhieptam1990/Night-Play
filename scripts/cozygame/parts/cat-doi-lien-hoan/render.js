/* Cắt Đôi Liên Hoàn — vẽ canvas (nền, miếng bánh, lưỡi dao + vạch giữa, hoạt ảnh nửa rơi / nửa phóng to, thanh giờ/tiến độ), kéo/nhả/phím, thẻ chia sẻ.
   Khay phần đã cắt dưới bánh. Giao diện (skinOf) đổi: nền bg(), màu + hình miếng items[[emoji,màu1,màu2]] + edge + pc() vẽ riêng, lưỡi blade/knife, hiệu ứng fx(). */
const ctx = cv.getContext("2d"); let SC = 1;
const BASIC = { items: [["🍰", "#fff3d6", "#f0c987"], ["🧀", "#ffe680", "#f2b630"], ["🍞", "#f6d9a8", "#d9a05a"], ["🍫", "#b5693f", "#6b3a1f"]], edge: "#8a5a2b", blade: ["#ffffff", "#b9c6d8"], knife: "✂️", guide: "#e04848", cg: ["#ffb86b", "#7a3a14"] };
const SKN = () => Object.assign({}, BASIC, skinOf());
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {   /* khăn trải bàn caro xanh ngọc: miếng bánh kem nổi bật */
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#173a38" : "#bfe6df"); g.addColorStop(1, dk ? "#0c2321" : "#7fc4b8"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = dk ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.3)"; for (let y = 0; y < h; y += 60) for (let x = (y / 60 % 2) * 60; x < w; x += 120) c.fillRect(x, y, 60, 60);
  c.fillStyle = dk ? "rgba(0,0,0,.25)" : "rgba(40,90,80,.18)"; c.beginPath(); c.ellipse(w / 2, CK_Y + CK_H / 2 + 10, CK_W * .62, CK_H * .75, 0, 0, 6.283); c.fill();
}
function drawPiece(c, sk, r, D, a, noEmoji) {   /* một miếng (r = hình chữ nhật hiển thị) */
  const it = sk.items[D.item % sk.items.length], m = Math.min(r.w, r.h), rad = Math.min(r.w / 2, Math.max(2, m * .1));
  c.save(); c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.25)"; rr(c, r.x + 3, r.y + 7, r.w, r.h, rad); c.fill();
  const g = c.createLinearGradient(r.x, r.y, r.x, r.y + r.h); g.addColorStop(0, it[1]); g.addColorStop(1, it[2]); c.fillStyle = g; rr(c, r.x, r.y, r.w, r.h, rad); c.fill();
  c.save(); rr(c, r.x, r.y, r.w, r.h, rad); c.clip();
  if (sk.pc) sk.pc(c, r, D.time, it); else { c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(r.x, r.y, r.w, r.h * .16); c.strokeStyle = "rgba(120,70,20,.16)"; c.lineWidth = Math.max(1, m * .012);
    for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(r.x, r.y + r.h * k / 5); c.lineTo(r.x + r.w, r.y + r.h * k / 5); c.stroke(); } }
  c.font = Math.round(m * .46) + "px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.globalAlpha = a * .9; c.fillStyle = "#000"; if (!noEmoji && m >= 14) c.fillText(it[0], r.x + r.w / 2, r.y + r.h / 2 + m * .03);
  c.restore(); c.globalAlpha = a; c.lineWidth = m < 14 ? 1.5 : 3; c.strokeStyle = sk.edge; rr(c, r.x, r.y, r.w, r.h, rad); c.stroke(); c.restore(); c.textBaseline = "alphabetic";
}
function tri(c, x, y, s, dx, dy, col) {   /* tam giác chỉ vào điểm giữa (dx,dy = hướng chỉ) */
  c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x - dy * s - dx * s * 1.4, y + dx * s - dy * s * 1.4); c.lineTo(x + dy * s - dx * s * 1.4, y - dx * s - dy * s * 1.4); c.closePath(); c.fill();
}
function drawBlade(c, sk, D, R, pos) {
  const ax = "x", x = R.x + R.w * pos, y = R.y + R.h / 2, a = 22;
  c.save(); if (sk.bladeGlow) { c.shadowColor = sk.bladeGlow; c.shadowBlur = 14; }
  const x0 = ax === "x" ? x : R.x - a, y0 = ax === "x" ? R.y - a : y, x1 = ax === "x" ? x : R.x + R.w + a, y1 = ax === "x" ? R.y + R.h + a : y;
  c.lineCap = "round"; c.strokeStyle = sk.blade[1]; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = sk.blade[0]; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore();
  c.fillStyle = sk.guide; c.beginPath(); c.arc(ax === "x" ? x : x1, ax === "x" ? y1 : y, 11, 0, 6.283); c.fill(); c.lineWidth = 3; c.strokeStyle = "#fff"; c.stroke();
  c.font = "15px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText(sk.knife, ax === "x" ? x : x1, (ax === "x" ? y1 : y) + 1); c.textBaseline = "alphabetic";
}
function guideOn(D) { return D.guide === 2 || (D.guide === 1 && D.ri < 2); }
function drawTray(c, D, sk) {   /* khay các phần đã cắt rời: chuỗi 1/2, 1/4, 1/8… tích dần (nhát mới nhất đang bay xuống) */
  const n = D.cuts.length, rh = Math.min(30, 164 / Math.max(1, n)), gp = Math.min(4, rh * .15), TY = 252;
  c.textAlign = "left"; c.font = "800 13px Inter,system-ui,sans-serif"; c.fillStyle = "rgba(255,255,255,.85)"; c.fillText("✂️ " + L2(["Phần đã cắt", "Pieces cut off"]), CK_X, TY - 8);
  D.cuts.forEach((e, i) => {
    const y = TY + i * rh, w = Math.max(2, e.len * CK_W), f = D.an && D.an.ent === e ? Math.min(1, D.an.t / .5) : 1, s = f * f * (3 - 2 * f);
    const r = D.an && D.an.ent === e ? { x: D.an.X.x + (CK_X - D.an.X.x) * s, y: D.an.X.y + (y - D.an.X.y) * s, w: D.an.X.w + (w - D.an.X.w) * s, h: D.an.X.h + (rh - gp - D.an.X.h) * s } : { x: CK_X, y, w, h: rh - gp };
    drawPiece(c, sk, r, D, e.good ? 1 : .6, rh < 20);
    if (f >= 1 && rh >= 13) { c.font = "800 " + Math.min(14, Math.round(rh * .6)) + "px Inter,system-ui,sans-serif"; c.fillStyle = e.good ? "#fff" : "#ffb0a8"; c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 3; c.textBaseline = "middle"; c.textAlign = "left";
      c.strokeText(e.lab, CK_X + w + 6, y + (rh - gp) / 2); c.fillText(e.lab, CK_X + w + 6, y + (rh - gp) / 2); c.textBaseline = "alphabetic"; }
  });
}
function paintPiece(c, D, sk, tm) {
  const full = rectOf({ x: 0, len: 1 }); c.save(); c.setLineDash([6, 5]); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 2; rr(c, full.x, full.y, full.w, full.h, 12); c.stroke(); c.restore();   /* bóng cái bánh nguyên */
  drawTray(c, D, sk);
  if (D.an) {   /* hoạt ảnh: phần cắt rời bay xuống khay (vẽ trong khay), phần còn lại trượt vào giữa khung */
    const A = D.an, k = Math.min(1, Math.max(0, (A.t - .15) / .5)), kk = k * k * (3 - 2 * k), lerp = (a, b) => a + (b - a) * kk;
    const X = A.X;
    drawPiece(c, sk, { x: lerp(A.K.x, A.K2.x), y: A.K.y, w: A.K.w, h: A.K.h }, D, 1);
    if (A.t < .25) { c.save(); c.globalAlpha = 1 - A.t / .25; c.strokeStyle = A.good ? "#fff" : "#ff6b6b"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(A.line, X.y - 20); c.lineTo(A.line, X.y + X.h + 20); c.stroke(); c.restore(); }
    return;
  }
  const R = rectOf(D.seg); drawPiece(c, sk, R, D, 1);
  if (D.over || !D.rd) return;
  if (guideOn(D)) { const gx = R.x + R.w / 2; tri(c, gx, R.y - 2, 7, 0, 1, sk.guide); tri(c, gx, R.y + R.h + 2, 7, 0, -1, sk.guide); }
  drawBlade(c, sk, D, R, bladeAt(D));
  c.textAlign = "center"; c.font = "800 15px Inter,system-ui,sans-serif"; c.fillStyle = "#fff"; c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 3;
  const t = L2(["Cắt đôi phần " + (D.ri ? fracTxt(D.ri) : "nguyên"), "Halve the " + (D.ri ? fracTxt(D.ri) : "whole") + " piece"]); c.strokeText(t, W / 2, CK_Y - 20); c.fillText(t, W / 2, CK_Y - 20);
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0; c.save(); c.translate(sh, 0); c.textAlign = "center"; paintPiece(c, D, sk, tm);
  for (const p of D.pops) { c.globalAlpha = Math.min(1, p.t / .3); c.fillStyle = p.c; c.strokeStyle = "rgba(0,0,0,.6)"; c.lineWidth = 4; c.font = "800 22px Inter,system-ui,sans-serif"; const y = Math.max(78, p.y) - (1 - p.t / .9) * 26; c.strokeText(p.s, p.x, y); c.fillText(p.s, p.x, y); }
  c.globalAlpha = 1; c.restore();
  c.font = "22px Inter,system-ui,sans-serif"; c.textAlign = "left"; c.fillStyle = "#000"; for (let i = 0; i < LIVES; i++) { c.globalAlpha = i < D.lives ? 1 : .3; c.fillText(i < D.lives ? "❤️" : "🖤", 14 + i * 30, 36); } c.globalAlpha = 1;
  const tl_ = tolOf(D) * 100, wt = "⚖ " + (D.seg.len >= .01 ? Math.round(D.seg.len * 1000) / 10 + "%" : "<1%"), tol = "± " + (tl_ < 1 ? tl_.toFixed(1) : Math.round(tl_)) + "%";
  c.font = "800 15px Inter,system-ui,sans-serif"; const pw = c.measureText(wt).width + 24, pw2 = c.measureText(tol).width + 24;
  rr(c, W - 12 - pw, 14, pw, 32, 16); c.fillStyle = "rgba(0,0,0,.55)"; c.fill(); rr(c, W - 20 - pw - pw2, 14, pw2, 32, 16); c.fillStyle = "rgba(0,0,0,.4)"; c.fill();
  c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(wt, W - 12 - pw / 2, 35); c.fillText(tol, W - 20 - pw - pw2 / 2, 35);
  if (D.rd && !D.an && D.tl > 0) { const f = Math.max(0, 1 - D.rd.t / D.tl); c.fillStyle = "rgba(0,0,0,.3)"; rr(c, 12, 424, 336, 10, 5); c.fill(); if (f > 0) { c.fillStyle = f < .3 ? "#ff4a3d" : "#ffb23d"; rr(c, 12, 424, Math.max(8, 336 * f), 10, 5); c.fill(); } }
  c.fillStyle = "rgba(0,0,0,.25)"; rr(c, 12, 442, 336, 6, 3); c.fill(); c.fillStyle = "#fff"; rr(c, 12, 442, Math.max(6, 336 * Math.min(1, (D.ri + (D.an ? 1 : 0)) / D.n)), 6, 3); c.fill();
  if (D.combo >= 2) { c.textAlign = "center"; c.font = "800 20px Inter,system-ui,sans-serif"; c.fillStyle = "#fff"; c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 4; c.strokeText("🔥 COMBO ×" + D.combo, 180, 466); c.fillText("🔥 COMBO ×" + D.combo, 180, 466); }
  if (D.CF.clock && !D.over) { const f = Math.max(0, D.clk / D.lim); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(0, H - 5, W, 5); c.fillStyle = f < .25 ? "#ff4a3d" : "#ffb23d"; c.fillRect(0, H - 5, W * f, 5); }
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
cv.addEventListener("pointerdown", e => {   /* kéo tương đối: đặt ngón ở đâu cũng được, lưỡi dao đi theo độ dịch; nhả tay là cắt (chạm không kéo thì không cắt) */
  const D = G; if (!D || D.over || D.an || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault();
  try { cv.setPointerCapture(e.pointerId); } catch (_) {} const p = pt(e); D.drag = { px: p[0], py: p[1], b: D.rd.b, mv: 0 };
});
cv.addEventListener("pointermove", e => {
  const D = G; if (!D || !D.drag || D.over || D.an) return; const p = pt(e), d = D.rd.axis === "x" ? p[0] - D.drag.px : p[1] - D.drag.py;
  D.drag.mv = Math.max(D.drag.mv, Math.abs(d)); D.rd.b = Math.max(.02, Math.min(.98, D.drag.b + d / lineLen(D)));
});
const upAt = () => { const D = G; if (!D || !D.drag) return; const mv = D.drag.mv; D.drag = null; if (mv >= 8 && !D.over && !D.an && !paused) cut(D); };
cv.addEventListener("pointerup", upAt); cv.addEventListener("pointercancel", () => { if (G) G.drag = null; });
addEventListener("keydown", e => {
  const D = G; if (!D || D.over || $("game").hidden || paused) return;
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); cut(D); return; }
  const d = { ArrowLeft: -1, ArrowUp: -1, a: -1, w: -1, ArrowRight: 1, ArrowDown: 1, d: 1, s: 1 }[e.key]; if (d) { e.preventDefault(); nudge(D, d * (e.shiftKey ? .004 : .012)); }
});
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "✂️ ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
