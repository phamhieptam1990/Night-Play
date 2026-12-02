"use strict";
/* Mã BẢN TRẢ PHÍ của game Xếp Chồng Thăng Bằng (Cozy Play): 3 loại riêng (Gió mạnh, Bàn lắc, Ít khối) và 3 giao diện đổi HẲN nền + bàn + chất liệu khối + hoạ tiết + hiệu ứng:
   Bánh Kẹo (đĩa bánh kem, khối kẹo màu kem/hồng, cốm rắc rơi), Đồ Chơi (phòng chơi, bập bênh sọc đỏ, khối nhựa có nút lắp ghép, bóng bay), Mèo Đêm (mái nhà đêm trăng, bệ đá, khối lông mèo có dấu chân, sao băng).
   Chỉ giao cho người có Night Pass qua GET /api/pro/xep-chong.js (hoặc dùng thử / vé chơi hộ). main() chạy trong TRÌNH DUYỆT: không dùng biến ngoài hàm. */
function main(PF, OPTS) {
  "use strict";
  PF.types = [true, true, true, true];
  const v = (h) => ({
    vl: { "--pbg": "linear-gradient(hsl(" + h + " 75% 90%),hsl(" + h + " 60% 97%))", "--panel": "#ffffff", "--ink": "hsl(" + h + " 45% 14%)", "--muted": "hsl(" + h + " 20% 40%)", "--accent": "hsl(" + h + " 85% 32%)", "--on": "#ffffff", "--line": "hsl(" + h + " 40% 80%)", "--field": "hsl(" + h + " 70% 95%)", "--field2": "hsl(" + h + " 55% 86%)" },
    vd: { "--pbg": "linear-gradient(hsl(" + h + " 45% 17%),hsl(" + h + " 55% 7%))", "--panel": "hsl(" + h + " 32% 22%)", "--ink": "#ffffff", "--muted": "hsl(" + h + " 25% 72%)", "--accent": "hsl(" + h + " 95% 62%)", "--on": "hsl(" + h + " 60% 10%)", "--line": "hsl(" + h + " 30% 34%)", "--field": "hsl(" + h + " 35% 15%)", "--field2": "hsl(" + h + " 40% 24%)" }
  });
  const grad = (c, w, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const star = (c, x, y, r, f) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * .45 : r; c[k ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fillStyle = f; c.fill(); };
  const S = {
    sweet: { h: 335, deco: ["🍬", "🍰", "🧁", "🍭"], hero: "🍰🍬", cg: ["#ff9ec7", "#5a1f4a"], ol: "#a04a6a",
      pal(k, id) { return [["#ffd1e3", "#f48fb5"], ["#c8f3dc", "#6fcf9a"], ["#fff2a8", "#f2c744"], ["#e3d0ff", "#a98af0"], ["#ffd8bd", "#f4a06a"]][id % 5]; },
      bg(c, w, h, tm, dk, cam) { grad(c, w, h, dk ? "#4a1f3f" : "#ffe3ef", dk ? "#2a1028" : "#fff8ea"); const r = rnd(9), oy = -cam * .2;
        for (let i = 0; i < 7; i++) { const x = r() * w, y = ((r() * 700 + oy) % 560) - 40, s = 20 + r() * 26; c.globalAlpha = dk ? .22 : .5; c.strokeStyle = ["#ff7eb0", "#7fd8ae", "#ffd24a", "#b99cff"][i % 4]; c.lineWidth = 7; c.beginPath(); c.arc(x, y, s, 0, 6.283); c.stroke(); c.beginPath(); c.arc(x, y, s * .45, 0, 6.283); c.stroke(); }
        c.globalAlpha = 1; },
      tbl(c, b, L, tm, dk) { c.fillStyle = "#f6e6ee"; c.fillRect(CX - 7, TOP + TBH, 14, 900); c.fillStyle = "#e9bfd2"; c.fillRect(CX - 28, TOP + TBH + 70, 56, 14); c.fillRect(CX - 7, TOP + TBH + 40, 14, 40);
        c.save(); c.translate(b.x, b.y); c.rotate(b.a); const w = L.tw; rr(c, -w / 2, -TBH / 2, w, TBH, 13); const g = c.createLinearGradient(0, -TBH / 2, 0, TBH / 2); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#f2b8cf"); c.fillStyle = g; c.fill(); c.strokeStyle = "#a04a6a"; c.lineWidth = 3; c.stroke();
        c.fillStyle = "#ff8fb8"; for (let x = -w / 2 + 12; x < w / 2 - 6; x += 22) { c.beginPath(); c.arc(x, TBH / 2 - 2, 7, 0, Math.PI); c.fill(); } c.restore(); },
      mark(c, b, r) { c.globalAlpha = .9; const R = rnd(b.id * 13 + 7); for (let i = 0; i < 6; i++) { const a = R() * 6.283, d = R() * r * .55; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(R() * 3); c.fillStyle = ["#ff5d9c", "#3fbf86", "#ffd24a", "#7c5cf0"][i % 4]; rr(c, -4, -1.6, 8, 3.2, 1.6); c.fill(); c.restore(); } c.globalAlpha = 1; },
      fx(c, w, h, tm) { const r = rnd(4); for (let i = 0; i < 18; i++) { const x = (r() * w + Math.sin(tm + i) * 10 + w) % w, y = (r() * h + tm * (16 + i % 5 * 6)) % h; c.save(); c.translate(x, y); c.rotate(tm + i); c.fillStyle = ["#ff5d9c", "#3fbf86", "#ffd24a", "#7c5cf0"][i % 4]; c.globalAlpha = .75; rr(c, -4, -1.5, 8, 3, 1.5); c.fill(); c.restore(); } },
      css: "canvas#cv{border-radius:6cqw}#xtBar .btn{border-radius:99cqw}" },
    toy: { h: 215, deco: ["🧸", "🎈", "🚂", "🧩"], hero: "🧸🧩", cg: ["#5ec8ff", "#1a2a6a"], ol: "#23306a",
      pal(k, id) { return [["#ff8a8a", "#d03a3a"], ["#ffe066", "#e0a410"], ["#7cd0ff", "#2a82d0"], ["#9be28f", "#3ea03e"]][id % 4]; },
      bg(c, w, h, tm, dk, cam) { grad(c, w, h, dk ? "#14285a" : "#8fd0ff", dk ? "#0b1638" : "#d6efff"); const oy = -cam * .25; c.fillStyle = dk ? "rgba(255,226,102,.25)" : "rgba(255,255,255,.55)"; const r = rnd(12);
        for (let i = 0; i < 9; i++) { const x = r() * w, y = ((r() * 700 + oy) % 560) - 30; star(c, x, y, 10 + r() * 8, dk ? "rgba(255,226,102,.4)" : "rgba(255,210,74,.75)"); }
        for (let x = 0; x < w; x += 24) { c.fillStyle = dk ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.22)"; c.fillRect(x, 0, 12, h); } },
      tbl(c, b, L, tm, dk) { c.fillStyle = "#e0463c"; rr(c, CX - 52, TOP + TBH + 8, 14, 900, 4); c.fill(); rr(c, CX + 38, TOP + TBH + 8, 14, 900, 4); c.fill(); c.fillStyle = "#ffd24a"; rr(c, CX - 62, TOP + TBH + 150, 124, 14, 5); c.fill();
        c.save(); c.translate(b.x, b.y); c.rotate(b.a); const w = L.tw; rr(c, -w / 2, -TBH / 2, w, TBH, 5); c.fillStyle = "#e0463c"; c.fill(); c.strokeStyle = "#23306a"; c.lineWidth = 3; c.stroke(); c.save(); rr(c, -w / 2, -TBH / 2, w, TBH, 5); c.clip();
        c.fillStyle = "#ffd24a"; for (let x = -w / 2 - 20; x < w / 2; x += 30) { c.beginPath(); c.moveTo(x, TBH / 2); c.lineTo(x + 14, TBH / 2); c.lineTo(x + 28, -TBH / 2); c.lineTo(x + 14, -TBH / 2); c.fill(); } c.restore(); c.restore(); },
      mark(c, b, r) { c.fillStyle = "rgba(255,255,255,.5)"; for (const dx of [-.4, 0, .4]) { c.beginPath(); c.arc(dx * r, -r * .3, r * .13, 0, 6.283); c.fill(); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 1.5; c.stroke(); } },
      fx(c, w, h, tm) { const r = rnd(6); for (let i = 0; i < 5; i++) { const x = r() * w, y = h - ((r() * h + tm * (14 + i * 4)) % (h + 60)) + 20, col = ["#ff6a6a", "#ffd24a", "#5ec8ff", "#8be28b", "#ff9ec7"][i]; c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x + Math.sin(tm + i) * 4, y + 36); c.stroke(); c.fillStyle = col; c.globalAlpha = .8; c.beginPath(); c.ellipse(x, y, 9, 11, 0, 0, 6.283); c.fill(); c.globalAlpha = 1; } },
      css: "canvas#cv{border-radius:2cqw}#xtBar .btn{border-radius:1.4cqw;font-weight:900;letter-spacing:.2px}" },
    cat: { h: 268, deco: ["🐱", "🌙", "🐟", "🐾"], hero: "🐱🌙", cg: ["#6a4cff", "#0a0820"], ol: "#120a2a",
      pal(k, id) { return [["#ffc07a", "#d8873a"], ["#d9dbea", "#8e92b4"], ["#fff0d2", "#d9b98a"], ["#9aa0c0", "#4f547a"]][id % 4]; },
      bg(c, w, h, tm, dk, cam) { grad(c, w, h, "#120d3a", "#2a1450"); const r = rnd(3), oy = -cam * .12; c.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 34; i++) { const tw = .5 + .5 * Math.sin(tm * 2 + i); c.globalAlpha = .35 + .5 * tw; c.fillRect(r() * w, ((r() * 620 + oy) % 480), 1.6, 1.6); } c.globalAlpha = 1;
        c.fillStyle = "#fff5cf"; c.beginPath(); c.arc(w - 60, 96 + oy * .6, 28, 0, 6.283); c.fill(); c.fillStyle = "rgba(200,180,140,.45)"; for (const q of [[-8, -6, 6], [7, 4, 8], [-4, 12, 4]]) { c.beginPath(); c.arc(w - 60 + q[0], 96 + oy * .6 + q[1], q[2], 0, 6.283); c.fill(); }
        const by = h - 70 + Math.max(-30, cam * .1); c.fillStyle = "#0b0824"; for (let i = 0; i < 6; i++) { const bw = 46 + (i * 17) % 30, bx = i * 62 - 8, bh = 50 + (i * 31) % 60; c.fillRect(bx, by + 70 - bh, bw, bh + 40); c.fillStyle = "#ffd978"; if (i % 2) c.fillRect(bx + 10, by + 70 - bh + 12, 7, 9); c.fillStyle = "#0b0824"; } },
      tbl(c, b, L, tm, dk) { c.fillStyle = "#3a3566"; c.fillRect(CX - 16, TOP + TBH, 32, 900); c.fillStyle = "#2a2650"; c.fillRect(CX + 4, TOP + TBH, 12, 900);
        c.save(); c.translate(b.x, b.y); c.rotate(b.a); const w = L.tw; rr(c, -w / 2, -TBH / 2, w, TBH, 3); c.fillStyle = "#6c6aa8"; c.fill(); c.strokeStyle = "#120a2a"; c.lineWidth = 3; c.stroke();
        c.strokeStyle = "rgba(18,10,42,.45)"; c.lineWidth = 1.5; for (let x = -w / 2 + 16; x < w / 2; x += 16) { c.beginPath(); c.moveTo(x, -TBH / 2); c.lineTo(x - 8, TBH / 2); c.stroke(); }
        c.fillStyle = "#ffe08a"; c.beginPath(); c.moveTo(-w / 2 + 8, -TBH / 2); c.lineTo(w / 2 - 8, -TBH / 2); c.lineTo(w / 2 - 12, -TBH / 2 + 4); c.lineTo(-w / 2 + 12, -TBH / 2 + 4); c.fill(); c.restore(); },
      mark(c, b, r) { c.fillStyle = "rgba(40,20,60,.42)"; c.beginPath(); c.ellipse(0, r * .12, r * .22, r * .18, 0, 0, 6.283); c.fill(); for (const [x, y] of [[-.3, -.2], [-.1, -.32], [.1, -.32], [.3, -.2]]) { c.beginPath(); c.ellipse(x * r, y * r, r * .08, r * .1, 0, 0, 6.283); c.fill(); } },
      fx(c, w, h, tm) { const k = (tm * .3) % 1, x = -40 + k * (w + 80), y = 30 + k * 140; c.strokeStyle = "rgba(255,255,255," + Math.max(0, 1 - Math.abs(k - .5) * 1.8) + ")"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 34, y - 17); c.stroke();
        const r = rnd(8); for (let i = 0; i < 8; i++) { c.fillStyle = "rgba(255,230,120," + (.3 + .5 * Math.abs(Math.sin(tm * 1.5 + i))) + ")"; c.beginPath(); c.arc((r() * w + Math.sin(tm + i) * 12 + w) % w, (r() * h + Math.cos(tm * .8 + i) * 10 + h) % h, 2, 0, 6.283); c.fill(); } },
      css: "canvas#cv{border-radius:3cqw;box-shadow:0 0 5cqw rgba(140,110,255,.35)}#xtBar .btn{border-radius:99cqw;box-shadow:0 0 3cqw rgba(140,110,255,.45)}" }
  };
  for (const id in S) { const d = S[id], b = v(d.h); PF.skins[id] = Object.assign({ vl: b.vl, vd: b.vd }, d); delete PF.skins[id].h; }
  PF.pro = { trial: !!OPTS.trial };
}
exports.source = function (opts) { return "(" + main.toString() + ")(PF," + JSON.stringify({ trial: !!(opts && opts.trial) }) + ");"; };
