"use strict";
/* Mã BẢN TRẢ PHÍ của game Chạm Theo Chiều Ngược (Cozy Play): 3 loại riêng (Đua giờ, Đảo luật, Nhiều đề) và 3 giao diện đổi HẲN hình ô + nền + màu đề + hiệu ứng:
   Phi Hành Gia (ô tròn như hành tinh, nền vũ trụ, sao băng), Robot Neon (ô cắt góc phát sáng, lưới neon, vạch quét), Rừng Xanh (ô hình lá trên nền gỗ, đom đóm bay).
   Chỉ giao cho người có Night Pass qua GET /api/pro/cham-nguoc.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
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
    astro: { h: 250, deco: ["🪐", "🌟", "🚀", "🌙"], hero: "🚀🪐", cg: ["#6a4cff", "#07061c"], face: ["🧑‍🚀", "🫨"], shape: "circle", glow: "1",
      padA: "#2a3280", padB: "#141a50", edge: "#59d8ff", idle: "rgba(160,220,255,.3)", opp: "#2fc4ff", same: "#ffb02e", okC: "#3de07a", badC: "#ff5a6a",
      bg(c, w, h, tm) { grad(c, h, "#0d0f33", "#04041a"); const r = rnd(3); for (let i = 0; i < 46; i++) { c.fillStyle = "rgba(255,255,255," + (.4 + .5 * Math.abs(Math.sin(tm * 1.5 + i))) + ")"; c.fillRect(r() * w, r() * h, 1.6, 1.6); }
        const g = c.createRadialGradient(300, 450, 4, 300, 450, 90); g.addColorStop(0, "#ff9a5a"); g.addColorStop(1, "#5a2a8a"); c.fillStyle = g; c.beginPath(); c.arc(300, 450, 60, 0, 6.283); c.fill(); },
      pd(c, r) { c.fillStyle = "rgba(255,255,255,.07)"; const m = Math.min(r.w, r.h); c.beginPath(); c.arc(r.x + r.w * .3, r.y + r.h * .3, m * .08, 0, 6.283); c.arc(r.x + r.w * .7, r.y + r.h * .72, m * .06, 0, 6.283); c.fill(); },
      fx(c, w, h, tm) { const k = (tm * .35) % 1, x = -40 + k * (w + 80), y = 80 + k * 200; c.strokeStyle = "rgba(255,255,255," + (1 - Math.abs(k - .5) * 1.6) + ")"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 36, y - 18); c.stroke(); },
      css: "canvas#cv{border-radius:3cqw}" },
    neon: { h: 305, deco: ["🤖", "⚡", "💾", "🔮"], hero: "🤖⚡", cg: ["#ff2fd1", "#10052a"], face: ["🤖", "👾"], shape: "bevel", glow: "1",
      padA: "#1a0b3a", padB: "#0e0522", edge: "#9a4cff", idle: "rgba(0,240,255,.35)", opp: "#00e5ff", same: "#ff2fd1", okC: "#39ff88", badC: "#ff3860",
      bg(c, w, h, tm) { grad(c, h, "#10052a", "#05020f"); c.strokeStyle = "rgba(154,76,255,.28)"; c.lineWidth = 1; const o = (tm * 20) % 30; for (let y = -30 + o; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x <= w; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } },
      pd(c, r) { c.strokeStyle = "rgba(0,240,255,.14)"; c.lineWidth = 1; for (let y = r.y + 8; y < r.y + r.h - 4; y += 8) { c.beginPath(); c.moveTo(r.x + 8, y); c.lineTo(r.x + r.w - 8, y); c.stroke(); } },
      fx(c, w, h, tm) { const y = (tm * 90) % (h + 40) - 20; const g = c.createLinearGradient(0, y - 18, 0, y + 18); g.addColorStop(0, "rgba(0,240,255,0)"); g.addColorStop(.5, "rgba(0,240,255,.18)"); g.addColorStop(1, "rgba(0,240,255,0)"); c.fillStyle = g; c.fillRect(0, y - 18, w, 36); },
      css: "canvas#cv{border-radius:1cqw}" },
    forest: { h: 135, deco: ["🌲", "🍄", "🦉", "🍃"], hero: "🌲🦉", cg: ["#4fae5a", "#0f3a1c"], face: ["🦉", "😵"], shape: "leaf", glow: "",
      padA: "#b9e08a", padB: "#6fb04a", edge: "#3b6b22", idle: "rgba(40,90,20,.3)", opp: "#1f8fd0", same: "#e8742a", okC: "#2fbf6a", badC: "#d9433a",
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#123a1a" : "#a7dc8c", dk ? "#0a2410" : "#5fa65a"); c.fillStyle = dk ? "rgba(0,0,0,.28)" : "rgba(30,80,30,.22)"; for (let i = 0; i < 7; i++) { const x = i * 58 - 10; c.beginPath(); c.moveTo(x, h); c.lineTo(x + 30, h - 120 - (i % 3) * 30); c.lineTo(x + 60, h); c.fill(); } },
      pd(c, r) { c.strokeStyle = "rgba(40,90,20,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(r.x + r.w * .2, r.y + r.h * .8); c.quadraticCurveTo(r.x + r.w * .5, r.y + r.h * .5, r.x + r.w * .85, r.y + r.h * .2); c.stroke(); },
      fx(c, w, h, tm) { const r = rnd(9); for (let i = 0; i < 16; i++) { const x = (r() * w + Math.sin(tm * .8 + i) * 18 + w) % w, y = (r() * h + Math.cos(tm * .6 + i) * 14 + h) % h; c.globalAlpha = .3 + .7 * Math.abs(Math.sin(tm * 2 + i)); c.fillStyle = "#fff59a"; c.beginPath(); c.arc(x, y, 2.2, 0, 6.283); c.fill(); } c.globalAlpha = 1; },
      css: "canvas#cv{border-radius:5cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
