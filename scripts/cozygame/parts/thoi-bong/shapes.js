/* Thổi Bóng Bay Sắp Nổ — vẽ từng thành phần: màu, thân bóng (thường / sao / gấu / mỏng / cứng, kiểu bóng khí hoặc hành tinh theo giao diện), mặt bóng biết sợ, thước đo, bơm.
   Giao diện (skinOf) đổi: pal (6 bộ màu [sáng, chính, tối]), style ("balloon" | "bubble" | "planet"), bg(), fx(), pad (màu bơm), ink (màu chữ trong bóng), cg (nền thẻ chia sẻ). */
const BASIC = { style: "balloon", cg: ["#ff9ec7", "#5a2a8a"], pad: ["#3ddc84", "#1a8f50"], ink: "#fff", string: "#5a4a6a",
  pal: [["#ff9aa8", "#ff3d5a", "#b01234"], ["#9ad4ff", "#2f8cff", "#1348b0"], ["#fff1a0", "#ffc928", "#c98a00"], ["#b6f5a4", "#3ccf5a", "#1a8a34"], ["#d9b8ff", "#9a5cf0", "#5a2aa8"], ["#ffc89a", "#ff8a2a", "#c25000"]] };
const SKN = () => Object.assign({}, BASIC, skinOf());
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")"; };
const clamp01 = v => Math.max(0, Math.min(1, v));
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
function starPath(c, x, y, r, k) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * (k || .45) : r; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); }
const radius = s => 22 + clamp01(s) * 100;   /* bán kính bóng theo độ to */
/* thân bóng: vẽ đường viền theo loại (kd: 0 thường 1 mỏng 2 cứng 3 sao 4 gấu 5 nhát) */
function bodyPath(c, x, y, r, kd, st) {
  if (kd === 3) { starPath(c, x, y + r * .04, r * 1.2, .56); return; }
  c.beginPath(); c.ellipse(x, y, r, st === "planet" ? r : r * 1.1, 0, 0, 6.283);
}
function paintBalloon(c, x, y, r, B, q, tm, sk, alpha) {
  const col = sk.pal[B.col % sk.pal.length], kd = B.k, st = sk.style, red = q * .55, pc = [mixc(col[0], "#ff2a2a", red), mixc(col[1], "#ff2a2a", red), mixc(col[2], "#a00000", red)];
  c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
  const kn = st === "balloon" ? r * 1.1 : 0;
  if (st === "balloon") { c.fillStyle = pc[2]; c.beginPath(); c.moveTo(x - 7, y + kn + 9); c.lineTo(x + 7, y + kn + 9); c.lineTo(x + 1.5, y + kn - 3); c.lineTo(x - 1.5, y + kn - 3); c.closePath(); c.fill(); }
  if (kd === 4) { for (const dx of [-1, 1]) { c.fillStyle = pc[1]; c.beginPath(); c.arc(x + dx * r * .62, y - r * .86, r * .3, 0, 6.283); c.fill(); c.fillStyle = pc[0]; c.beginPath(); c.arc(x + dx * r * .62, y - r * .86, r * .16, 0, 6.283); c.fill(); } }
  if (st === "planet") { c.strokeStyle = pc[0]; c.globalAlpha *= .75; c.lineWidth = Math.max(3, r * .09); c.beginPath(); c.ellipse(x, y, r * 1.5, r * .32, -.35, Math.PI, 6.283); c.stroke(); c.globalAlpha = alpha == null ? 1 : alpha; }
  bodyPath(c, x, y, r, kd, st);
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r * 1.15);
  if (st === "bubble") { g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(.6, pc[0].replace("rgb", "rgba").replace(")", ",.35)")); g.addColorStop(1, pc[1].replace("rgb", "rgba").replace(")", ",.62)")); }
  else { g.addColorStop(0, pc[0]); g.addColorStop(.55, pc[1]); g.addColorStop(1, pc[2]); }
  if (kd === 1) c.globalAlpha *= .8;
  if (sk.glow || st === "planet") { c.shadowColor = pc[1]; c.shadowBlur = 14 + q * 10; }
  c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.globalAlpha = alpha == null ? 1 : alpha;
  if (kd === 2) { c.lineWidth = Math.max(4, r * .1); c.strokeStyle = pc[2]; c.stroke(); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2; c.setLineDash([r * .25, r * .2]); bodyPath(c, x, y, r * .86, kd, st); c.stroke(); c.setLineDash([]); }
  else { c.lineWidth = kd === 1 ? 1.5 : st === "bubble" ? 3 : 2.5; c.strokeStyle = st === "bubble" ? "rgba(255,255,255,.8)" : pc[2]; bodyPath(c, x, y, r, kd, st); c.stroke(); }
  c.fillStyle = "rgba(255,255,255," + (kd === 1 ? .85 : .6) + ")"; c.beginPath(); c.ellipse(x - r * .38, y - r * .42, r * .2, r * .3, -.6, 0, 6.283); c.fill();
  c.beginPath(); c.arc(x - r * .1, y - r * .72, r * .06, 0, 6.283); c.fill();
  if (q > .3) { c.strokeStyle = "rgba(255,255,255," + q * .9 + ")"; c.lineWidth = 2.4; c.lineCap = "round"; for (let i = 0; i < 6; i++) { const a = -2.5 + i * .5 + Math.sin(tm * 30 + i) * .06; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .94, y + Math.sin(a) * r * .94 * 1.05); c.lineTo(x + Math.cos(a) * r * 1.06, y + Math.sin(a) * r * 1.06 * 1.05); c.stroke(); } }
  face(c, x, y, r, q, kd); c.restore();
}
/* mặt: tươi cười → lo lắng (q lớn): mắt tròn thêm, lông mày nhíu, miệng méo, giọt mồ hôi */
function face(c, x, y, r, q, kd) {
  const ey = y - r * .02, ex = r * .27, er = r * (.085 + q * .04); c.fillStyle = "#2a1530";
  for (const dx of [-1, 1]) { c.beginPath(); c.ellipse(x + dx * ex, ey, er, er * (1.2 + q * .2), 0, 0, 6.283); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + dx * ex + er * .3, ey - er * .4, er * .35, 0, 6.283); c.fill(); c.fillStyle = "#2a1530"; }
  c.strokeStyle = "#2a1530"; c.lineWidth = Math.max(2, r * .04); c.lineCap = "round";
  if (q > .35) { c.beginPath(); c.moveTo(x - ex - er * 1.4, ey - er * 2.4); c.lineTo(x - ex + er * 1.2, ey - er * 3.1); c.moveTo(x + ex + er * 1.4, ey - er * 2.4); c.lineTo(x + ex - er * 1.2, ey - er * 3.1); c.stroke(); }
  c.beginPath(); if (q < .3) c.arc(x, y + r * .16, r * .13, .15 * Math.PI, .85 * Math.PI); else { const m = y + r * .3; c.moveTo(x - r * .14, m); for (let i = 1; i <= 4; i++) c.lineTo(x - r * .14 + i * r * .07, m + (i % 2 ? -1 : 1) * r * .04 * (.6 + q)); } c.stroke();
  if (q > .5) { c.fillStyle = "#9fe4ff"; c.beginPath(); c.moveTo(x + r * .52, y - r * .3); c.quadraticCurveTo(x + r * .6, y - r * .14, x + r * .52, y - r * .1); c.quadraticCurveTo(x + r * .44, y - r * .14, x + r * .52, y - r * .3); c.fill(); }
  if (kd === 5) { c.fillStyle = "rgba(255,120,160,.5)"; for (const dx of [-1, 1]) { c.beginPath(); c.ellipse(x + dx * r * .46, y + r * .14, r * .1, r * .06, 0, 0, 6.283); c.fill(); } }
}
/* sợi dây nối nút buộc xuống bơm */
function paintString(c, x, y, r, tm, sk) { if (sk.style !== "balloon") return; const y0 = y + r * 1.1 + 9, y1 = H - 66; c.strokeStyle = sk.string; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x - 14 + Math.sin(tm * 2) * 5, y0 + (y1 - y0) * .35, x + 16 + Math.cos(tm * 1.7) * 5, y0 + (y1 - y0) * .7, x, y1); c.stroke(); }
/* thước đo độ to (dải xanh = chắc chắn không nổ, dải cam = mạo hiểm, vạch trắng = độ to hiện tại) */
function paintGauge(c, D, B, sk) {
  const x = 14, w = 14, y0 = 116, y1 = 408, h = y1 - y0, ys = y1 - B.safe * h, cur = y1 - clamp01(D.s) * h;
  rr(c, x - 3, y0 - 3, w + 6, h + 6, 10); c.fillStyle = "rgba(10,8,30,.45)"; c.fill();
  rr(c, x, ys, w, y1 - ys, 7); c.fillStyle = "#3ddc84"; c.fill(); rr(c, x, y0, w, ys - y0 + 2, 7); const g = c.createLinearGradient(0, y0, 0, ys); g.addColorStop(0, "#ff4a3d"); g.addColorStop(1, "#ffb23d"); c.fillStyle = g; c.fill();
  c.fillStyle = "rgba(10,8,30,.55)"; c.fillRect(x, y0, w, Math.max(0, cur - y0));
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x + w + 2, cur); c.lineTo(x + w + 11, cur - 6); c.lineTo(x + w + 11, cur + 6); c.closePath(); c.fill();
  c.font = "800 11px Inter,system-ui,sans-serif"; c.textAlign = "left"; c.lineWidth = 3.5; c.lineJoin = "round"; c.strokeStyle = "rgba(10,8,30,.8)";
  const ly = [Math.min(y1 - 4, ys + 14), Math.max(y0 + 12, ys - 6)], lt = [T("safe"), T("risk")], lc = ["#b9ffd8", "#ffd0a0"];
  for (let i = 0; i < 2; i++) { c.strokeText(lt[i], x + w + 15, ly[i]); c.fillStyle = lc[i]; c.fillText(lt[i], x + w + 15, ly[i]); }
}
/* bơm ở đáy: nút tròn to, ấn xuống khi đang giữ */
function paintPump(c, D, tm, sk) {
  const hold = D && D.st === 2, y = H - 48 + (hold ? 5 : 0), w = 250;
  rr(c, (W - w) / 2, y + 7, w, 40, 20); c.fillStyle = "rgba(0,0,0,.3)"; c.fill();
  const g = c.createLinearGradient(0, y, 0, y + 40); g.addColorStop(0, sk.pad[0]); g.addColorStop(1, sk.pad[1]); rr(c, (W - w) / 2, y, w, hold ? 36 : 40, 20); c.fillStyle = g; c.fill();
  c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2; c.stroke();
  const txt = !D || D.over ? "" : hold ? T("release") : T("hold"), pul = hold ? 1 : 1 + .03 * Math.sin(tm * 6);
  c.save(); c.globalAlpha = D && D.st > 2 ? .55 : 1; c.translate(W / 2, y + 21); c.scale(pul, pul); c.font = "800 17px Inter,system-ui,sans-serif"; c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
  c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 3; c.fillText(txt, 0, 1); c.restore(); c.textBaseline = "alphabetic";
}
