/* Nối Đôi — NỀN RIÊNG TỪNG LEVEL (vẽ canvas): gradient màu + hoạ tiết + vật trôi riêng. Giao diện basic: nền này phủ kín;
   giao diện Night Pass (có sk.bg): vẽ nền giao diện trước rồi phủ nền level lên với độ mờ a, nên vẫn thấy skin lẫn level. */
const LBG = [
  { a: "#cfeaff", b: "#f3fbff", da: "#15233a", db: "#0d1626", pc: "#ffffff", pat: "cloud", em: ["🦋", "🐝"] },
  { a: "#e2cfff", b: "#fbefff", da: "#241741", db: "#150d29", pc: "#8a5ad6", pat: "lat", em: ["💎", "✨"] },
  { a: "#ffcfe0", b: "#fff1f6", da: "#3a1527", db: "#240c18", pc: "#e0507e", pat: "float", em: ["💗", "🌸"] },
  { a: "#ffd9a0", b: "#fff6e3", da: "#3a2512", db: "#241608", pc: "#f08a1c", pat: "rays", em: ["☀️", "🔥"] },
  { a: "#bdf0cf", b: "#effcf2", da: "#0f3022", db: "#08201a", pc: "#1f9a5a", pat: "zig", em: ["🍃", "⚡"] },
  { a: "#a9d4ff", b: "#e6f4ff", da: "#0b2a4f", db: "#06182e", pc: "#2a7ad0", pat: "rip", em: ["🌊", "🫧"] },
  { a: "#ffa8a8", b: "#ffe6e6", da: "#3b0d12", db: "#1a0508", pc: "#d01f2e", pat: "star", em: ["💀", "⚡"] }
];
function lvPat(c, w, h, tm, p, col) {
  c.strokeStyle = c.fillStyle = col; c.lineWidth = 2;
  if (p === "cloud") for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(((i * 97 + tm * 8) % (w + 80)) - 40, 40 + i * 70, 46, 14, 0, 0, 6.283); c.fill(); }
  else if (p === "lat") for (let i = -2; i < 12; i++) for (let j = -1; j < 9; j++) {
    const x = i * 40 + (j % 2) * 20 + (tm * 6) % 40, y = j * 55; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + 14, y); c.lineTo(x, y + 20); c.lineTo(x - 14, y); c.closePath(); c.stroke(); }
  else if (p === "float") for (let i = 0; i < 12; i++) {
    const x = (i * 71) % w, y = h - ((tm * (14 + i % 4 * 5) + i * 83) % (h + 40)) + 20; c.font = (14 + i % 3 * 8) + "px sans-serif"; c.fillText("♥", x, y);
  }
  else if (p === "rays") for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + tm * .05; c.beginPath(); c.moveTo(w / 2, h * .45); c.arc(w / 2, h * .45, 700, a, a + .13); c.closePath(); c.fill(); }
  else if (p === "zig") for (let j = 0; j < 12; j++) {
    c.beginPath(); for (let i = 0; i <= 12; i++) { const x = i * 32 - (tm * 10) % 64, y = j * 44 + (i % 2) * 14; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  else if (p === "rip") for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * .5, h * .5, 30 + i * 46 + (tm * 14) % 46, 0, 6.283); c.stroke(); }
  else if (p === "star") for (let i = 0; i < 22; i++) {
    c.font = (10 + i % 4 * 6) + "px sans-serif"; c.fillText(i % 3 ? "✦" : "✶", (i * 53) % w, ((i * 97 + Math.sin(tm + i) * 6) % h));
  }
}
function lvBg(c, tm, dk, lv, a) {
  const B = LBG[Math.min(Math.max(lv | 0, 0), LBG.length - 1)], g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, dk ? B.da : B.a); g.addColorStop(1, dk ? B.db : B.b); c.save(); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = (dk ? .1 : B.pat === "cloud" ? .7 : .16) * (a < 1 ? 1.4 : 1); lvPat(c, W, H, tm, B.pat, dk ? "#ffffff" : B.pc); c.globalAlpha = a < 1 ? .5 : .55;
  c.font = "20px " + EMO; B.em.forEach((e, i) => c.fillText(e, ((tm * (22 + i * 9) + i * 140) % (W + 40)) - 20, 60 + i * 150 + Math.sin(tm * 2 + i) * 10)); c.restore();
}
