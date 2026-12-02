"use strict";
/* Mã BẢN TRẢ PHÍ của game Bi Phủ Hết Mê Cung (Cozy Play): 3 loại riêng (Đua giờ, Ít nước, Sương mù) và 3 giao diện đổi HẲN sàn + đá chặn + màu tô + viên bi + nền + hiệu ứng:
   Sân Băng (sàn băng nứt, tô bằng vệt xanh băng, bi là cầu tuyết, tuyết rơi), Hầm Dung Nham (đá phát sáng cam, tô vệt dung nham, tàn lửa bay), Mê Cung Sao (lưới vũ trụ, đá neon, tô vệt tím sao, bi là hành tinh, sao băng).
   Chỉ giao cho người có Night Pass qua GET /api/pro/bi-phu-het-me-cung.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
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
    ice: { h: 200, deco: ["❄️", "🐧", "🧊", "⛄"], hero: "❄️🧊", cg: ["#9fdcff", "#0b2c4a"],
      floorA: "#e3f6ff", floorB: "#cdeaf8", wall: "#4f9fd2", wallHi: "#f2fbff", wallSh: "rgba(20,60,100,.35)", glow: "", marbleA: "#ffffff", marbleB: "#8fb4de", paint: "rgba(70,170,255,.6)", star: "#ffd24a",
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#0c2a44" : "#bfe6fa", dk ? "#061726" : "#e9f7ff"); c.fillStyle = "rgba(255,255,255,.5)"; const r = rnd(5); for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 2, 0, 6.283); c.fill(); } },
      fl(c, D, g) { const r = rnd(21); c.strokeStyle = "rgba(90,160,210,.35)"; c.lineWidth = 1.4; for (let i = 0; i < D.gw * D.gh * .5; i++) { const x = g.x0 + r() * D.gw * g.cs, y = g.y0 + r() * D.gh * g.cs; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * g.cs * .7, y + (r() - .5) * g.cs * .7); c.lineTo(x + (r() - .5) * g.cs, y + (r() - .5) * g.cs); c.stroke(); } },
      fx(c, w, h, tm) { c.fillStyle = "rgba(255,255,255,.85)"; const r = rnd(8); for (let i = 0; i < 24; i++) { const x = (r() * w + Math.sin(tm + i) * 14 + w) % w, y = (r() * h + tm * (18 + i % 5 * 6)) % h; c.beginPath(); c.arc(x, y, 1.5 + (i % 3) * .6, 0, 6.283); c.fill(); } },
      css: "canvas#cv{border-radius:3cqw}" },
    lava: { h: 16, deco: ["🔥", "🌋", "💎", "🐲"], hero: "🔥🌋", cg: ["#ff8a3d", "#2a0a06"],
      floorA: "#3b2421", floorB: "#2f1b19", wall: "#ff7a2f", wallHi: "#ffd89a", wallSh: "rgba(0,0,0,.5)", glow: "#ff5a1a", marbleA: "#fff0b0", marbleB: "#e8451e", paint: "rgba(255,110,30,.62)", star: "#ffe14a",
      bg(c, w, h, tm, dk) { grad(c, h, "#1a0806", "#4a1608"); const g = c.createRadialGradient(w / 2, h, 10, w / 2, h, h * .8); g.addColorStop(0, "rgba(255,110,30,.45)"); g.addColorStop(1, "rgba(255,110,30,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); },
      fl(c, D, g, tm) { const r = rnd(33); c.strokeStyle = "rgba(255,120,40," + (.35 + .2 * Math.sin(tm * 2)) + ")"; c.lineWidth = 1.6; for (let i = 0; i < D.gw * D.gh * .5; i++) { const x = g.x0 + r() * D.gw * g.cs, y = g.y0 + r() * D.gh * g.cs; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * g.cs * .9, y + (r() - .5) * g.cs * .9); c.stroke(); } },
      fx(c, w, h, tm) { const r = rnd(4); for (let i = 0; i < 22; i++) { const x = (r() * w + Math.sin(tm * 1.5 + i) * 10 + w) % w, y = h - ((r() * h + tm * (20 + i % 4 * 10)) % h); c.globalAlpha = .4 + .6 * Math.abs(Math.sin(tm * 2 + i)); c.fillStyle = i % 2 ? "#ffb347" : "#ff5a1a"; c.beginPath(); c.arc(x, y, 1.6, 0, 6.283); c.fill(); } c.globalAlpha = 1; },
      css: "canvas#cv{border-radius:3cqw}" },
    space: { h: 268, deco: ["🪐", "🌟", "🚀", "🌙"], hero: "🪐🚀", cg: ["#6a4cff", "#07061c"],
      floorA: "#1b2152", floorB: "#151a44", wall: "#59d8ff", wallHi: "#ffffff", wallSh: "rgba(0,0,0,.45)", glow: "#2fc4ff", marbleA: "#ffe2ff", marbleB: "#9a45ff", paint: "rgba(170,100,255,.55)", star: "#fff36b",
      bg(c, w, h, tm, dk) { grad(c, h, "#0d0f33", "#04041a"); c.fillStyle = "rgba(255,255,255,.75)"; const r = rnd(3); for (let i = 0; i < 40; i++) c.fillRect(r() * w, r() * h, 1.5, 1.5); },
      fl(c, D, g) { c.strokeStyle = "rgba(120,180,255,.16)"; c.lineWidth = 1; for (let x = 0; x <= D.gw; x++) { c.beginPath(); c.moveTo(g.x0 + x * g.cs, g.y0); c.lineTo(g.x0 + x * g.cs, g.y0 + D.gh * g.cs); c.stroke(); } for (let y = 0; y <= D.gh; y++) { c.beginPath(); c.moveTo(g.x0, g.y0 + y * g.cs); c.lineTo(g.x0 + D.gw * g.cs, g.y0 + y * g.cs); c.stroke(); } },
      fx(c, w, h, tm) { const k = (tm * .35) % 1, x = -40 + k * (w + 80), y = 40 + k * 170; c.strokeStyle = "rgba(255,255,255," + (1 - Math.abs(k - .5) * 1.6) + ")"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 36, y - 18); c.stroke(); },
      css: "canvas#cv{border-radius:3cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
