/* Xếp Chồng Thăng Bằng — vẽ canvas (nền, bàn, tháp khối, khối chờ treo trên dây, thước chiều cao, gió), kéo/chạm/phím để thả, thẻ chia sẻ.
   Giao diện (skinOf) đổi: nền bg(), bàn tbl(), màu khối pal(k,id), hoạ tiết trên khối mark(), hiệu ứng nền fx(), màu thẻ chia sẻ cg. */
const ctx = cv.getContext("2d"); let SC = 1;
const BASIC = { cg: ["#ffb347", "#3a2a5a"], ol: "#6b4420" };
const SKN = () => Object.assign({}, BASIC, skinOf());
const PAL = { wood: ["#f2c88a", "#c08a4c"], cake: ["#ffd9e6", "#e58aa8"], cat: ["#d6d6e4", "#8f8fae"], egg: ["#fff6e0", "#dcb878"], star: ["#ffe36a", "#e0a018"], ball: ["#ffb0d2", "#d9528c"] };
const TOYC = [["#ff8a8a", "#d24a4a"], ["#ffd966", "#d9a21a"], ["#7cd0ff", "#2f8ccf"], ["#9be28f", "#4aa84a"]];
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function palOf(sk, b) { const S = SHAPES[b.tag - 1], f = sk.pal && sk.pal(S.k, b.id); return f || (S.k === "toy" ? TOYC[b.id % 4] : PAL[S.k]); }
function bgBasic(c, w, h, tm, dk, cam) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dk ? "#1b2a55" : "#bfe3ff"); g.addColorStop(1, dk ? "#0c1230" : "#fff3dc"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = dk ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.75)";
  for (let i = 0; i < 5; i++) { const x = (i * 97 + tm * 4) % (w + 120) - 60, y = ((i * 131 - cam * .25) % (h + 60) + h + 60) % (h + 60) - 30; c.beginPath(); c.ellipse(x, y, 44, 14, 0, 0, 6.283); c.ellipse(x + 26, y - 8, 28, 13, 0, 0, 6.283); c.fill(); }
}
function tblBasic(c, b, L, tm, dk) {
  c.fillStyle = dk ? "#5a3a1c" : "#9a6a38"; c.fillRect(CX - 9, TOP + TBH, 18, 900);
  c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(CX + 2, TOP + TBH, 7, 900);
  c.save(); c.translate(b.x, b.y); c.rotate(b.a); const w = L.tw, g = c.createLinearGradient(0, -TBH / 2, 0, TBH / 2); g.addColorStop(0, "#f0c07a"); g.addColorStop(1, "#b9793a");
  rr(c, -w / 2, -TBH / 2, w, TBH, 7); c.fillStyle = g; c.fill(); c.strokeStyle = "#6b4420"; c.lineWidth = 3; c.stroke();
  c.strokeStyle = "rgba(107,68,32,.35)"; c.lineWidth = 1.5; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-w / 2 + 8, -TBH / 2 + i * 5); c.lineTo(w / 2 - 8, -TBH / 2 + i * 5); c.stroke(); } c.restore();
}
function face(c, r, kind) {   /* mặt cười dễ thương cho các khối tròn/mèo/trứng/sao/bánh */
  c.fillStyle = "#3a2418"; c.beginPath(); c.arc(-r * .28, -r * .08, r * .09, 0, 6.283); c.arc(r * .28, -r * .08, r * .09, 0, 6.283); c.fill();
  c.strokeStyle = "#3a2418"; c.lineWidth = Math.max(1.5, r * .07); c.lineCap = "round"; c.beginPath(); c.arc(0, r * .02, r * .2, .25, Math.PI - .25); c.stroke();
  c.fillStyle = "rgba(255,120,140,.5)"; c.beginPath(); c.arc(-r * .5, r * .15, r * .11, 0, 6.283); c.arc(r * .5, r * .15, r * .11, 0, 6.283); c.fill();
  if (kind === "cat") { c.strokeStyle = "#3a2418"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-r * .6, r * .05); c.lineTo(-r * .95, 0); c.moveTo(-r * .6, r * .15); c.lineTo(-r * .95, r * .2); c.moveTo(r * .6, r * .05); c.lineTo(r * .95, 0); c.moveTo(r * .6, r * .15); c.lineTo(r * .95, r * .2); c.stroke(); }
}
const FACED = { cake: 1, cat: 1, egg: 1, star: 1, ball: 1 };
function pathOf(c, v) { c.beginPath(); v.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0], p[1])); c.closePath(); }
function paintBlock(c, b, sk, alpha) {
  const S = SHAPES[b.tag - 1], pl = palOf(sk, b), g = c.createLinearGradient(b.x, b.y - b.r, b.x, b.y + b.r); g.addColorStop(0, pl[0]); g.addColorStop(1, pl[1]);
  c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.lineJoin = "round";
  c.strokeStyle = sk.ol; c.lineWidth = 5; for (const p of b.ws) { pathOf(c, p.v); c.stroke(); }
  c.fillStyle = g; for (const p of b.ws) { pathOf(c, p.v); c.fill(); }
  c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2; for (const p of b.ws) { const v = p.v; c.beginPath(); c.moveTo(v[0][0], v[0][1]); c.lineTo(v[1][0], v[1][1]); c.stroke(); }
  c.translate(b.x, b.y); c.rotate(b.a); if (sk.mark) sk.mark(c, b, b.r, S.k); else if (FACED[S.k]) face(c, b.r * (S.k === "star" ? .45 : .6), S.k); c.restore();
}
function ghostBlock(D, x, y, rot) { const b = mkBlock(D.held.k, D.L.sz, D.L.fr, x, y, rot * Math.PI / 4); worldOf(b); b.id = D.placed; return b; }
function windHud(c, D) {
  const w = windNow(D), a = Math.min(3, Math.ceil(Math.abs(w) / (D.L.wind / 3 + .01))); c.font = "800 14px Inter,system-ui,sans-serif"; c.textBaseline = "middle";
  rr(c, 8, 8, 84, 28, 14); c.fillStyle = "rgba(20,14,40,.72)"; c.fill(); c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText("💨 " + (w < 0 ? "←".repeat(a) : "→".repeat(a)), 16, 23); c.textAlign = "center"; c.textBaseline = "alphabetic";
}
function paint(c, D, tm, dk, withBg) {
  const sk = SKN(), cam = D ? D.cam : 0; if (withBg !== false) { if (sk.bg) sk.bg(c, W, H, tm, dk, cam); else bgBasic(c, W, H, tm, dk, cam); } if (!D) return;
  const sh = D.shake > 0 ? Math.sin(D.time * 70) * 4 * D.shake : 0;
  c.save(); c.translate(sh, -cam);
  (sk.tbl || tblBasic)(c, D.tb, D.L, tm, dk);
  if (D.hMax > 0) { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(0, TOP - D.hMax); c.lineTo(W, TOP - D.hMax); c.stroke(); c.setLineDash([]);
    c.font = "800 12px Inter,system-ui,sans-serif"; c.fillStyle = "rgba(255,255,255,.85)"; c.textAlign = "right"; c.fillText(cmOf(D) + " cm", W - 6, TOP - D.hMax - 5); c.textAlign = "center"; }
  for (const b of D.blocks) paintBlock(c, b, sk);
  if (D.held && !D.over) {
    const h = D.held, x = heldX(D), gb = ghostBlock(D, x, h.y, h.rot); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, cam - 10); c.lineTo(x, h.y - h.r * .8); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.28)"; c.setLineDash([3, 8]); c.beginPath(); c.moveTo(x, h.y + h.r); c.lineTo(x, TOP + 6); c.stroke(); c.setLineDash([]); paintBlock(c, gb, sk);
  }
  c.restore();
  const tx = T("rule", { n: D.N - D.placed }); c.font = "800 16px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + 40, rx = (W - tw) / 2 + (D.L.wind ? 38 : 0);
  rr(c, rx, 8, tw, 32, 16); c.fillStyle = "rgba(20,14,40,.72)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = "#ffd24a"; c.fillRect(rx + 12, 18, 12, 12); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(tx, rx + 30, 25); c.textAlign = "center"; c.textBaseline = "alphabetic";
  if (D.L.wind) windHud(c, D);
  if (D.flash > 0) { c.fillStyle = "rgba(255,60,60," + D.flash * .26 + ")"; c.fillRect(0, 0, W, H); }
  if (sk.fx) sk.fx(c, W, H, tm, dk);
}
function draw() { if (!ctx || !cv.width) return; const D = G, c = ctx; c.setTransform(SC, 0, 0, SC, 0, 0); c.clearRect(0, 0, W, H); paint(c, D, D ? D.time : 0, isDark()); }
function fitCanvas() {
  const w = $("cvw"); if (!w) return; const aw = w.clientWidth, ah = w.clientHeight; if (!aw || !ah) return;
  const s = Math.min(aw / W, ah / H), dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = Math.floor(W * s) + "px"; cv.style.height = Math.floor(H * s) + "px"; cv.width = Math.floor(W * s * dpr); cv.height = Math.floor(H * s * dpr); SC = cv.width / W; draw();
}
new ResizeObserver(fitCanvas).observe($("cvw"));
const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
let down = null;
cv.addEventListener("pointerdown", e => { const D = G; if (!D || D.over || paused || D.state !== "ready") return; if (e.pointerType === "mouse" && e.button !== 0) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} down = { p: pt(e), drag: false }; });
cv.addEventListener("pointermove", e => {   /* kéo ngang: khối đi theo ngón tay, nhả tay là thả */
  const D = G; if (!down || !D || D.over || !D.held) return; const p = pt(e); if (Math.abs(p[0] - down.p[0]) > 8) down.drag = true; if (down.drag) D.drag = p[0];
});
const upAt = e => {
  const D = G; if (!down) return; const f = down; down = null; if (!D || D.over || e.type === "pointercancel") { if (D) D.drag = null; return; }
  if (D.state === "ready" && D.held) { dropNow(D); hud(); } else D.drag = null;
};
cv.addEventListener("pointerup", upAt); cv.addEventListener("pointercancel", upAt);
addEventListener("keydown", e => {
  const D = G; if (!D || D.over || $("game").hidden || paused) return;
  if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown") { e.preventDefault(); dropNow(D); hud(); } else if (e.key === "ArrowUp" || e.key === "r" || e.key === "ArrowRight") { e.preventDefault(); rotate(D, 1); hud(); } else if (e.key === "ArrowLeft") { e.preventDefault(); rotate(D, -1); hud(); }
});
function drawCard(D) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), F = "Inter,system-ui,sans-serif", sk = SKN(), cg = sk.cg;
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, cg[0]); g.addColorStop(1, cg[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 62px " + F; x.fillText((isProSk() ? "👑 " : "🧱 ") + T("title"), 540, 100);
  const sc = 1.65, bw = W * sc, bh = H * sc, bx0 = (1080 - bw) / 2; x.save(); x.translate(bx0, 140); rr(x, 0, 0, bw, bh, 40); x.clip(); x.scale(sc, sc); paint(x, D, 3, true, true); x.restore();
  x.fillStyle = "#fff"; x.font = "800 48px " + F; x.fillText(T("scL") + " · " + shareT(D), 540, 1000); x.font = "800 170px " + F; x.fillText(Math.round(scoreOf(D)), 540, 1160);
  x.font = "800 54px " + F; x.fillStyle = "#ffd24a"; x.fillText("🏅 " + T("rt")[rankIdx(scoreOf(D))] + (D.prevBest > 0 && scoreOf(D) > D.prevBest ? "  " + T("rec") : ""), 540, 1235);
  x.fillStyle = "#fff"; x.font = "800 46px " + F; x.fillText(T("ask"), 540, 1292); x.font = "800 34px " + F; x.fillStyle = "#fff3d6"; x.fillText(location.host, 540, 1332); return c;
}
