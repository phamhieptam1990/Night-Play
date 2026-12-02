"use strict";
/* Mã BẢN TRẢ PHÍ của game Bi Lăn Trên Đường Hẹp (Cozy Play): 3 loại riêng (Tốc độ, Gió mạnh, Ván lắc) và 3 giao diện đổi HẲN mặt đường + nền + bi + đá quý + hiệu ứng:
   Cầu Đá Cổ (phiến đá rêu nứt giữa rừng sương, bi vàng, đá quý ngọc lục bảo, đom đóm), Đường Kẹo (sọc kẹo hồng-trắng, kẹo rắc, mây kẹo bông, mưa kẹo), Neon Vũ Trụ (đường tím đêm viền neon, hành tinh, sao băng).
   Chỉ giao cho người có Night Pass qua GET /api/pro/bi-duong-hep.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
function main(PF, OPTS) {
  "use strict";
  PF.types = [true, true, true, true];
  const v = (h) => ({
    vl: { "--pbg": "linear-gradient(hsl(" + h + " 75% 90%),hsl(" + h + " 60% 97%))", "--panel": "#ffffff", "--ink": "hsl(" + h + " 45% 14%)", "--muted": "hsl(" + h + " 20% 40%)", "--accent": "hsl(" + h + " 85% 32%)", "--on": "#ffffff", "--line": "hsl(" + h + " 40% 80%)", "--field": "hsl(" + h + " 70% 95%)", "--field2": "hsl(" + h + " 55% 86%)" },
    vd: { "--pbg": "linear-gradient(hsl(" + h + " 45% 17%),hsl(" + h + " 55% 7%))", "--panel": "hsl(" + h + " 32% 22%)", "--ink": "#ffffff", "--muted": "hsl(" + h + " 25% 72%)", "--accent": "hsl(" + h + " 95% 62%)", "--on": "hsl(" + h + " 60% 10%)", "--line": "hsl(" + h + " 30% 34%)", "--field": "hsl(" + h + " 35% 15%)", "--field2": "hsl(" + h + " 40% 24%)" }
  });
  const grad = (c, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1e4, h); };
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const hs = (n) => ((n * 2654435761) >>> 0) / 4294967296;
  const S = {
    stone: { h: 150, deco: ["🗿", "🌿", "🦋", "🍃"], hero: "🗿🌿", cg: ["#5e8f6b", "#0f2a22"],
      top1: "#a39d8e", top2: "#8e887a", side: "#4a463d", edge: "#c9e0a8", rail: "#2f2c26", gem: "#6dffb0", gemB: "#0d9a5a", marbleA: "#fff3c0", marbleB: "#c98a1a", glow: "",
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#0f2a26" : "#7fb59c", dk ? "#08171a" : "#d6eadb"); c.fillStyle = dk ? "rgba(20,50,44,.9)" : "rgba(70,110,92,.55)"; const r = rnd(7); for (let i = 0; i < 7; i++) { const x = r() * w, ph = 90 + r() * 120; c.fillRect(x, 70 + r() * 30, 16 + r() * 14, ph); c.fillRect(x - 5, 70 + r() * 30, 26 + r() * 14, 8); } c.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 5; i++) { const x = ((i * 113 + tm * 9) % (w + 200)) - 100; c.beginPath(); c.ellipse(x, 120 + i * 50, 90, 16, 0, 0, 6.283); c.fill(); } },
      top(c, o) { const a = hs(o.idx), b = hs(o.idx + 977); c.strokeStyle = "rgba(40,36,30,.55)"; c.lineWidth = Math.max(1, 1.6 * o.kA); c.beginPath(); const x = o.al + (o.ar - o.al) * a, y = o.yA + (o.yB - o.yA) * .3; c.moveTo(x, y); c.lineTo(x + (b - .5) * 26 * o.kA, y + (o.yB - o.yA) * .5); c.stroke();
        if (b > .55) { c.fillStyle = "rgba(96,150,70,.75)"; c.beginPath(); c.ellipse(o.al + (o.ar - o.al) * (1 - a), o.yA + (o.yB - o.yA) * .5, 9 * o.kA, 3.6 * o.kA, 0, 0, 6.283); c.fill(); } },
      fx(c, w, h, tm) { const r = rnd(9); for (let i = 0; i < 16; i++) { const x = (r() * w + Math.sin(tm * .8 + i) * 22 + w) % w, y = (r() * h + Math.cos(tm * .6 + i) * 18 + h) % h; c.globalAlpha = .3 + .7 * Math.abs(Math.sin(tm * 1.6 + i)); c.fillStyle = "#e8ff8a"; c.beginPath(); c.arc(x, y, 1.8, 0, 6.283); c.fill(); } c.globalAlpha = 1; },
      css: "canvas#cv{border-radius:3cqw}" },
    candy: { h: 330, deco: ["🍭", "🍬", "🧁", "🍩"], hero: "🍭🍬", cg: ["#ff9ccf", "#5a1f55"],
      top1: "#ff8fc6", top2: "#fff1f7", side: "#d4488a", edge: "#ffffff", rail: "#ff5fa8", gem: "#ffe14a", gemB: "#ff8a1f", marbleA: "#e9fff4", marbleB: "#27c7a0", glow: "",
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#3a1a4a" : "#ffc2e2", dk ? "#2a1238" : "#fff0f8"); const cl = [["#ff9ccf", 70], ["#9be7ff", 120], ["#ffe08a", 60]]; for (let i = 0; i < 5; i++) { const x = ((i * 101 + tm * 7) % (w + 180)) - 90, y = 90 + (i * 67) % 280; c.fillStyle = cl[i % 3][0]; c.globalAlpha = dk ? .35 : .75; c.beginPath(); c.arc(x, y, 22, 0, 6.283); c.arc(x + 22, y + 4, 17, 0, 6.283); c.arc(x - 22, y + 6, 15, 0, 6.283); c.fill(); } c.globalAlpha = 1; },
      top(c, o) { const cols = ["#4da3ff", "#ffd24a", "#7ee05a", "#b07bff"]; for (let k = 0; k < 2; k++) { const a = hs(o.idx * 3 + k), b = hs(o.idx * 7 + k + 5); c.fillStyle = cols[(o.idx + k) & 3]; c.beginPath(); c.ellipse(o.al + (o.ar - o.al) * (.15 + .7 * a), o.yA + (o.yB - o.yA) * (.2 + .6 * b), 3.2 * o.kA, 1.5 * o.kA, .6, 0, 6.283); c.fill(); } },
      fx(c, w, h, tm) { const r = rnd(12), cols = ["#ff5fa8", "#ffd24a", "#4da3ff", "#7ee05a"]; for (let i = 0; i < 20; i++) { const x = (r() * w + Math.sin(tm + i) * 12 + w) % w, y = (r() * h + tm * (24 + i % 5 * 7)) % h; c.fillStyle = cols[i % 4]; c.save(); c.translate(x, y); c.rotate(tm * 2 + i); c.fillRect(-3, -1, 6, 2); c.restore(); } },
      css: "canvas#cv{border-radius:3cqw}" },
    neon: { h: 268, deco: ["🪐", "🌟", "🚀", "🌙"], hero: "🪐🚀", cg: ["#6a4cff", "#07061c"],
      top1: "#1c1858", top2: "#130f40", side: "#08061f", edge: "#39e0ff", rail: "#8a5cff", gem: "#fff36b", gemB: "#ff9a1f", marbleA: "#ffe2ff", marbleB: "#9a45ff", glow: "#2fc4ff",
      bg(c, w, h, tm, dk) { grad(c, h, "#0d0f33", "#03031a"); c.fillStyle = "rgba(255,255,255,.8)"; const r = rnd(3); for (let i = 0; i < 46; i++) c.fillRect(r() * w, r() * h * .9, 1.5, 1.5); const g = c.createRadialGradient(w * .75, 150, 4, w * .75, 150, 60); g.addColorStop(0, "#ffb4f0"); g.addColorStop(1, "#6a2cff"); c.fillStyle = g; c.beginPath(); c.arc(w * .75, 150, 46, 0, 6.283); c.fill(); c.strokeStyle = "rgba(255,200,255,.6)"; c.lineWidth = 3; c.beginPath(); c.ellipse(w * .75, 150, 74, 14, -.3, 0, 6.283); c.stroke(); },
      top(c, o) { c.strokeStyle = "rgba(57,224,255,.22)"; c.lineWidth = Math.max(1, 2.6 * o.kA); c.beginPath(); c.moveTo(o.al, o.yA); c.lineTo(o.ar, o.yA); c.stroke(); c.strokeStyle = "rgba(138,92,255,.5)"; c.lineWidth = Math.max(1, 1.4 * o.kA); c.beginPath(); c.moveTo(o.al + (o.ar - o.al) / 2, o.yA); c.lineTo(o.bl + (o.br - o.bl) / 2, o.yB); c.stroke(); c.strokeStyle = "rgba(57,224,255,.28)"; c.lineWidth = Math.max(2, 8 * o.kA); c.beginPath(); c.moveTo(o.al, o.yA); c.lineTo(o.bl, o.yB); c.moveTo(o.ar, o.yA); c.lineTo(o.br, o.yB); c.stroke(); },
      fx(c, w, h, tm) { const k = (tm * .32) % 1, x = -40 + k * (w + 80), y = 40 + k * 190; c.strokeStyle = "rgba(255,255,255," + (1 - Math.abs(k - .5) * 1.6) + ")"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 38, y - 19); c.stroke(); },
      css: "canvas#cv{border-radius:3cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
