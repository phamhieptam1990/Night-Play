/* Chia Ruộng — vẽ canvas (nền, mảnh ruộng, các vùng, nét kéo, gợi ý), kéo ngón tay để vẽ vùng, thẻ chia sẻ.
   Giao diện (skinOf) đổi: bảng màu vùng `pal`, giấy `paper/paper2`, nét viền `ink`, kiểu tô `style` (wash | ink | glow | terrace), nền `bg`, hiệu ứng `fx`. */
const ctx = cv.getContext("2d"); let SC = 1;
const EMO = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
const BASIC = { paper: "#f7e6bb", paper2: "#ead19a", edge: "#b98a45", ink: "#1b1410", grid: "rgba(120,85,40,.6)", style: "wash", cg: ["#e8a845", "#7a3b12"],
  pal: ["#2fa593", "#e9694a", "#44c4e6", "#ee7b8d", "#6ad2b0", "#f2b441", "#8f7ee0", "#9bd34c"] };
const SKN = () => Object.assign({}, BASIC, skinOf());
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function bgBasic(c, w, h, tm, dk) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#3a2a1a" : "#e9c78d"); g.addColorStop(1, dk ? "#241810" : "#c99a5c"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = dk ? "rgba(255,220,160,.06)" : "rgba(90,50,10,.07)"; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const y = 20 + i * 31; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y - 8, w * .7, y + 10, w, y - 2); c.stroke(); }
  c.font = "22px " + EMO; c.globalAlpha = dk ? .35 : .5; c.fillText("🌾", 10, h - 8); c.fillText("🌾", w - 34, h - 8); c.globalAlpha = 1;
}
const hsh = (a, b) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/* tô một ô: x,y,s theo pixel; col = màu vùng; part = vùng chưa đủ n ô (nhạt hơn); i = số thứ tự ô (hạt giống đốm màu) */
function fillCell(c, sk, x, y, s, col, part, i, grow) {
  const a = part ? .62 : 1, g = grow || 0; c.save(); c.globalAlpha = a; c.beginPath(); c.rect(x - g, y - g, s + 2 * g, s + 2 * g); c.clip();
  if (sk.style === "glow") { c.fillStyle = col; c.globalAlpha = a * .42; c.fillRect(x - g, y - g, s + 2 * g, s + 2 * g); c.globalAlpha = a; c.shadowColor = col; c.shadowBlur = 10; c.fillStyle = col; c.fillRect(x + s * .14, y + s * .14, s * .72, s * .72); }
  else if (sk.style === "ink") { c.fillStyle = col; c.globalAlpha = a * .8; c.fillRect(x - g, y - g, s + 2 * g, s + 2 * g); c.globalAlpha = a * .22; c.fillStyle = "#000"; c.beginPath(); c.ellipse(x + s * (.3 + hsh(i, 1) * .4), y + s * (.3 + hsh(i, 2) * .4), s * .45, s * .3, hsh(i, 3) * 3, 0, 6.283); c.fill(); }
  else if (sk.style === "terrace") {
    c.fillStyle = col; c.fillRect(x - g, y - g, s + 2 * g, s + 2 * g); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1.5;
    for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x, y + s * k / 4); c.quadraticCurveTo(x + s / 2, y + s * k / 4 + 3 * (i % 2 ? 1 : -1), x + s, y + s * k / 4); c.stroke(); }
  } else {   /* wash: màu nước, hai đốm sáng/tối theo ô */
    c.fillStyle = col; c.fillRect(x - g, y - g, s + 2 * g, s + 2 * g);
    for (let k = 0; k < 2; k++) { c.globalAlpha = a * .2; c.fillStyle = k ? "#fff" : "#000"; c.beginPath(); c.ellipse(x + s * hsh(i, 4 + k), y + s * hsh(i, 6 + k), s * (.3 + hsh(i, 8 + k) * .3), s * .22, hsh(i, 10 + k) * 3, 0, 6.283); c.fill(); }
  }
  c.restore();
}
/* khay hình cố định (đề có sh): mỗi hình độc nhất một ô, số còn lại ×k; hình dùng hết thì mờ + dấu tick */
function paintTray(c, D, sk) {
  const map = {}; D.tray.forEach((k, i) => { const m = map[k] || (map[k] = { k, n: 0, left: 0 }); m.n++; if (!D.used[i]) m.left++; });
  const items = Object.values(map).map(m => { const p = keyPts(m.k); return Object.assign(m, { p, w: Math.max(...p.map(q => q[0])) + 1, h: Math.max(...p.map(q => q[1])) + 1 }); });
  let m = 11, rows; for (; m >= 5; m--) { rows = []; let row = [], wd = 0; for (const it of items) { const w = it.w * m + 16; if (wd + w > W - 2 * PADX && row.length) { rows.push(row); row = []; wd = 0; } row.push(it); wd += w; } rows.push(row); if (rows.length <= 2) break; }
  const y0 = H - TRAY_H - 4, rh = (TRAY_H - 4) / rows.length; rr(c, PADX - 6, y0, W - 2 * PADX + 12, TRAY_H, 12); c.fillStyle = "rgba(20,14,40,.62)"; c.fill();
  rows.forEach((row, ri) => {
    const tw = row.reduce((a, it) => a + it.w * m + 16, 0); let x = (W - tw) / 2 + 4, cy = y0 + 2 + ri * rh + rh / 2;
    for (const it of row) {
      const oy = cy - it.h * m / 2; c.globalAlpha = it.left ? 1 : .3;
      for (const [px, py] of it.p) { c.fillStyle = it.left ? "#ffd24a" : "#9aa"; c.fillRect(x + px * m, oy + py * m, m - 1.5, m - 1.5); }
      c.fillStyle = "#fff"; c.font = "800 11px Inter,system-ui,sans-serif"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(it.left ? "×" + it.left : "✓", x + it.w * m + 3, cy); x += it.w * m + 16;
    }
  }); c.globalAlpha = 1; c.textBaseline = "alphabetic"; c.textAlign = "center";
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(); if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk); else bgBasic(c, W, H, tm, dk); } if (!D) return;
  const g = geo(D), cs = g.cs, sh = D.shake > 0 ? Math.sin(D.time * 70) * 3 * D.shake : 0, hintOn = D.hint && Math.sin(D.time * 10) > -.3, tk = Math.max(3, cs * .09);
  c.save(); c.translate(sh, 0);
  for (let pass = 0; pass < 2; pass++) for (let vy = 0; vy < g.vh; vy++) for (let vx = 0; vx < g.vw; vx++) {   /* giấy: lượt 0 = bóng dày, lượt 1 = mặt giấy */
    if (cellView(D, vx, vy) < 0) continue; const X = g.x0 + vx * cs, Y = g.y0 + vy * cs;
    if (!pass) { c.fillStyle = sk.edge; c.fillRect(X - 1, Y + tk, cs + 2, cs + 1); } else { const q = c.createLinearGradient(0, Y, 0, Y + cs); q.addColorStop(0, sk.paper); q.addColorStop(1, sk.paper2); c.fillStyle = q; c.fillRect(X - .5, Y - .5, cs + 1, cs + 1); }
  }
  const pop = {}; for (const p of D.pops) pop[p.id] = p.t;
  for (let vy = 0; vy < g.vh; vy++) for (let vx = 0; vx < g.vw; vx++) {
    const a = cellView(D, vx, vy); if (a < 0 || D.reg[a] < 0) continue; const r = regOf(D, a); if (!r) continue;
    fillCell(c, sk, g.x0 + vx * cs, g.y0 + vy * cs, cs, sk.pal[r.col % sk.pal.length], !isDone(D, r), a, pop[r.id] ? Math.sin(pop[r.id] * 9) * 2.2 : 0);
    if (D.hint && hintOn && D.hint.cells.includes(a)) { c.fillStyle = "rgba(255,238,140,.55)"; c.fillRect(g.x0 + vx * cs, g.y0 + vy * cs, cs, cs); }
  }
  if (D.hint && hintOn) for (let vy = 0; vy < g.vh; vy++) for (let vx = 0; vx < g.vw; vx++) { const a = cellView(D, vx, vy); if (a >= 0 && D.reg[a] < 0 && D.hint.cells.includes(a)) { c.fillStyle = "rgba(255,214,70,.6)"; c.fillRect(g.x0 + vx * cs, g.y0 + vy * cs, cs, cs); } }
  /* đường kẻ: ô trống kề ô trống = nét đứt mảnh; ranh giới vùng = nét vừa; mép ruộng = nét đen dày */
  const outer = [], bound = [], dash = [];
  for (let vy = 0; vy < g.vh; vy++) for (let vx = 0; vx < g.vw; vx++) {
    const a = cellView(D, vx, vy); if (a < 0) continue; const X = g.x0 + vx * cs, Y = g.y0 + vy * cs;
    for (let d = 0; d < 4; d++) {
      const dx = DX[d], dy = DY[d], b = cellView(D, vx + dx, vy + dy), seg = d === 0 ? [X + cs, Y, X + cs, Y + cs] : d === 1 ? [X, Y + cs, X + cs, Y + cs] : d === 2 ? [X, Y, X, Y + cs] : [X, Y, X + cs, Y];
      if (b < 0) outer.push(seg); else if (d < 2) { const ra = D.reg[a], rb = D.reg[b]; if (ra === rb && ra >= 0) continue; (ra < 0 && rb < 0 ? dash : bound).push(seg); }
    }
  }
  const line = (L, w, col, dsh) => { c.beginPath(); for (const s of L) { c.moveTo(s[0], s[1]); c.lineTo(s[2], s[3]); } c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dsh || []); c.lineCap = "round"; c.stroke(); c.setLineDash([]); };
  line(dash, 1.3, sk.grid, [3, 3]); line(bound, Math.max(2, cs * .07), sk.ink); line(outer, Math.max(4, cs * .13), sk.ink);
  if (D.hint && hintOn) { c.strokeStyle = "#fff"; c.lineWidth = 2; for (let vy = 0; vy < g.vh; vy++) for (let vx = 0; vx < g.vw; vx++) { const a = cellView(D, vx, vy); if (a >= 0 && D.hint.cells.includes(a)) c.strokeRect(g.x0 + vx * cs + 2, g.y0 + vy * cs + 2, cs - 4, cs - 4); } }
  c.textAlign = "center"; c.textBaseline = "middle";
  for (const r of D.regions) {   /* số ô đang có / cần: ở ô cuối của vùng chưa đủ */
    if (isDone(D, r)) continue; const l = r.cells[r.cells.length - 1], [vx, vy] = vpos(D, D.cells[l].x, D.cells[l].y);
    c.font = "800 " + Math.round(cs * .36) + "px Inter,system-ui,sans-serif"; c.fillStyle = "#fff"; c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 3;
    const t = D.mix ? "" + r.cells.length : r.cells.length + "/" + D.n, px = g.x0 + (vx + .5) * cs, py = g.y0 + (vy + .5) * cs; c.strokeText(t, px, py); c.fillText(t, px, py);
  }
  if (D.cur) { const l = D.cur.cells[D.cur.cells.length - 1], [vx, vy] = vpos(D, D.cells[l].x, D.cells[l].y); c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(g.x0 + (vx + .5) * cs, g.y0 + (vy + .5) * cs, cs * .42, 0, 6.283); c.stroke(); }
  c.restore(); c.textBaseline = "alphabetic";
  if (D.sh) paintTray(c, D, sk);
  /* thẻ luật: "Mỗi vùng đúng n ô" */
  const tx = T(D.mix ? "rulem" : "rule", { n: D.n }), nsq = D.mix ? 0 : D.n; c.font = "800 13px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + nsq * 10 + 30, bx = (W - tw) / 2;
  rr(c, bx, 8, tw, 26, 13); c.fillStyle = "rgba(20,14,40,.72)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.stroke();
  for (let i = 0; i < nsq; i++) { c.fillStyle = "#ffd24a"; c.fillRect(bx + 12 + i * 10, 15, 8, 12); } c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(tx, bx + 20 + nsq * 10, 25); c.textAlign = "center";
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
let drag = false, lastP = null;
cv.addEventListener("pointerdown", e => {
  const D = G; if (!D || D.over || paused) return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault();
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const p = pt(e); drag = true; lastP = p; strokeStart(D, cellAt(D, p[0], p[1])); hud();
});
cv.addEventListener("pointermove", e => {
  const D = G; if (!drag || !D || D.over) return; const p = pt(e), cs = geo(D).cs, dx = p[0] - lastP[0], dy = p[1] - lastP[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (cs * .3)));
  for (let i = 1; i <= n; i++) strokeMove(D, cellAt(D, lastP[0] + dx * i / n, lastP[1] + dy * i / n)); lastP = p;
});
const endDrag = () => { if (!drag) return; drag = false; if (G) { strokeEnd(G); hud(); } };
cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", endDrag); cv.addEventListener("lostpointercapture", endDrag);
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🌾 ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx = (1080 - bw) / 2; x.save(); x.translate(bx, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(scoreOf(D), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
