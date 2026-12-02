/* Sếp Đi Ngang — khung vẽ: hành lang + sếp theo lịch, màn hình, người + đồng nghiệp, hàng nút trò (≥44px), điều khiển chạm, thẻ chia sẻ. Hạt giống/lịch ở schedule.js, luật ở logic.js, cảnh ở scene.js. */
const ctx = cv.getContext("2d"); let SC = 1, OFF = null;
const CHIPY = 404;
/* tư thế sếp theo đoạn của lượt: warn đi từ cửa A tới trước màn hình bị nhắm · look đứng nhìn · leave đi tiếp ra cửa B · (quay lại) away ẩn → back từ cửa B → look → leave ra cửa A */
function bossPose(D, S) {
  const v = S.v, nm = v.segs[S.k][0], p = clamp01(S.t / v.segs[S.k][1]), m = monsOf(D)[v.mon], cx = m.x + m.w / 2, E = [WIN.x + WIN.w + 40, WIN.x - 40], ret = S.k >= 3;
  const A = E[v.side], B = E[1 - v.side], from = ret ? B : A, to = ret ? A : B, o = { dep: v.kd === 3, fast: v.kd === 1 };
  if (nm === "warn" || nm === "back") return Object.assign(o, { x: lerp(nm === "warn" ? A : B, cx, p), s: lerp(.78, 1, p), walk: S.t, moving: true });
  if (nm === "look") return Object.assign(o, { x: cx, s: 1.16, look: 1, walk: 0 });
  if (nm === "leave") return Object.assign(o, { x: lerp(cx, to, p * p), s: lerp(1.16, .78, p), walk: S.t, moving: true, smile: 1 });
  return null;
}
function paintWindow(c, D, tm, sk) {
  c.save(); c.beginPath(); c.rect(WIN.x, WIN.y, WIN.w, WIN.h); c.clip(); if (sk.bgx) sk.bgx(c, tm, sk); let lookNow = false;
  if (D) for (const S of D.S) {
    if (!S.v) continue; const v = S.v, nm = v.segs[S.k][0];
    if (v.fake) { const p = clamp01(S.t / 1.1), x = lerp(v.side ? WIN.x - 30 : WIN.x + WIN.w + 30, v.side ? WIN.x + WIN.w + 30 : WIN.x - 30, p); c.font = "34px serif"; c.textAlign = "center"; c.fillText(sk.fakeE || "🧹", x, FY - 6); continue; }
    if (nm === "look") lookNow = true; const o = bossPose(D, S); if (o) drawBoss(c, o.x, FY, o.s, o, sk);
  }
  c.fillStyle = "rgba(255,255,255," + (lookNow ? .05 : sk.frost == null ? .3 : sk.frost) + ")"; c.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 6; for (let i = 0; i < 4; i++) { const x = WIN.x + 40 + i * 90; c.beginPath(); c.moveTo(x, WIN.y); c.lineTo(x - 50, WIN.y + WIN.h); c.stroke(); }
  if (D && D.cow > 0) { c.globalAlpha = clamp01(D.cow * 2); bubble(c, WIN.x + WIN.w - 64, WIN.y + 24, T("cough"), "#7a3b00", "#ffe27a"); c.globalAlpha = 1; }
  if (D && D.scold > 0) { const S = D.S.find(s => s.hit && s.v), m = monsOf(D)[S && S.v ? S.v.mon : 0], x = Math.max(80, Math.min(W - 80, m.x + m.w / 2)); bubble(c, x, WIN.y + 22, T("scoldT"), "#fff", "#c0392b"); }
  c.restore(); rr(c, WIN.x - 3, WIN.y - 3, WIN.w + 6, WIN.h + 6, 6); c.strokeStyle = sk.frame; c.lineWidth = 6; c.stroke();
}
function paintBar(c, D) {
  const f = clamp01(scoreOf(D) / Math.max(1, D.goal)), ok = scoreOf(D) >= D.goal; rr(c, 14, 6, 332, 17, 8); c.fillStyle = "rgba(10,8,30,.55)"; c.fill();
  rr(c, 14, 6, Math.max(16, 332 * f), 17, 8); c.fillStyle = ok ? "#3ddc84" : "#ffc928"; c.fill(); c.save(); c.shadowColor = "rgba(0,0,0,.85)"; c.shadowBlur = 3; TXT(c, "🎯 " + T("goal", { n: D.goal }), 24, 19, 12, "#fff", "left"); if (ok) TXT(c, "✓", 336, 19, 13, "#fff", "right"); c.restore();
}
function chipRects(D) {
  const n = 1 + D.L.nA, gap = 4, w = Math.min(54, (W - 20 - gap * (n - 1)) / n), x0 = (W - (w * n + gap * (n - 1))) / 2;
  return Array.from({ length: n }, (_, i) => ({ k: i - 1, x: x0 + i * (w + gap), y: CHIPY, w, h: 66 }));
}
function paintChips(c, D, sk, tm) {
  const busy = D.stun > 0;
  for (const h of chipRects(D)) {
    const a = h.k >= 0 ? ACT[h.k] : null, sel = a && D.pref === h.k, on = !a && D.mons.some(m => m.ms === 1 || m.ms === 2); c.globalAlpha = busy ? .45 : 1;
    rr(c, h.x, h.y, h.w, h.h, 12); c.fillStyle = a ? grad(c, h.y, h.y + h.h, sk.chip[0], sk.chip[1]) : grad(c, h.y, h.y + h.h, on ? "#ffb347" : "#3ddc84", on ? "#e8731a" : "#1a8f50"); c.fill();
    c.lineWidth = sel ? 3.5 : 1.5; c.strokeStyle = sel ? "#ffd24a" : "rgba(255,255,255,.35)"; c.stroke();
    c.font = "26px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(a ? a[0] : "💼", h.x + h.w / 2, h.y + 26); c.textBaseline = "alphabetic";
    if (a) { const risk = a[4] < .3 ? 1 : a[4] < .6 ? 2 : 3; for (let i = 0; i < 3; i++) { c.fillStyle = i < risk ? "#ff7a6a" : "rgba(255,255,255,.28)"; c.beginPath(); c.arc(h.x + h.w / 2 + (i - 1) * 9, h.y + h.h - 13, 3.4, 0, 6.283); c.fill(); } }
    else TXT(c, T("work"), h.x + h.w / 2, h.y + h.h - 9, 11, "#fff");
    c.globalAlpha = 1;
  }
}
function paint(c, D, tm, sk) {
  const sh = D && D.shake > 0 ? Math.sin(tm * 80) * 5 * D.shake : 0; c.save(); c.translate(sh, 0); backdrop(c, sk, tm, D); paintWindow(c, D, tm, sk); deskArea(c, sk);
  if (!D) { c.restore(); return; }
  const MR = monsOf(D), look = D.S.find(S => S.v && !S.v.fake && S.v.segs[S.k][0] === "look");
  D.mons.forEach((m, i) => drawMonitor(c, MR[i], m, tm, sk));
  if (look) { const r = MR[look.v.mon]; c.strokeStyle = "rgba(255,70,70," + (.55 + .35 * Math.sin(tm * 24)) + ")"; c.lineWidth = 5; rr(c, r.x - 9, r.y - 9, r.w + 18, r.h + 18, 14); c.stroke(); }
  const warn = D.S.some(S => S.v && !S.v.fake && S.v.segs[S.k][0] !== "leave" && S.v.segs[S.k][0] !== "away"), slack = D.mons.some(m => m.ms === 2), risky = warn && D.mons.some(exposed);
  const mood = D.stun > 0 ? 3 : risky ? 2 : slack ? 1 : 0, mx = D.CF.mons > 1 ? W / 2 : 30;
  drawPerson(c, mx, 380, 17, sk.me, mood); if (D.CF.mons === 1) drawPerson(c, W - 30, 380, 17, sk.cow, D.cow > 0 ? 2 : 0);
  paintChips(c, D, sk, tm); if (!sk.pix) paintBar(c, D); c.restore();
  if (D.flash > 0) { c.fillStyle = "rgba(255,40,40," + D.flash * .4 + ")"; c.fillRect(0, 0, W, H); }
  if (sk.fx) sk.fx(c, tm, D, sk);
}
function draw() {
  if (!ctx || !cv.width) return; const D = G, sk = SKN(), tm = D ? D.time : performance.now() / 1000;
  if (sk.pix) {   /* giao diện pixel: vẽ vào khung nhỏ rồi phóng to không làm mịn */
    const pw = Math.ceil(W / sk.pix), ph = Math.ceil(H / sk.pix); if (!OFF || OFF.width !== pw) { OFF = document.createElement("canvas"); OFF.width = pw; OFF.height = ph; }
    const o = OFF.getContext("2d"); o.setTransform(pw / W, 0, 0, ph / H, 0, 0); o.clearRect(0, 0, W, H); paint(o, D, tm, sk);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.imageSmoothingEnabled = false; ctx.drawImage(OFF, 0, 0, cv.width, cv.height); if (D) { ctx.setTransform(SC, 0, 0, SC, 0, 0); paintBar(ctx, D); } return;
  }
  ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.clearRect(0, 0, W, H); paint(ctx, D, tm, sk);
}
function fitCanvas() {
  const w = $("cvw"); if (!w) return; const aw = w.clientWidth, ah = w.clientHeight; if (!aw || !ah) return;
  const s = Math.min(aw / W, ah / H), dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = Math.floor(W * s) + "px"; cv.style.height = Math.floor(H * s) + "px"; cv.width = Math.floor(W * s * dpr); cv.height = Math.floor(H * s * dpr); SC = cv.width / W; draw();
}
new ResizeObserver(fitCanvas).observe($("cvw"));
/* điều khiển: chạm màn hình = lén chơi / quay lại làm; chạm nút trò = chọn trò (một màn hình thì chơi luôn); 💼 = tất cả về làm việc. Phím: Space/←/→ chạm màn hình, W = làm việc, 1–6 chọn trò */
function pt(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
cv.addEventListener("pointerdown", e => {
  const D = G; if (!D || D.over || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); const p = pt(e);
  if (p.y >= CHIPY - 6) { const h = chipRects(D).find(k => p.x >= k.x - 2 && p.x <= k.x + k.w + 2); if (h) { if (h.k < 0) tapWork(D); else tapChip(D, h.k); } return; }
  if (p.y >= WIN.y + WIN.h) tapMon(D, D.CF.mons > 1 && p.x >= W / 2 ? 1 : 0);
});
cv.addEventListener("contextmenu", e => e.preventDefault());
addEventListener("keydown", e => {
  const D = G; if (!D || D.over || $("game").hidden || paused || e.repeat) return; const k = e.key;
  if (k === " " || k === "Enter" || k === "ArrowLeft") tapMon(D, 0); else if (k === "ArrowRight") tapMon(D, D.CF.mons > 1 ? 1 : 0); else if (k === "w" || k === "W") tapWork(D); else if (/^[1-6]$/.test(k)) tapChip(D, +k - 1); else return; e.preventDefault();
});
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🕶️ ") + T("title"), 540, 100);
  x.save(); x.translate(540, 560); x.scale(2.6, 2.6); drawBoss(x, 0, 90, 1, { look: 1 }, sk); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 800); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 980);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1070);
  x.fillStyle = "#fff"; x.font = "800 44px " + F; x.fillText("🚨 " + D.caught + "   😅 " + D.near + "   ❤️ " + D.lives, 540, 1160);
  x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1260); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1318); return c;
}
