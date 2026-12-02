"use strict";
/* Mã BẢN TRẢ PHÍ của game Thổi Bóng Bay Sắp Nổ (Cozy Play): 3 loại riêng (Đua giờ, Bóng giả, Gió thổi) và 3 giao diện đổi HẲN nền + kiểu bóng + bơm + hiệu ứng:
   Tiệc Sinh Nhật (cờ đuôi nheo, bóng bay bóng loáng, giấy confetti rơi), Đại Dương Bóng Nước (bóng là bong bóng nước trong suốt, tia nắng, cá bơi), Vũ Trụ (bóng là hành tinh có vành đai phát sáng, sao băng).
   Chỉ giao cho người có Night Pass qua GET /api/pro/thoi-bong.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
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
    party: { h: 320, deco: ["🎂", "🎉", "🎁", "🎈"], hero: "🎂🎉", cg: ["#ff6fa8", "#4a1a7a"], style: "balloon", ink: "#ffffff", string: "#ffe9f6", pad: ["#ffb23d", "#e0561a"],
      pal: [["#ffd0e6", "#ff4fa3", "#b0145f"], ["#fff2a0", "#ffc400", "#b87c00"], ["#b8fff0", "#17d1b0", "#0a7a68"], ["#e4ccff", "#a050ff", "#5a1fa8"], ["#ffd2b0", "#ff7a2a", "#b04000"], ["#cfe6ff", "#3a8cff", "#1348b0"]],
      bg(c, w, h, tm, dk) { grad(c, h, "#3a1860", "#7a2a78"); const cols = ["#ff4fa3", "#ffc400", "#17d1b0", "#a050ff", "#3a8cff"]; c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(w / 2, 52, w, 8); c.stroke();
        for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, x = t * w, y = 8 + 44 * 2 * t * (1 - t) + 2; c.fillStyle = cols[i % 5]; c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x + 14, y); c.lineTo(x, y + 30); c.closePath(); c.fill(); }
        c.fillStyle = "rgba(255,255,255,.12)"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(60 + i * 56, h - 10, 44, Math.PI, 6.283); c.fill(); } },
      fx(c, w, h, tm) { const r = rnd(11), cols = ["#ff4fa3", "#ffc400", "#17d1b0", "#a050ff", "#3a8cff"]; for (let i = 0; i < 30; i++) { const x = (r() * w + Math.sin(tm * 1.4 + i) * 12 + w) % w, y = (r() * h + tm * (30 + i % 5 * 14)) % h; c.save(); c.translate(x, y); c.rotate(tm * 3 + i); c.fillStyle = cols[i % 5]; c.globalAlpha = .85; c.fillRect(-3, -1.6, 6, 3.2); c.restore(); } },
      css: "canvas#cv{border-radius:3cqw}" },
    ocean: { h: 200, deco: ["🫧", "🐠", "🐙", "🐚"], hero: "🫧🐠", cg: ["#2fd0ff", "#06284a"], style: "bubble", ink: "#ffffff", string: "#bfeaff", pad: ["#2fd0ff", "#0a6aa8"],
      pal: [["#d8fbff", "#43d6ee", "#0a7fa0"], ["#ffe0f0", "#ff7ab8", "#b02a6a"], ["#fff6c0", "#ffd84a", "#b08a00"], ["#d6ffe4", "#4be0a0", "#0a8a58"], ["#e6dcff", "#9a8cff", "#4a3cb8"], ["#ffe6d0", "#ff9a5a", "#b04a10"]],
      bg(c, w, h, tm, dk) { grad(c, h, "#0e5a9a", "#03183a"); c.save(); c.globalAlpha = .13; c.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { const x = 40 + i * 95 + Math.sin(tm * .4 + i) * 14; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 50, 0); c.lineTo(x + 20, h); c.lineTo(x - 50, h); c.closePath(); c.fill(); } c.restore();
        c.fillStyle = "#0a8a58"; for (let i = 0; i < 7; i++) { const x = 20 + i * 52, s = Math.sin(tm * 1.3 + i) * 7; c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + s, h - 40, x - s, h - 70 - (i % 3) * 14); c.quadraticCurveTo(x + 10 + s, h - 40, x + 10, h); c.fill(); } },
      fx(c, w, h, tm) { const r = rnd(7); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.5; for (let i = 0; i < 22; i++) { const x = (r() * w + Math.sin(tm + i) * 8 + w) % w, y = h - ((r() * h + tm * (24 + i % 5 * 9)) % h); c.beginPath(); c.arc(x, y, 2 + (i % 4) * 1.5, 0, 6.283); c.stroke(); }
        const k = (tm * .12) % 1, fx = -40 + k * (w + 80), fy = 150 + Math.sin(tm * 2) * 10; c.fillStyle = "rgba(255,190,90,.8)"; c.beginPath(); c.ellipse(fx, fy, 16, 8, 0, 0, 6.283); c.fill(); c.beginPath(); c.moveTo(fx - 14, fy); c.lineTo(fx - 26, fy - 8); c.lineTo(fx - 26, fy + 8); c.fill(); },
      css: "canvas#cv{border-radius:3cqw}" },
    space: { h: 268, deco: ["🪐", "🌟", "🚀", "🌙"], hero: "🪐🚀", cg: ["#6a4cff", "#07061c"], style: "planet", glow: true, ink: "#ffffff", string: "#b9a8ff", pad: ["#8a5cff", "#3a1fa0"],
      pal: [["#ffe2ff", "#ff5ad0", "#8a1a78"], ["#c8f4ff", "#2fc4ff", "#0a5a8a"], ["#fffbb0", "#ffd84a", "#a07a00"], ["#c8ffd8", "#3ce08a", "#0a7a44"], ["#e0d0ff", "#9a5cff", "#4a1fa8"], ["#ffd8b8", "#ff8a3a", "#a04000"]],
      bg(c, w, h, tm, dk) { grad(c, h, "#0d0f33", "#04041a"); const g = c.createRadialGradient(260, 120, 10, 260, 120, 190); g.addColorStop(0, "rgba(150,80,255,.4)"); g.addColorStop(1, "rgba(150,80,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(255,255,255,.8)"; const r = rnd(3); for (let i = 0; i < 46; i++) c.fillRect(r() * w, r() * h, 1.5 + (i % 3) * .6, 1.5 + (i % 3) * .6); },
      fx(c, w, h, tm) { const k = (tm * .3) % 1, x = -40 + k * (w + 80), y = 60 + k * 190; c.strokeStyle = "rgba(255,255,255," + (1 - Math.abs(k - .5) * 1.6) + ")"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 40, y - 20); c.stroke(); },
      css: "canvas#cv{border-radius:3cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
