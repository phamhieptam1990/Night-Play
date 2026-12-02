"use strict";
/* Mã BẢN TRẢ PHÍ của game Giữ Chấm Trong Đường Hẹp (Cozy Play): 3 loại riêng (Đua giờ, Thành khép mở, Đường tối) và 3 giao diện đổi HẲN đường + thành + chấm + nền + hiệu ứng:
   Ống Thuỷ Tinh (ống kính trong suốt, bọt khí nổi), Ray Neon (ray phát sáng + tà vẹt, nền đêm thành phố), Dây Điện (lõi cáp tối, thành đồng, tia điện nháy, bo mạch).
   Chỉ giao cho người có Night Pass qua GET /api/pro/giu-cham.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
function main(PF, OPTS) {
  "use strict";
  PF.types = [true, true, true, true];
  const v = (h) => ({
    vl: { "--pbg": "linear-gradient(hsl(" + h + " 75% 90%),hsl(" + h + " 60% 97%))", "--panel": "#ffffff", "--ink": "hsl(" + h + " 45% 14%)", "--muted": "hsl(" + h + " 20% 40%)", "--accent": "hsl(" + h + " 85% 32%)", "--on": "#ffffff", "--line": "hsl(" + h + " 40% 80%)", "--field": "hsl(" + h + " 70% 95%)", "--field2": "hsl(" + h + " 55% 86%)" },
    vd: { "--pbg": "linear-gradient(hsl(" + h + " 45% 17%),hsl(" + h + " 55% 7%))", "--panel": "hsl(" + h + " 32% 22%)", "--ink": "#ffffff", "--muted": "hsl(" + h + " 25% 72%)", "--accent": "hsl(" + h + " 95% 62%)", "--on": "hsl(" + h + " 60% 10%)", "--line": "hsl(" + h + " 30% 34%)", "--field": "hsl(" + h + " 35% 15%)", "--field2": "hsl(" + h + " 40% 24%)" }
  });
  const grad = (c, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1e4, h); };
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const S = {
    tube: { h: 190, deco: ["🧪", "🫧", "💧", "🔬"], hero: "🧪🫧", cg: ["#7fe3ff", "#06304a"], style: "tube",
      floor: "rgba(190,240,255,.55)", wall: "#6ec9ee", wallHi: "#ffffff", glow: "", dotA: "#ffffff", dotB: "#1fa5e8", goal: "#e8fbff", star: "#ffe066", obs: "#e0457b",
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#0a3350" : "#b8ecff", dk ? "#041a2c" : "#e6f8ff"); c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1; for (let x = 0; x < w; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } },
      fx(c, w, h, tm) { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.4; const r = rnd(9); for (let i = 0; i < 22; i++) { const x = (r() * w + Math.sin(tm * 1.4 + i) * 8 + w) % w, y = h - ((r() * h + tm * (16 + i % 5 * 7)) % h), rr = 2 + (i % 3) * 1.4; c.beginPath(); c.arc(x, y, rr, 0, 6.283); c.stroke(); } },
      css: "canvas#cv{border-radius:3cqw}" },
    rail: { h: 300, deco: ["🚄", "✨", "🌃", "🔷"], hero: "🚄✨", cg: ["#ff4fd8", "#0a0630"], style: "rail",
      floor: "#120d3a", wall: "#ff4fd8", wallHi: "#ffe3fb", glow: "#ff4fd8", dotA: "#ffffff", dotB: "#38f0ff", goal: "#7dffd9", star: "#fff36b", obs: "#ff9f1a",
      bg(c, w, h, tm, dk) { grad(c, h, "#0b0830", "#03020f"); c.fillStyle = "rgba(120,100,255,.5)"; const r = rnd(7); for (let i = 0; i < 44; i++) c.fillRect(r() * w, r() * h, 1.6, 1.6); c.strokeStyle = "rgba(90,70,220,.25)"; c.lineWidth = 1; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, h * .62 + i * 24); c.lineTo(w, h * .62 + i * 24); c.stroke(); } },
      fx(c, w, h, tm) { c.strokeStyle = "rgba(56,240,255,.6)"; c.lineWidth = 2; c.lineCap = "round"; const k = (tm * .4) % 1, y = k * h; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.globalAlpha = .08; c.stroke(); c.globalAlpha = 1; },
      css: "canvas#cv{border-radius:3cqw}" },
    wire: { h: 40, deco: ["⚡", "🔌", "💡", "🔋"], hero: "⚡🔌", cg: ["#ffb347", "#1a1206"], style: "wire",
      floor: "#1d2230", wall: "#e08a3c", wallHi: "#ffd9a0", glow: "#ffa040", dotA: "#fffbd0", dotB: "#ffd21a", goal: "#7dffb0", star: "#7ad7ff", obs: "#ff3d3d",
      bg(c, w, h, tm, dk) { grad(c, h, "#0f2a1c", "#06140e"); c.strokeStyle = "rgba(90,220,140,.16)"; c.lineWidth = 2; const r = rnd(11); for (let i = 0; i < 16; i++) { let x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - .5) * 90; c.lineTo(x, y); y += (r() - .5) * 90; c.lineTo(x, y); } c.stroke(); } c.fillStyle = "rgba(255,200,90,.25)"; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(r() * w, r() * h, 2.4, 0, 6.283); c.fill(); } },
      fx(c, w, h, tm, dk, D) { const r = rnd(1 + Math.floor(tm * 7)); c.strokeStyle = "rgba(255,230,120,.8)"; c.lineWidth = 1.6; for (let i = 0; i < 2; i++) { if (r() < .5) continue; let x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - .5) * 26; y += (r() - .5) * 26; c.lineTo(x, y); } c.stroke(); } if (D && D.flash > 0) { c.strokeStyle = "rgba(255,255,200," + D.flash + ")"; c.lineWidth = 3; c.beginPath(); c.moveTo(D.dx, D.dy); for (let j = 0; j < 6; j++) c.lineTo(D.dx + (r() - .5) * 60, D.dy + (r() - .5) * 60); c.stroke(); } },
      css: "canvas#cv{border-radius:3cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
