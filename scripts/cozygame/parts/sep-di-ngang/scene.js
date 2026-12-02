/* Sếp Đi Ngang — vẽ cảnh: văn phòng (nền, hành lang sau cửa kính mờ), sếp, người ngồi bàn + đồng nghiệp, màn hình (Excel / trò lén chơi).
   Giao diện (skinOf) đổi: bảng màu (wall, corr, desk, bezel, chip, boss{kind,skin,hair,suit,tie}, me, cow, xl), nền riêng bg(c,tm,sk), hiệu ứng fx(), pix (khối pixel). */
const WIN = { x: 14, y: 30, w: 332, h: 164 }, FY = 186, MON1 = [{ x: 58, y: 206, w: 244, h: 148 }], MON2 = [{ x: 10, y: 214, w: 164, h: 128 }, { x: 186, y: 214, w: 164, h: 128 }];
const monsOf = D => D && D.CF.mons > 1 ? MON2 : MON1;
const BASIC = { wall: ["#dbe8ff", "#b9cdee"], corr: ["#f3f8ff", "#cfdcf2"], floor: "#8a9cc0", frame: "#46567a", desk: ["#a07850", "#7a5a3a"], bezel: "#222b3f", chip: ["#4a5c86", "#2c3858"], ink: "#fff",
  boss: { kind: "human", skin: "#f1c9a0", hair: "#3a3a40", suit: "#33436b", tie: "#d23b3b", dep: "#6b7ea8" }, me: { skin: "#f6d2b0", hair: "#5a3a2a", shirt: "#ffb84d" }, cow: { skin: "#e8b890", hair: "#2a2a3a", shirt: "#6fcf97" },
  xl: ["#1f7a45", "#f1f8f3", "#cfe5d6"], cg: ["#4a6fe0", "#1b2450"], pix: 0 };
