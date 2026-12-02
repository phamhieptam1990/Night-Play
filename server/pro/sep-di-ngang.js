"use strict";
/* Mã BẢN TRẢ PHÍ của game Sếp Đi Ngang (Cozy Play): 3 loại riêng (Đua giờ, Sếp kép, Phòng họp mở) và 3 giao diện đổi HẲN cảnh + sếp + màn hình + nền + hiệu ứng:
   Quán Cà Phê (sếp là barista, hành lang là quầy bar, hơi nóng bay lên), Tàu Vũ Trụ (sếp là người ngoài hành tinh, cửa sổ nhìn ra sao, đèn nháy), Văn Phòng Pixel (cả cảnh vẽ khối pixel 8-bit, sếp đeo kính).
   Chỉ giao cho người có Night Pass qua GET /api/pro/sep-di-ngang.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
function main(PF, OPTS) {
  "use strict";
  PF.types = [true, true, true, true];
  const v = (h) => ({
    vl: { "--pbg": "linear-gradient(hsl(" + h + " 75% 90%),hsl(" + h + " 60% 97%))", "--panel": "#ffffff", "--ink": "hsl(" + h + " 45% 14%)", "--muted": "hsl(" + h + " 20% 40%)", "--accent": "hsl(" + h + " 85% 32%)", "--on": "#ffffff", "--line": "hsl(" + h + " 40% 80%)", "--field": "hsl(" + h + " 70% 95%)", "--field2": "hsl(" + h + " 55% 86%)" },
    vd: { "--pbg": "linear-gradient(hsl(" + h + " 45% 17%),hsl(" + h + " 55% 7%))", "--panel": "hsl(" + h + " 32% 22%)", "--ink": "#ffffff", "--muted": "hsl(" + h + " 25% 72%)", "--accent": "hsl(" + h + " 95% 62%)", "--on": "hsl(" + h + " 60% 10%)", "--line": "hsl(" + h + " 30% 34%)", "--field": "hsl(" + h + " 35% 15%)", "--field2": "hsl(" + h + " 40% 24%)" }
  });
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const S = {
    cafe: { h: 28, deco: ["☕", "🥐", "🧋", "🍪"], hero: "☕🥐", cg: ["#c98a4b", "#2a160a"], pix: 0, frost: .12, fakeE: "🧽",
      wall: ["#f3dcc0", "#d9b48a"], corr: ["#fff3e0", "#e6c9a0"], floor: "#7a4f2c", frame: "#5a3a1e", desk: ["#8a5a34", "#5e3a1c"], bezel: "#3a2412", chip: ["#8a5a34", "#4a2c14"], ink: "#fff",
      boss: { kind: "barista", skin: "#f1c9a0", hair: "#4a2c14", suit: "#6b4226", tie: "#d23b3b", dep: "#9a7a58" }, me: { skin: "#f6d2b0", hair: "#5a3a2a", shirt: "#ff9a6a" }, cow: { skin: "#e8b890", hair: "#2a1a0a", shirt: "#8ac07a" },
      xl: ["#8a4a1c", "#fff8ee", "#ecd5b4"],
      bgx(c, tm) { c.fillStyle = "rgba(90,50,20,.22)"; for (let i = 0; i < 5; i++) c.fillRect(30 + i * 66, 52, 40, 70); c.fillStyle = "rgba(255,255,255,.4)"; for (let i = 0; i < 5; i++) c.fillRect(34 + i * 66, 56, 32, 6); c.font = "22px serif"; c.textAlign = "center"; for (let i = 0; i < 5; i++) c.fillText(["☕", "🥐", "🧁", "🍩", "🥪"][i], 50 + i * 66, 100); },
      fx(c, tm) { c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 3; c.lineCap = "round"; for (let i = 0; i < 4; i++) { const x = 70 + i * 74, k = (tm * .5 + i * .27) % 1; c.globalAlpha = (1 - k) * .6; c.beginPath(); c.moveTo(x, 400 - k * 40); c.quadraticCurveTo(x + 8, 390 - k * 40, x, 378 - k * 40); c.stroke(); } c.globalAlpha = 1; },
      css: "canvas#cv{border-radius:3cqw}" },
    ufo: { h: 262, deco: ["🛸", "👽", "🪐", "⭐"], hero: "🛸👽", cg: ["#7a5cff", "#070320"], pix: 0, frost: .05, fakeE: "🤖",
      wall: ["#1c1650", "#0b0830"], corr: ["#0a0a2e", "#1a1060"], floor: "#2a2470", frame: "#7a5cff", desk: ["#3a3a7a", "#1a1a44"], bezel: "#0a0a22", chip: ["#4a3aa0", "#1c1250"], ink: "#fff",
      boss: { kind: "alien", skin: "#7be0a0", hair: "#2a8a5a", suit: "#4a3aa0", tie: "#ff5ad0", dep: "#6a7ae0" }, me: { skin: "#f6d2b0", hair: "#3a2a5a", shirt: "#5ad0ff" }, cow: { skin: "#d0b0f0", hair: "#1a1a3a", shirt: "#ff9ad0" },
      xl: ["#5a3ad0", "#12102e", "#2a2468"],
      bgx(c, tm) { const r = rnd(5); c.fillStyle = "#fff"; for (let i = 0; i < 46; i++) { const x = r() * 360, y = 30 + r() * 164, k = .4 + .6 * Math.abs(Math.sin(tm * 1.5 + i)); c.globalAlpha = k; c.fillRect(x, y, 1.8, 1.8); } c.globalAlpha = 1; c.fillStyle = "#c97aff"; c.beginPath(); c.arc(300, 78, 26, 0, 6.283); c.fill(); c.strokeStyle = "#ffd6ff"; c.lineWidth = 3; c.beginPath(); c.ellipse(300, 78, 42, 9, -.35, 0, 6.283); c.stroke(); },
      fx(c, tm) { c.fillStyle = "rgba(125,240,255,.8)"; for (let i = 0; i < 6; i++) { const on = Math.sin(tm * 3 + i * 1.7) > 0; c.globalAlpha = on ? .9 : .25; c.beginPath(); c.arc(12 + i * 67, 474, 3, 0, 6.283); c.fill(); } c.globalAlpha = 1; },
      css: "canvas#cv{border-radius:3cqw}" },
    pixel: { h: 140, deco: ["👾", "🕹️", "💾", "🍄"], hero: "👾🕹️", cg: ["#43e07a", "#04140a"], pix: 2, frost: .2, fakeE: "🧹",
      wall: ["#3a6a3a", "#244a2a"], corr: ["#b8e8a0", "#7ec07a"], floor: "#3a5a3a", frame: "#142a14", desk: ["#8a6a3a", "#5a4020"], bezel: "#101810", chip: ["#4a8a4a", "#245a2a"], ink: "#fff",
      boss: { kind: "human", skin: "#f1c9a0", hair: "#1a1a1a", suit: "#2a2a8a", tie: "#ff3a3a", dep: "#5a5ad0" }, me: { skin: "#f6d2b0", hair: "#5a3a2a", shirt: "#ffd23a" }, cow: { skin: "#e8b890", hair: "#2a2a3a", shirt: "#ff6a6a" },
      xl: ["#2a8a3a", "#e8ffe8", "#a0d8a0"],
      bgx(c, tm) { c.fillStyle = "rgba(0,60,0,.25)"; for (let x = 0; x < 360; x += 24) for (let y = 30; y < 194; y += 24) if ((x / 24 + y / 24) % 2) c.fillRect(x, y, 24, 24); },
      fx(c, tm) { c.fillStyle = "rgba(0,0,0,.14)"; for (let y = 0; y < 480; y += 4) c.fillRect(0, y, 360, 1); },
      css: "canvas#cv{border-radius:1cqw;image-rendering:pixelated}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
