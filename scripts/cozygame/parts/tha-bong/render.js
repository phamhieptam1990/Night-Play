/* Thả Bóng Vào Lỗ — vẽ canvas (nền, thanh chắn, sàn + lỗ, bóng + vệt canh, hàng đợi bóng, gió), nhập liệu (giữ-kéo-nhả / chạm / phím), thẻ chia sẻ.
   Giao diện (skinOf) đổi: nền bg(), hiệu ứng fx(), màu sàn/lỗ/bóng/thanh (floorA/B/Top, holeIn/holeRim, gold, ballA/B, barA/B), kiểu thanh barStyle (plank|candy|log|neon), cờ lỗ flag, bóng có vân dimples, glow. */
const ctx = cv.getContext("2d"); let SC = 1;
const BASIC = { top: "#7cc4ff", bot: "#e4f5ff", floorA: "#9a6434", floorB: "#6a4020", floorTop: "#d6a263", holeIn: "#1c0e05", holeRim: "#f4c986", gold: "#ffd24a", ballA: "#ffe0b0", ballB: "#ff7a1a", barA: "#e2ae6c", barB: "#a8703a",
  barStyle: "plank", rail: "#56687c", glow: "", flag: 0, dimples: 0, cg: ["#4ea6ff", "#103c70"] };
