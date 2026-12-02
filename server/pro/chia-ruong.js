"use strict";
/* Mã BẢN TRẢ PHÍ của game Chia Ruộng (Cozy Play): 3 loại riêng (Đua giờ, Ít nước, Xoay bàn) và 3 giao diện đổi HẲN cách tô vùng + giấy + nền:
   Ruộng Bậc Thang (vùng có đường đồng mức, nền đồi xếp tầng), Thuỷ Mặc (mực loang trên giấy dó, ấn son đỏ), Đồng Đom Đóm (đêm tối, vùng phát sáng neon, đom đóm bay).
   Chỉ giao cho người có Night Pass qua GET /api/pro/chia-ruong.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
function main(PF, OPTS) {
  "use strict";
  PF.types = [true, true, true, true];
  const v = (h) => ({
    vl: { "--pbg": "linear-gradient(hsl(" + h + " 75% 90%),hsl(" + h + " 60% 97%))", "--panel": "#ffffff", "--ink": "hsl(" + h + " 45% 14%)", "--muted": "hsl(" + h + " 20% 40%)", "--accent": "hsl(" + h + " 85% 32%)", "--on": "#ffffff", "--line": "hsl(" + h + " 40% 80%)", "--field": "hsl(" + h + " 70% 95%)", "--field2": "hsl(" + h + " 55% 86%)" },
    vd: { "--pbg": "linear-gradient(hsl(" + h + " 45% 17%),hsl(" + h + " 55% 7%))", "--panel": "hsl(" + h + " 32% 22%)", "--ink": "#ffffff", "--muted": "hsl(" + h + " 25% 72%)", "--accent": "hsl(" + h + " 95% 62%)", "--on": "hsl(" + h + " 60% 10%)", "--line": "hsl(" + h + " 30% 34%)", "--field": "hsl(" + h + " 35% 15%)", "--field2": "hsl(" + h + " 40% 24%)" }
  });
  const grad = (c, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1e4, h); };
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const EM = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
  const S = {
    terrace: { h: 95, style: "terrace", deco: ["🌾", "⛰️", "🐃", "🌿"], hero: "🌾⛰️", cg: ["#a6d65a", "#24500f"],
      paper: "#eaf2c4", paper2: "#cfe08e", edge: "#5f7f22", ink: "#26380e", grid: "rgba(70,100,20,.55)",
      pal: ["#3f9e4d", "#d9a23a", "#2e7d6b", "#e07b39", "#79b83a", "#c4572e", "#4c9fb8", "#a8a02f"],
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#102a12" : "#cdeeb0", dk ? "#08160a" : "#7fbf5c");
        for (let i = 0; i < 6; i++) { c.fillStyle = dk ? "rgba(40,90,40," + (.18 + i * .05) + ")" : "rgba(40,110,40," + (.1 + i * .06) + ")"; c.beginPath(); c.moveTo(0, h);
          for (let x = 0; x <= w; x += 20) c.lineTo(x, h - 50 - i * 38 + Math.sin(x * .02 + i) * 14); c.lineTo(w, h); c.fill(); } },
      css: "canvas#cv{border-radius:3cqw}" },
    ink: { h: 8, style: "ink", deco: ["🖌️", "🏮", "🐉", "🎋"], hero: "🖌️🏮", cg: ["#e8e0cc", "#3a1a1a"],
      paper: "#f6f1e4", paper2: "#e5dcc4", edge: "#a99b76", ink: "#121212", grid: "rgba(60,50,40,.5)",
      pal: ["#2b2b2b", "#a3322f", "#44566a", "#6c5a3c", "#b84a3a", "#5a5a5a", "#2f6354", "#85724f"],
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#2a2823" : "#efe7d3", dk ? "#17150f" : "#d9cfb4"); c.fillStyle = dk ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.06)";
        const r = rnd(11); for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 30, 3 + r() * 10, r() * 3, 0, 6.283); c.fill(); } },
      fx(c, w, h) { c.save(); c.translate(w - 40, h - 34); c.rotate(-.08); c.fillStyle = "#b32626"; c.fillRect(-16, -16, 32, 32); c.fillStyle = "#f6f1e4"; c.font = "800 18px serif"; c.textAlign = "center"; c.fillText("田", 0, 7); c.restore(); },
      css: "canvas#cv{border-radius:1cqw}" },
    glow: { h: 268, style: "glow", deco: ["✨", "🪲", "🌙", "🌌"], hero: "✨🌙", cg: ["#6a4cff", "#07061c"],
      paper: "#232a52", paper2: "#171c3d", edge: "#090b1e", ink: "#7de7ff", grid: "rgba(140,190,255,.38)",
      pal: ["#ff4fa3", "#46f0ff", "#ffe14a", "#8cff5a", "#b07bff", "#ff8a3d", "#4affc0", "#ff6b6b"],
      bg(c, w, h, tm, dk) { grad(c, h, "#0d0f33", "#04041a"); c.fillStyle = "rgba(255,255,255,.7)"; const r = rnd(3); for (let i = 0; i < 30; i++) c.fillRect(r() * w, r() * h * .6, 1.6, 1.6); },
      fx(c, w, h, tm) { const r = rnd(9); for (let i = 0; i < 14; i++) { const x = r() * w + Math.sin(tm * .8 + i) * 18, y = r() * h + Math.cos(tm * .6 + i * 2) * 14, a = .35 + .65 * Math.abs(Math.sin(tm * 1.6 + i));
          c.globalAlpha = a; c.fillStyle = "#d8ff6a"; c.shadowColor = "#d8ff6a"; c.shadowBlur = 9; c.beginPath(); c.arc((x + w) % w, (y + h) % h, 2.2, 0, 6.283); c.fill(); } c.globalAlpha = 1; c.shadowBlur = 0; },
      css: "canvas#cv{border-radius:3cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