const SKN = () => Object.assign({}, BASIC, skinOf());
const clamp01 = v => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const TXT = (c, s, x, y, px, col, al) => { c.font = "800 " + px + "px Inter,system-ui,sans-serif"; c.textAlign = al || "center"; c.fillStyle = col || "#fff"; c.fillText(s, x, y); };
function backdrop(c, sk, tm, D) {
  c.fillStyle = grad(c, 0, H, sk.wall[0], sk.wall[1]); c.fillRect(0, 0, W, H);
  c.fillStyle = grad(c, WIN.y, WIN.y + WIN.h, sk.corr[0], sk.corr[1]); c.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  c.fillStyle = sk.floor; c.fillRect(WIN.x, FY - 6, WIN.w, WIN.y + WIN.h - FY + 6);
  c.fillStyle = "rgba(0,0,0,.18)"; for (const dx of [WIN.x, WIN.x + WIN.w - 26]) c.fillRect(dx, WIN.y + 22, 26, FY - WIN.y - 28);   /* hai cánh cửa hai đầu hành lang */
  c.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 4; i++) c.fillRect(WIN.x + 40 + i * 78, WIN.y + 4, 44, 5);   /* đèn trần */
}
function deskArea(c, sk) {
  c.fillStyle = grad(c, 352, H, sk.desk[0], sk.desk[1]); c.fillRect(0, 352, W, H - 352); c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(0, 352, W, 3);
  c.fillStyle = "rgba(10,10,30,.28)"; c.fillRect(0, 398, W, H - 398);
}
const FACEM = (c, x, y, r, mood) => {   /* mood: 0 bình thường · 1 cười tinh nghịch · 2 hoảng · 3 buồn · 4 gắt */
  c.fillStyle = "#fff"; for (const dx of [-1, 1]) { c.beginPath(); c.ellipse(x + dx * r * .38, y - r * .05, r * .2, r * .24, 0, 0, 6.283); c.fill(); }
  c.fillStyle = "#2a1530"; for (const dx of [-1, 1]) { c.beginPath(); c.arc(x + dx * r * .38, y + (mood === 4 ? r * .08 : 0), r * (mood === 2 ? .08 : .12), 0, 6.283); c.fill(); }
  c.strokeStyle = "#2a1530"; c.lineWidth = Math.max(1.6, r * .09); c.lineCap = "round"; c.beginPath();
  if (mood === 4 || mood === 2) { const s = mood === 4 ? 1 : -1; c.moveTo(x - r * .6, y - r * (.38 + s * .12)); c.lineTo(x - r * .18, y - r * (.38 - s * .12)); c.moveTo(x + r * .6, y - r * (.38 + s * .12)); c.lineTo(x + r * .18, y - r * (.38 - s * .12)); }
  c.stroke(); c.beginPath();
  if (mood === 1) c.arc(x, y + r * .22, r * .3, .1 * Math.PI, .9 * Math.PI); else if (mood === 3) c.arc(x, y + r * .52, r * .22, 1.15 * Math.PI, 1.85 * Math.PI);
  else if (mood === 2) c.ellipse(x, y + r * .42, r * .13, r * .18, 0, 0, 6.283); else if (mood === 4) { c.moveTo(x - r * .3, y + r * .42); c.lineTo(x + r * .3, y + r * .42); } else c.arc(x, y + r * .26, r * .18, .15 * Math.PI, .85 * Math.PI);
  c.stroke();
};
function drawBoss(c, x, fy, s, o, sk) {
  const B = sk.boss, k = B.kind, sw = Math.sin((o.walk || 0) * 11) * 7 * (o.moving ? 1 : 0), suit = o.dep ? B.dep : B.suit;
  c.save(); c.translate(x, fy); c.scale(s, s);
  c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(0, 0, 24, 5, 0, 0, 6.283); c.fill();
  c.fillStyle = "#1c2236"; c.fillRect(-14 + sw, -34, 11, 34); c.fillRect(3 - sw, -34, 11, 34);
  c.fillStyle = suit; rr(c, -22, -82, 44, 54, 10); c.fill();
  if (k === "barista") { c.fillStyle = "#f4efe6"; rr(c, -17, -66, 34, 38, 8); c.fill(); c.fillStyle = "#b07a4a"; c.fillRect(-9, -62, 18, 5); }
  else if (k === "alien") { c.fillStyle = "#cfd8ee"; c.fillRect(-4, -80, 8, 52); c.fillStyle = "#7cf0ff"; c.fillRect(-12, -62, 24, 4); }
  else { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-6, -82); c.lineTo(6, -82); c.lineTo(0, -66); c.closePath(); c.fill(); c.fillStyle = B.tie; c.beginPath(); c.moveTo(-3, -78); c.lineTo(3, -78); c.lineTo(5, -52); c.lineTo(0, -46); c.lineTo(-5, -52); c.closePath(); c.fill(); }
  c.fillStyle = suit; c.save(); c.translate(-22, -76); c.rotate(.12 + sw * .01); rr(c, -9, 0, 11, 38, 5); c.fill(); c.restore(); c.save(); c.translate(22, -76); c.rotate(-.12 - sw * .01); rr(c, -2, 0, 11, 38, 5); c.fill(); c.restore();
  if (o.dep) { c.fillStyle = "#ffd24a"; c.fillRect(8, -74, 10, 7); }
  const hy = -98 - (o.look ? 2 : 0); c.fillStyle = B.skin; c.beginPath(); c.arc(0, hy, 18, 0, 6.283); c.fill();
  c.fillStyle = B.hair; c.beginPath(); c.arc(0, hy - 2, 18.5, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  if (k === "alien") { c.strokeStyle = B.hair; c.lineWidth = 3; c.beginPath(); c.moveTo(0, hy - 17); c.lineTo(0, hy - 30); c.stroke(); c.fillStyle = "#ff5ad0"; c.beginPath(); c.arc(0, hy - 31, 4.5, 0, 6.283); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(0, hy, 11, 8, 0, 0, 6.283); c.fill(); c.fillStyle = "#101030"; c.beginPath(); c.arc(0, hy + (o.look ? 3 : 0), 5, 0, 6.283); c.fill(); }
  else { FACEM(c, 0, hy + 1, 18, o.look ? 4 : 0); if (k === "barista") { c.fillStyle = "#f4efe6"; rr(c, -16, hy - 24, 32, 11, 5); c.fill(); }
    else if (!o.dep) { c.strokeStyle = "#1c2236"; c.lineWidth = 2; c.beginPath(); c.arc(-7, hy + 1, 5, 0, 6.283); c.arc(7, hy + 1, 5, 0, 6.283); c.moveTo(-2, hy + 1); c.lineTo(2, hy + 1); c.stroke(); } }
  c.restore();
}
function drawPerson(c, x, y, r, P, mood) {   /* người ngồi sau bàn: đầu + vai */
  c.fillStyle = P.shirt; c.beginPath(); c.ellipse(x, y + r * 1.5, r * 1.35, r * 1.1, 0, Math.PI, 6.283); c.fill();
  c.fillStyle = P.skin; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.fillStyle = P.hair; c.beginPath(); c.arc(x, y - r * .1, r * 1.04, Math.PI * 1.05, Math.PI * 1.95); c.fill();
  FACEM(c, x, y + r * .08, r, mood);
  if (mood === 2) { c.fillStyle = "#9fe4ff"; c.beginPath(); c.moveTo(x + r * 1.05, y - r * .5); c.quadraticCurveTo(x + r * 1.25, y - r * .1, x + r * 1.05, y); c.quadraticCurveTo(x + r * .85, y - r * .1, x + r * 1.05, y - r * .5); c.fill(); }
}
function bubble(c, x, y, txt, fg, bg) {
  c.font = "800 13px Inter,system-ui,sans-serif"; const w = c.measureText(txt).width + 18; rr(c, x - w / 2, y - 14, w, 26, 13); c.fillStyle = bg || "#fff"; c.fill();
  c.beginPath(); c.moveTo(x - 5, y + 11); c.lineTo(x + 3, y + 11); c.lineTo(x - 1, y + 18); c.fill(); TXT(c, txt, x, y + 4, 13, fg || "#222");
}
const hash2 = (a, b) => ((Math.imul(a * 374761393 + b * 668265263, 1274126177) >>> 8) % 1000) / 1000;
function drawWork(c, r, tm, sk) {
  c.fillStyle = sk.xl[1]; c.fillRect(r.x, r.y, r.w, r.h); c.fillStyle = sk.xl[0]; c.fillRect(r.x, r.y, r.w, 18); TXT(c, "📊 Bao_cao_Q4.xlsx", r.x + 8, r.y + 13, 11, "#fff", "left");
  const cw = r.w / 5, rh = (r.h - 26) / 6, f = Math.floor(tm * 1.2);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const x = r.x + j * cw, y = r.y + 20 + i * rh; c.strokeStyle = sk.xl[2]; c.lineWidth = 1; c.strokeRect(x, y, cw, rh);
    if (i === 0 || j === 0) { c.fillStyle = sk.xl[2]; c.fillRect(x + 1, y + 1, cw - 2, rh - 2); }
    else TXT(c, String(Math.round(hash2(i * 7 + j, f + (i + j) % 2 * 3) * 900 + 40)), x + cw - 6, y + rh * .68, Math.min(12, rh * .6), "#2a4a38", "right"); }
  c.fillStyle = "#1f7a45"; for (let j = 0; j < 4; j++) { const hh = 10 + hash2(j, Math.floor(tm * .6)) * 26; c.fillRect(r.x + r.w - 54 + j * 11, r.y + r.h - 6 - hh, 8, hh); }
}
function drawSlack(c, r, m, tm, sk) {
  const a = ACT[m.act]; c.fillStyle = grad(c, r.y, r.y + r.h, a[5], "#1a1030"); c.fillRect(r.x, r.y, r.w, r.h);
  c.fillStyle = "rgba(255,255,255,.12)"; for (let i = 0; i < 4; i++) c.fillRect(r.x + 10, r.y + 10 + i * 12, r.w * (.3 + i * .12), 6);
  const bob = Math.sin(tm * 5) * 4, fs = Math.min(r.h * .5, r.w * .4); c.font = fs + "px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(a[0], r.x + r.w / 2, r.y + r.h * .46 + bob); c.textBaseline = "alphabetic";
  TXT(c, L2([a[1], a[2]]), r.x + r.w / 2, r.y + r.h - 10, 13, "#fff");
  if (m.ms === 2) { const mu = mult(m.st); c.fillStyle = "rgba(0,0,0,.35)"; rr(c, r.x + r.w - 58, r.y + 6, 52, 22, 11); c.fill(); TXT(c, "×" + mu.toFixed(1), r.x + r.w - 32, r.y + 22, 14, "#ffd24a");
    c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(r.x, r.y + r.h - 4, r.w, 4); c.fillStyle = "#7dffb0"; c.fillRect(r.x, r.y + r.h - 4, r.w * clamp01(m.st / 4), 4); }
}
function drawMonitor(c, r, m, tm, sk) {
  rr(c, r.x - 7, r.y - 7, r.w + 14, r.h + 14, 12); c.fillStyle = sk.bezel; c.fill(); c.fillStyle = "#000"; c.fillRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2);
  c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
  if (m.ms === 0 || m.ms === 1) { drawWork(c, r, tm, sk); if (m.ms === 1) { c.fillStyle = "rgba(255,255,255," + (.25 + .2 * Math.sin(tm * 40)) + ")"; c.fillRect(r.x, r.y, r.w, r.h); } }
  else { drawSlack(c, r, m, tm, sk);
    if (m.ms === 3) { const f = 1 - clamp01(m.r / m.rT); c.fillStyle = "rgba(10,10,30,.45)"; c.fillRect(r.x, r.y, r.w, r.h); c.fillStyle = "#ffc928"; c.fillRect(r.x, r.y + r.h / 2 - 7, r.w * f, 14); TXT(c, "…", r.x + r.w / 2, r.y + r.h / 2 + 5, 14, "#222"); } }
  c.fillStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x + r.w * .5, r.y); c.lineTo(r.x + r.w * .2, r.y + r.h); c.lineTo(r.x, r.y + r.h); c.fill(); c.restore();
  c.fillStyle = sk.bezel; c.fillRect(r.x + r.w / 2 - 14, r.y + r.h + 7, 28, 14); c.fillRect(r.x + r.w / 2 - 36, r.y + r.h + 18, 72, 6);
}
