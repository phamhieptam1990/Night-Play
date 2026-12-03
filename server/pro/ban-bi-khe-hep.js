"use strict";
/* Mã BẢN TRẢ PHÍ của game Bắn Bi Qua Khe Hẹp (Cozy Play): 3 loại riêng (Đua giờ, Khép nhanh, Khe lắc) và 3 giao diện đổi HẲN nền + tường + khe + viên bi + ná + hiệu ứng:
   Tường Thành (gạch đá, bi là viên đạn sắt, lá cờ + bồ câu bay), Tường Băng (khối băng trong suốt, bi là cầu tuyết, tuyết rơi), Cổng Sao (không gian, tường neon, bi là hành tinh phát sáng, sao băng).
   Chỉ giao cho người có Night Pass qua GET /api/pro/ban-bi-khe-hep.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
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
    castle: { h: 20, deco: ["🏰", "⚔️", "🛡️", "🕊️"], hero: "🏰🛡️", cg: ["#c9a86a", "#2a1f14"],
      top: "#7a6a58", bot: "#d8c8a8", floorA: "#6a5a45", floorB: "#3a2f22", wallA: "#a9a29a", wallB: "#6e6862", rim: "#e8c25a", ballA: "#c8ccd2", ballB: "#3a3f48", band: "#4a2c12", post: "#5a3a1a", wallStyle: "brick",
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#2a2438" : "#9ec8e8", dk ? "#4a3f52" : "#efe0c0"); c.fillStyle = dk ? "#2e2a3a" : "#b9a98a"; for (const x of [20, 300]) { c.fillRect(x, 70, 40, 100); for (let k = 0; k < 3; k++) c.fillRect(x + k * 15, 58, 10, 14); }
        c.fillStyle = "#c0392b"; c.beginPath(); c.moveTo(40, 40); c.lineTo(40 + 22 + Math.sin(tm * 3) * 3, 48); c.lineTo(40, 56); c.fill(); c.fillStyle = "#5a4a3a"; c.fillRect(39, 38, 2, 34); },
      fx(c, w, h, tm) { const k = (tm * .12) % 1, x = -20 + k * (w + 40), y = 120 + Math.sin(tm * 3) * 8; c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 6, y); c.quadraticCurveTo(x - 2, y - 6 + Math.sin(tm * 14) * 3, x, y); c.quadraticCurveTo(x + 2, y - 6 - Math.sin(tm * 14) * 3, x + 6, y); c.stroke(); },
      css: "canvas#cv{border-radius:3cqw}" },
    ice: { h: 195, deco: ["❄️", "⛄", "🧊", "🐧"], hero: "❄️🧊", cg: ["#8fe0ff", "#0c2a55"],
      top: "#bfe9ff", bot: "#f2fbff", floorA: "#e6f6ff", floorB: "#9fd4f0", wallA: "#e8f8ff", wallB: "#8ecbee", rim: "#59c8ff", ballA: "#ffffff", ballB: "#a8d4f2", band: "#2f7fb8", post: "#5a9ac8", wallStyle: "ice", glow: "#59c8ff",
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#12305a" : "#bfe9ff", dk ? "#2a5a8a" : "#f2fbff"); c.fillStyle = dk ? "#3a6a9a" : "#ffffff"; c.beginPath(); c.moveTo(0, 150); c.lineTo(60, 80); c.lineTo(120, 150); c.lineTo(190, 60); c.lineTo(260, 150); c.lineTo(320, 90); c.lineTo(360, 150); c.fill(); },
      fx(c, w, h, tm) { const r = rnd(5); c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 30; i++) { const x = (r() * w + Math.sin(tm + i) * 14 + w) % w, y = (r() * h + tm * (18 + i % 5 * 5)) % h; c.beginPath(); c.arc(x, y, 1.4 + (i % 3) * .6, 0, 6.283); c.fill(); } },
      css: "canvas#cv{border-radius:3cqw}" },
    neon: { h: 268, deco: ["🌌", "🚀", "🪐", "🌟"], hero: "🌌🚀", cg: ["#6a4cff", "#07061c"],
      top: "#0d0f33", bot: "#04041a", floorA: "#1b2152", floorB: "#0d1030", wallA: "#1a1f5a", wallB: "#0d1030", rim: "#59d8ff", ballA: "#ffe2ff", ballB: "#9a45ff", band: "#59d8ff", post: "#2a3380", wallStyle: "neon", glow: "#b07bff",
      bg(c, w, h, tm) { grad(c, h, "#0d0f33", "#04041a"); const g = c.createRadialGradient(260, 100, 5, 260, 100, 150); g.addColorStop(0, "rgba(154,69,255,.35)"); g.addColorStop(1, "rgba(154,69,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(255,255,255,.75)"; const r = rnd(3); for (let i = 0; i < 44; i++) c.fillRect(r() * w, r() * h, 1.5, 1.5); },
      fx(c, w, h, tm) { const k = (tm * .35) % 1, x = -40 + k * (w + 80), y = 30 + k * 150; c.strokeStyle = "rgba(255,255,255," + (1 - Math.abs(k - .5) * 1.6) + ")"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 36, y - 18); c.stroke(); },
      css: "canvas#cv{border-radius:3cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