const SKN = () => Object.assign({}, BASIC, skinOf());
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#14305a" : "#7cc4ff"); g.addColorStop(1, dk ? "#26507f" : "#e4f5ff"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = dk ? "rgba(255,255,255,.12)" : "rgba(255,255,255,.8)"; for (let i = 0; i < 3; i++) { const x = ((tm * (6 + i * 3) + i * 130) % (w + 120)) - 60, y = 120 + i * 70; c.beginPath(); c.ellipse(x, y, 34, 12, 0, 0, TAU); c.ellipse(x + 22, y - 6, 22, 10, 0, 0, TAU); c.fill(); }
  c.strokeStyle = dk ? "rgba(255,255,255,.14)" : "rgba(60,90,130,.22)"; c.lineWidth = 5; c.beginPath(); c.arc(270, 330, 80, 0, TAU); c.stroke(); c.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + tm * .15; c.beginPath(); c.moveTo(270, 330); c.lineTo(270 + Math.cos(a) * 80, 330 + Math.sin(a) * 80); c.stroke(); }   /* bánh xe đu quay xa xa */
}
function ballAt(c, sk, x, y, r, al) {
  c.save(); c.globalAlpha = al == null ? 1 : al; c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x + r * .15, y + r * .8, r * .9, r * .3, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); g.addColorStop(0, sk.ballA); g.addColorStop(1, sk.ballB);
  if (sk.glow) { c.shadowColor = sk.ballB; c.shadowBlur = 12; } c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.shadowBlur = 0;
  if (sk.dimples) { c.fillStyle = "rgba(0,0,0,.12)"; for (const [a, b] of [[-.4, .1], [.3, -.3], [.35, .35], [-.15, .45], [-.5, -.3], [.05, 0]]) { c.beginPath(); c.arc(x + a * r, y + b * r, r * .13, 0, TAU); c.fill(); } }
  c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.ellipse(x - r * .35, y - r * .4, r * .3, r * .18, -.6, 0, TAU); c.fill(); c.restore();
}
function barAt(c, sk, o, t) {
  const x = hx(o, t), w = o.hw * 2, y = o.y - 5, h = 10, st = sk.barStyle;
  c.save(); c.fillStyle = "rgba(0,0,0,.22)"; rr(c, x - o.hw, y + 4, w, h, 5); c.fill();
  if (st === "neon") { c.shadowColor = sk.barA; c.shadowBlur = 12; c.strokeStyle = sk.barA; c.lineWidth = 3; rr(c, x - o.hw, y, w, h, 5); c.stroke(); c.fillStyle = "rgba(120,200,255,.18)"; c.fill(); c.restore(); return; }
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, sk.barA); g.addColorStop(1, sk.barB); c.fillStyle = g; rr(c, x - o.hw, y, w, h, st === "log" ? 5 : 3); c.fill();
  c.save(); rr(c, x - o.hw, y, w, h, 4); c.clip();
  if (st === "candy") { c.fillStyle = "rgba(255,255,255,.85)"; for (let k = -2; k < w / 14 + 2; k++) { const sx = x - o.hw + k * 14 + (t * 20) % 14; c.beginPath(); c.moveTo(sx, y); c.lineTo(sx + 7, y); c.lineTo(sx + 1, y + h); c.lineTo(sx - 6, y + h); c.fill(); } }
  else if (st === "log") { c.strokeStyle = "rgba(60,30,10,.35)"; c.lineWidth = 1.2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - o.hw + 4, y + k * 2.5); c.lineTo(x + o.hw - 4, y + k * 2.5 + (k % 2 ? 1 : -1)); c.stroke(); } }
  else { c.fillStyle = "rgba(60,30,10,.5)"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * (o.hw - 6), y + h / 2, 1.6, 0, TAU); c.fill(); } }
  c.restore(); c.fillStyle = "rgba(255,255,255,.4)"; rr(c, x - o.hw + 3, y + 1, w - 6, 2, 1); c.fill(); c.restore();
}
function holeAt(c, sk, h, t, tm) {
  const x = hx(h, t), on = holeOn(h, t), w = h.hw * 2; c.save();
  if (!on) { c.setLineDash([4, 4]); c.strokeStyle = sk.holeRim; c.globalAlpha = .45; c.lineWidth = 2; rr(c, x - h.hw, FY, w, 6, 3); c.stroke(); c.restore(); return; }
  if (h.bl) { const ph = (t + h.bo) % 2.4; if (ph > 1.3) { c.globalAlpha = .6 + .4 * Math.sin(tm * 30); } }   /* sắp tắt: nháy nhanh */
  const g = c.createLinearGradient(0, FY, 0, FY + 40); g.addColorStop(0, "#000"); g.addColorStop(1, sk.holeIn); c.fillStyle = g; rr(c, x - h.hw, FY - 1, w, 32, 5); c.fill();
  if (sk.glow) { c.shadowColor = sk.holeRim; c.shadowBlur = 10; }
  c.strokeStyle = h.gold ? sk.gold : sk.holeRim; c.lineWidth = h.gold ? 3.5 : 2.5; c.beginPath(); c.moveTo(x - h.hw, FY - 1); c.lineTo(x - h.hw, FY + 24); c.moveTo(x + h.hw, FY - 1); c.lineTo(x + h.hw, FY + 24); c.stroke(); c.shadowBlur = 0;
  if (sk.flag) { c.strokeStyle = "#f4f4f4"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + h.hw - 2, FY); c.lineTo(x + h.hw - 2, FY - 30); c.stroke(); c.fillStyle = h.gold ? sk.gold : "#ff4d4d"; c.beginPath(); c.moveTo(x + h.hw - 2, FY - 30); c.lineTo(x + h.hw + 14, FY - 25); c.lineTo(x + h.hw - 2, FY - 20); c.fill(); }
  if (h.gold) { c.fillStyle = sk.gold; c.font = "900 12px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.fillText("★ x2", x, FY + 22 + Math.sin(tm * 5)); }
  c.restore();
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const t = D.fr / 60, sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0, b = D.ball; c.save(); c.translate(sh, 0);
  c.strokeStyle = sk.rail; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(16, 58); c.lineTo(W - 16, 58); c.stroke();   /* ray của bộ thả */
  for (const o of D.B) barAt(c, sk, o, t);
  const fg = c.createLinearGradient(0, FY, 0, H); fg.addColorStop(0, sk.floorA); fg.addColorStop(1, sk.floorB); c.fillStyle = fg; c.fillRect(0, FY, W, H - FY); c.fillStyle = sk.floorTop; c.fillRect(0, FY - 3, W, 5);
  for (const h of D.H) holeAt(c, sk, h, t, tm);
  if (b.st === "ready" && !D.over) {   /* vạch canh + bộ thả */
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.setLineDash([3, 7]); c.beginPath(); c.moveTo(b.x, DY + R + 4); c.lineTo(b.x, FY - 6); c.stroke(); c.setLineDash([]);
    c.fillStyle = sk.rail; rr(c, b.x - 7, 52, 14, 12, 3); c.fill(); c.strokeStyle = sk.rail; c.lineWidth = 3; c.beginPath(); c.arc(b.x, DY + 1, R + 4, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  }
  if (b.st !== "wait" && !(D.over && b.st === "ready" && D.used >= D.N)) {
    let bx = b.x, by = b.y + (b.st === "ready" ? Math.sin(tm * 3) * 1.5 : 0), r = R, al = 1;
    if (b.st === "sink") { const p = 1 - b.t / .5, hh = D.H[b.h]; bx = b.x + (hx(hh, t) - b.x) * Math.min(1, p * 2); by = FY + p * 22; r = R * (1 - p * .55); al = 1 - p * .7; }
    else if (b.st === "miss") { const p = 1 - b.t / .6; by = FY - R - Math.abs(Math.sin(p * 6)) * 14 * (1 - p); al = 1 - p * .9; }
    ballAt(c, sk, bx, by, r, al);
  }
  for (const f of D.fx) { c.globalAlpha = Math.min(1, f.t * 2); c.fillStyle = f.c; c.font = "900 20px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 3; const yy = f.y - (1 - f.t) * 30; c.strokeText(f.txt, f.x, yy); c.fillText(f.txt, f.x, yy); c.globalAlpha = 1; }
  c.restore();
  const qy = FY + 58;   /* hàng đợi bóng: 10 chấm, đã trúng (xanh) / trượt (đỏ) / chưa thả */
  for (let i = 0; i < D.N; i++) { const x = W / 2 + (i - (D.N - 1) / 2) * 27, s = D.res[i]; c.fillStyle = s === "h" ? "#3ddc84" : s === "m" ? "#ff5a5a" : i === D.used - (b.st === "fall" ? 1 : 0) && !D.over ? sk.gold : "rgba(255,255,255,.35)";
    c.beginPath(); c.arc(x, qy, 8, 0, TAU); c.fill(); c.fillStyle = "rgba(0,0,0,.5)"; c.font = "900 11px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.fillText(s === "h" ? "✓" : s === "m" ? "✕" : i + 1, x, qy + 4); }
  if (D.wd > 0) {   /* mũi tên gió: dài theo sức gió hiện tại */
    const wv = windAt(D, t), len = Math.min(70, Math.abs(wv) * 1.4), dir = wv >= 0 ? 1 : -1, y = 128, x0 = W / 2;
    c.strokeStyle = "rgba(255,255,255,.85)"; c.fillStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 - dir * len, y); c.lineTo(x0 + dir * len, y); c.stroke(); c.beginPath(); c.moveTo(x0 + dir * (len + 8), y); c.lineTo(x0 + dir * len, y - 6); c.lineTo(x0 + dir * len, y + 6); c.fill();
    c.font = "14px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.fillText("💨", x0 - dir * (len + 14), y + 5);
  }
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
cv.addEventListener("pointerdown", e => { const D = G; if (!D || D.over || paused || D.ball.st !== "ready") return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} down = { x: pt(e)[0], ax: D.ball.x, moved: 0 }; });
cv.addEventListener("pointermove", e => {   /* kéo ngang: quả bóng đi theo ngón tay (tương đối) */
  const D = G; if (!down || !D || D.over || D.ball.st !== "ready") return; const dx = pt(e)[0] - down.x; if (Math.abs(dx) > 3) down.moved = 1; D.ball.x = Math.max(R, Math.min(W - R, down.ax + dx));
});
const upAt = e => { const D = G; if (!down) return; down = null; if (!D || D.over || paused || e.type === "pointercancel") return; if (drop(D)) hud(); };
cv.addEventListener("pointerup", upAt); cv.addEventListener("pointercancel", upAt);
addEventListener("keydown", e => {
  const D = G; if (!D || D.over || $("game").hidden || paused) return;
  if (e.key === "ArrowLeft" || e.key === "a") { D.keys |= 1; e.preventDefault(); } else if (e.key === "ArrowRight" || e.key === "d") { D.keys |= 2; e.preventDefault(); }
  else if (e.key === " " || e.key === "ArrowDown" || e.key === "Enter") { e.preventDefault(); if (drop(D)) hud(); }
});
addEventListener("keyup", e => { const D = G; if (!D) return; if (e.key === "ArrowLeft" || e.key === "a") D.keys &= ~1; else if (e.key === "ArrowRight" || e.key === "d") D.keys &= ~2; });
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "⚽ ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
