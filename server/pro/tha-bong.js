"use strict";
/* Mã BẢN TRẢ PHÍ của game Thả Bóng Vào Lỗ (Cozy Play): 3 loại riêng (Đua giờ, Bóng xoáy, Lỗ nhấp nháy) và 3 giao diện đổi HẲN nền + sàn + lỗ + thanh chắn + quả bóng + hiệu ứng:
   Máy Gắp (hội trò chơi tím hồng, bóng là trứng đồ chơi, thanh kẹo sọc, đèn nhấp nháy), Sân Golf (đồi cỏ, bóng golf có vân, lỗ có cờ, thanh là khúc gỗ), Thiên Hà (không gian, bóng hành tinh phát sáng, lỗ đen, thanh neon, sao băng).
   Chỉ giao cho người có Night Pass qua GET /api/pro/tha-bong.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
function main(PF, OPTS) {
  "use strict";
  PF.types = [true, true, true, true];
  const v = (h) => ({
    vl: { "--pbg": "linear-gradient(hsl(" + h + " 75% 90%),hsl(" + h + " 60% 97%))", "--panel": "#ffffff", "--ink": "hsl(" + h + " 45% 14%)", "--muted": "hsl(" + h + " 20% 40%)", "--accent": "hsl(" + h + " 85% 36%)", "--on": "#ffffff", "--line": "hsl(" + h + " 40% 80%)", "--field": "hsl(" + h + " 70% 95%)", "--field2": "hsl(" + h + " 55% 86%)" },
    vd: { "--pbg": "linear-gradient(hsl(" + h + " 45% 17%),hsl(" + h + " 55% 7%))", "--panel": "hsl(" + h + " 32% 22%)", "--ink": "#ffffff", "--muted": "hsl(" + h + " 25% 72%)", "--accent": "hsl(" + h + " 95% 62%)", "--on": "hsl(" + h + " 60% 10%)", "--line": "hsl(" + h + " 30% 34%)", "--field": "hsl(" + h + " 35% 15%)", "--field2": "hsl(" + h + " 40% 24%)" }
  });
  const grad = (c, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1e4, h); };
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const S = {
    claw: { h: 300, deco: ["🧸", "🎪", "🎀", "⭐"], hero: "🧸🎪", cg: ["#ff6fb5", "#2a0d4a"],
      top: "#3a1a6a", bot: "#7a2f9a", floorA: "#4a1f7a", floorB: "#2a0d4a", floorTop: "#ffcf4a", holeIn: "#12041f", holeRim: "#ff8fd0", gold: "#ffe14a", ballA: "#ffffff", ballB: "#ff4fa3", barA: "#ff8fd0", barB: "#d6407f", barStyle: "candy", rail: "#ffcf4a", glow: "#ff6fb5",
      bg(c, w, h, tm) { grad(c, h, "#2e1060", "#8a2fa0"); c.fillStyle = "rgba(255,255,255,.07)"; for (let i = -2; i < 12; i++) { c.beginPath(); c.moveTo(i * 40 + (tm * 8) % 40, 0); c.lineTo(i * 40 + 20 + (tm * 8) % 40, 0); c.lineTo(i * 40 + 90 + (tm * 8) % 40, h); c.lineTo(i * 40 + 70 + (tm * 8) % 40, h); c.fill(); }
        for (let i = 0; i < 12; i++) { c.fillStyle = (Math.floor(tm * 2) + i) % 2 ? "#ffe14a" : "#ff6fb5"; c.beginPath(); c.arc(16 + i * 29.5, 20, 4, 0, 6.283); c.fill(); } },
      fx(c, w, h, tm) { const r = rnd(7); for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * h, a = .3 + .7 * Math.abs(Math.sin(tm * 2 + i)); c.globalAlpha = a; c.fillStyle = "#fff4b0"; c.fillRect(x - 1, y - 4, 2, 8); c.fillRect(x - 4, y - 1, 8, 2); } c.globalAlpha = 1; },
      css: "canvas#cv{border-radius:3cqw}" },
    golf: { h: 130, deco: ["⛳", "🏌️", "🌳", "🐦"], hero: "⛳🏌️", cg: ["#6fd25a", "#0f3a1a"],
      top: "#7fd0ff", bot: "#d8f6c8", floorA: "#3f9d3a", floorB: "#256a24", floorTop: "#8be66a", holeIn: "#0d1a0a", holeRim: "#f2f2f2", gold: "#ffd24a", ballA: "#ffffff", ballB: "#cfd8e0", barA: "#b5803f", barB: "#7a4e22", barStyle: "log", rail: "#6a5a3a", flag: 1, dimples: 1,
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#12385a" : "#8fd8ff", dk ? "#1f5a3a" : "#d8f6c8"); c.fillStyle = dk ? "#1c5a30" : "#7ccf6a"; c.beginPath(); c.moveTo(0, 300); c.quadraticCurveTo(100, 230, 220, 290); c.quadraticCurveTo(300, 250, 360, 280); c.lineTo(360, 480); c.lineTo(0, 480); c.fill();
        c.fillStyle = dk ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.85)"; for (let i = 0; i < 2; i++) { const x = ((tm * (7 + i * 4) + i * 190) % (w + 100)) - 50; c.beginPath(); c.ellipse(x, 110 + i * 60, 30, 11, 0, 0, 6.283); c.fill(); } },
      fx(c, w, h, tm) { const r = rnd(11); c.fillStyle = "rgba(255,255,180,.8)"; for (let i = 0; i < 14; i++) { const x = (r() * w + Math.sin(tm + i) * 12 + w) % w, y = (r() * h + tm * 10) % h; c.beginPath(); c.arc(x, y, 1.6, 0, 6.283); c.fill(); } },
      css: "canvas#cv{border-radius:3cqw}" },
    space: { h: 268, deco: ["🌌", "🚀", "🪐", "🌟"], hero: "🌌🚀", cg: ["#6a4cff", "#07061c"],
      top: "#0d0f33", bot: "#04041a", floorA: "#1b2152", floorB: "#0d1030", floorTop: "#59d8ff", holeIn: "#000000", holeRim: "#b07bff", gold: "#fff36b", ballA: "#ffe2ff", ballB: "#9a45ff", barA: "#59d8ff", barB: "#2fa0ff", barStyle: "neon", rail: "#59d8ff", glow: "#2fc4ff",
      bg(c, w, h, tm) { grad(c, h, "#0d0f33", "#04041a"); const g = c.createRadialGradient(260, 140, 5, 260, 140, 160); g.addColorStop(0, "rgba(154,69,255,.35)"); g.addColorStop(1, "rgba(154,69,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(255,255,255,.75)"; const r = rnd(3); for (let i = 0; i < 44; i++) c.fillRect(r() * w, r() * h, 1.5, 1.5); },
      fx(c, w, h, tm) { const k = (tm * .35) % 1, x = -40 + k * (w + 80), y = 40 + k * 170; c.strokeStyle = "rgba(255,255,255," + (1 - Math.abs(k - .5) * 1.6) + ")"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 36, y - 18); c.stroke(); },
      css: "canvas#cv{border-radius:3cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
