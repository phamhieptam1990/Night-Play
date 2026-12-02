"use strict";
/* Mã BẢN TRẢ PHÍ của game Cắt Đôi Liên Hoàn (Cozy Play): 3 loại riêng (Đua giờ, Không vạch, Lưỡi rung) và 3 giao diện đổi HẲN miếng cắt + nền + lưỡi dao + hiệu ứng:
   Ngọc Bích (khối ngọc trong suốt, nền hang xanh, tia lấp lánh), Laser Neon (khối tối viền neon, lưới sáng, tia laser quét), Xưởng Mộc (ván gỗ có vân, lưỡi cưa răng, mùn cưa bay).
   Chỉ giao cho người có Night Pass qua GET /api/pro/cat-doi-lien-hoan.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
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
    jade: { h: 170, deco: ["💎", "🔷", "✨", "🌊"], hero: "💎✂️", cg: ["#2fd6b4", "#03262a"],
      items: [["💎", "#a8f4e0", "#2bb59b"], ["🔷", "#b7e6ff", "#3a8fd8"], ["🟢", "#c6f7c0", "#38b45a"], ["🟣", "#e0c8ff", "#8a56d8"]], edge: "#e8fffa", blade: ["#ffffff", "#7fe6d4"], knife: "✂️", guide: "#ff7ab0", bladeGlow: "#7fffe0",
      bg(c, w, h, tm) { grad(c, h, "#0b4a50", "#03181c"); const r = rnd(5); for (let i = 0; i < 26; i++) { c.fillStyle = "rgba(190,255,240," + (.15 + .35 * Math.abs(Math.sin(tm * 1.2 + i))) + ")"; c.beginPath(); c.moveTo(r() * w, r() * h); c.lineTo(r() * w + 14, r() * h + 22); c.lineTo(r() * w - 10, r() * h + 18); c.fill(); } },
      pc(c, r, tm) { c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x + r.w * .5, r.y); c.lineTo(r.x, r.y + r.h * .6); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(r.x + r.w * .2, r.y + r.h); c.lineTo(r.x + r.w * .8, r.y); c.stroke(); },
      fx(c, w, h, tm) { const k = (tm * .5) % 1; c.fillStyle = "rgba(255,255,255," + (1 - k) + ")"; const x = 40 + k * 280, y = 70 + Math.sin(k * 6) * 20; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 2, y); c.lineTo(x + 6, y + 1); c.lineTo(x + 2, y + 3); c.lineTo(x, y + 9); c.lineTo(x - 2, y + 3); c.lineTo(x - 6, y + 1); c.lineTo(x - 2, y); c.fill(); },
      css: "canvas#cv{border-radius:3cqw}" },
    neon: { h: 305, deco: ["⚡", "🔮", "💠", "🧊"], hero: "⚡✂️", cg: ["#ff2fd1", "#10052a"],
      items: [["💠", "#2a1470", "#12082e"], ["🔮", "#3a1260", "#160830"], ["⚡", "#10305a", "#08142c"], ["🧊", "#0f3a4a", "#07161e"]], edge: "#00e5ff", blade: ["#ffffff", "#ff2fd1"], knife: "⚡", guide: "#39ff88", bladeGlow: "#ff2fd1",
      bg(c, w, h, tm) { grad(c, h, "#10052a", "#05020f"); c.strokeStyle = "rgba(154,76,255,.28)"; c.lineWidth = 1; const o = (tm * 20) % 30; for (let y = -30 + o; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x <= w; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } },
      pc(c, r) { c.strokeStyle = "rgba(0,240,255,.16)"; c.lineWidth = 1; for (let y = r.y + 8; y < r.y + r.h - 4; y += 9) { c.beginPath(); c.moveTo(r.x + 6, y); c.lineTo(r.x + r.w - 6, y); c.stroke(); } },
      fx(c, w, h, tm) { const y = (tm * 90) % (h + 40) - 20; const g = c.createLinearGradient(0, y - 18, 0, y + 18); g.addColorStop(0, "rgba(255,47,209,0)"); g.addColorStop(.5, "rgba(255,47,209,.16)"); g.addColorStop(1, "rgba(255,47,209,0)"); c.fillStyle = g; c.fillRect(0, y - 18, w, 36); },
      css: "canvas#cv{border-radius:1cqw}" },
    wood: { h: 28, deco: ["🪵", "🪚", "🌲", "🔨"], hero: "🪵🪚", cg: ["#c98a4a", "#3a1f0c"],
      items: [["🪵", "#d9a35c", "#a8702e"], ["🌲", "#c68a48", "#8c5a24"], ["🪑", "#e0b06a", "#b07a36"], ["📦", "#caa070", "#9a6e3e"]], edge: "#4a2a10", blade: ["#e8edf2", "#8a97a8"], knife: "🪚", guide: "#ffb020",
      bg(c, w, h, tm, dk) { grad(c, h, dk ? "#2a190c" : "#8a5a30", dk ? "#150b05" : "#5a381c"); c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = 2; for (let y = 0; y < h; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } },
      pc(c, r) { c.strokeStyle = "rgba(80,40,10,.3)"; c.lineWidth = 2; for (let k = 0; k < 7; k++) { const y = r.y + r.h * (k + .5) / 7; c.beginPath(); c.moveTo(r.x, y); c.quadraticCurveTo(r.x + r.w * .5, y + (k % 2 ? 8 : -8), r.x + r.w, y); c.stroke(); } },
      fx(c, w, h, tm) { const r = rnd(7); c.fillStyle = "rgba(255,220,160,.55)"; for (let i = 0; i < 14; i++) { const x = r() * w, y = (r() * h + tm * 22 * (1 + r())) % h; c.fillRect(x, y, 2, 2); } },
      css: "canvas#cv{border-radius:5cqw}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
