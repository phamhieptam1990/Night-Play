"use strict";
/* Đấu Từ Đánh Quái — HIỆU ỨNG ĐÁNH TRÚNG + COMBO (DOM + CSS, chỉ transform/opacity, không filter, không canvas). Tách riêng để game khác dùng lại: cần một phần tử #fxl phủ khung chơi.
   Bậc combo: 0 (đòn đơn) · 1 (x2) vòng xung kích · 2 (x3-4) + tia + sao · 3 (x5-7) + vòng đôi + rung màn · 4 (x8+) cầu vồng + rung mạnh. Màu đòn theo dạng tiến hoá của hero (FORM_FX).
   */
const RM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const RAIN = ["#FF5E5E", "#FFB020", "#FFE04A", "#5EE08A", "#5EC3FF", "#B58CFF", "#FF5EA8"];
const comboTier = c => c < 2 ? 0 : c < 3 ? 1 : c < 5 ? 2 : c < 8 ? 3 : 4;
const fxl = () => $("fxl");
function pt(el) { const L = fxl().getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - L.left + r.width / 2, y: r.top - L.top + r.height / 2, w: r.width, h: r.height }; }
function sp(cls, css, ms, html) {
  const e = document.createElement("i"); e.className = cls; e.style.cssText = css; if (html) e.innerHTML = html; fxl().appendChild(e); setTimeout(() => e.remove(), ms); return e;
}
const palette = (form, tier) => tier >= 4 ? RAIN : FORM_FX[Math.min(4, form)].concat(["#fff"]);
function particles(p, n, dist, cols, big) {
  for (let i = 0; i < n; i++) {
    const a = Math.PI * 2 * (i / n) + RNGfx() * .6, d = dist * (.55 + RNGfx() * .6);
    sp("fx-p" + (i % 3 === 0 ? " star" : i % 3 === 1 ? " dot" : " dia"), "left:" + p.x + "px;top:" + p.y + "px;--dx:" + (Math.cos(a) * d).toFixed(0)
      + "px;--dy:" + (Math.sin(a) * d - 10).toFixed(0) + "px;--c:" + cols[i % cols.length] + ";--s:" + (big ? 1.5 : 1) * (.7 + RNGfx() * .7)
      + ";--r:" + Math.round(RNGfx() * 360) + "deg",
      900);
  }
}
const RNGfx = Math.random;                 /* hiệu ứng KHÔNG dùng RNG theo hạt giống (không ảnh hưởng thách đấu) */
function ring(p, col, delay, size) { sp("fx-ring", "left:" + p.x + "px;top:" + p.y + "px;--c:" + col + ";--sz:" + size + "px;animation-delay:" + (delay || 0) + "ms", 800 + (delay || 0)); }
function rays(p, col, size) { sp("fx-rays", "left:" + p.x + "px;top:" + p.y + "px;--c:" + col + ";--sz:" + size + "px", 700); }
function flashAt(p, size) { sp("fx-flash", "left:" + p.x + "px;top:" + p.y + "px;--sz:" + size + "px", 400); }
function slash(a, b, col, form) {                  /* tia chém từ hero tới quái (đậm hơn theo dạng) */
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
  sp("fx-slash f" + form, "left:" + a.x + "px;top:" + a.y + "px;width:" + len + "px;--a:" + ang + "deg;--c:" + col, 500);
}
function floatText(p, txt, cls, delay) { const W_ = fxl().clientWidth; p = { x: Math.max(W_ * .3, Math.min(W_ * .7,
  p.x)), y: p.y }; sp("fx-txt " + (cls || ""), "left:" + p.x + "px;top:" + p.y + "px;animation-delay:" + (delay || 0) + "ms",
  1100 + (delay || 0), txt); }
function comboText(c, tier) {
  if (c < 2) return; const e = sp("fx-combo t" + tier, "", 1300 + tier * 150, '<b>' + T("combo") + '</b><u>x' + c + "</u>"); return e;
}
function shake(tier) {
  if (RM() || tier < 2) return; const a = $("arena"); a.classList.remove("shk2", "shk3"); void a.offsetWidth; a.classList.add(tier >= 3 ? "shk3" : "shk2");
    setTimeout(() => a.classList.remove("shk2", "shk3"), 480);
}
function vignette(col) { sp("fx-vig", "--c:" + (col || "#ff3b3b"), 600); }
function whiteFlash() { sp("fx-white", "", 420); }
/* đòn trúng: p = tâm quái, h = tâm hero, form = dạng tiến hoá hero, combo = chuỗi đúng sau câu này */
function fxHit(h, p, form, combo) {
  const tier = comboTier(combo), cols = palette(form, tier), main = cols[0], rm = RM(), k = Math.max(1, p.w / 100);
  slash(h, p, main, form); flashAt(p, 120 * k + tier * 30);
  setTimeout(() => {
    ring(p, "#fff", 0, 90 * k); if (tier >= 1) ring(p, main, 60, 150 * k + tier * 20); if (tier >= 3) ring(p, cols[1] || main, 150, 210 * k);
    if (tier >= 2) rays(p, main, 190 * k + tier * 20); particles(p, rm ? 5 : 7 + tier * 5, 70 * k + tier * 14, cols, tier >= 3);
    floatText({ x: p.x, y: p.y - p.h * .35 }, "-1", "dmg"); shake(tier); if (tier >= 3) whiteFlash();
    if (tier >= 1) { sfx.combo(combo); }
  }, rm ? 0 : 120);
  comboText(combo, tier);
}
function fireworks(area) {                         /* hạ gục: pháo hoa nhiều chùm màu trong vùng area = {w,h} */
  const n = RM() ? 2 : 5;
  for (let i = 0; i < n; i++) setTimeout(() => {
    const p = { x: area.w * (.18 + RNGfx() * .64), y: area.h * (.2 + RNGfx() * .5) }, col = [RAIN[i % 7], RAIN[(i + 3) % 7], "#fff"];
    ring(p, col[0], 0, 100); particles(p, 14, 90, col, true); sp("fx-spark", "left:" + p.x + "px;top:" + p.y + "px;--c:" + col[0], 800);
  }, i * 130);
  sp("fx-ko", "", 1200, "<b>" + T("ko") + "</b>");
}
function evolveFx(p) {                              /* hiệu ứng tiến hoá ngắn: tia vàng quay + vòng + sao bay lên */
  flashAt(p, 260); rays(p, "#FFD84A", 340); ring(p, "#fff", 0, 160); ring(p, "#FFD84A", 120, 260); particles(p, 18, 130, ["#FFD84A", "#fff", "#FF5EA8", "#5EC3FF"], true);
}
