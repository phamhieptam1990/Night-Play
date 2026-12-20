// Lớp hiệu ứng 2D phủ lên cảnh 3D (canvas #vt-fx, chỉ vẽ khi có hiệu ứng): sao kéo vệt (bước nhảy), plasma khi hạ cánh, bụi bung, loé sáng; khung letterbox 2.39:1.
// Số hạt theo bậc chất lượng.
import { cfg } from './vt-quality.js';

export function createFx(host) {
  const cv = document.createElement('canvas'); cv.id = 'vt-fx'; cv.setAttribute('aria-hidden', 'true'); host.append(cv);
  const top = document.createElement('div'), bot = document.createElement('div'); top.className = 'vt-lb vt-lb-t'; bot.className = 'vt-lb vt-lb-b';
  top.setAttribute('aria-hidden', 'true'); bot.setAttribute('aria-hidden', 'true'); host.append(top, bot);
  const g = cv.getContext('2d'), S = { warp: 0, plasma: 0, flash: 0, cx: 0.5, cy: 0.5, dust: [], glow: null, t: 0, dirty: true, tint: [255, 150, 70], dustCol: [190, 150, 120] };
  let W = 2, H = 2;
  const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const stars = Array.from({ length: 300 }, () => ({ a: rnd() * 6.2832, r0: rnd(), v: 0.5 + rnd() * 1.4, w: 0.6 + rnd() * 1.4 }));
  const flames = Array.from({ length: 90 }, () => ({ x: rnd(), p: rnd(), v: 0.8 + rnd() * 1.6, l: 0.12 + rnd() * 0.3, w: 1 + rnd() * 3 }));
  function lbSize() {
    const bar = Math.max(0, (innerHeight - innerWidth / 2.39) / 2), cap = innerHeight * (innerWidth < innerHeight ? 0.14 : 0.2);
    top.style.height = bot.style.height = Math.round(Math.min(bar, cap)) + 'px';
  }
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5) * 0.75; W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); S.dirty = true; lbSize();
  }
  addEventListener('resize', size); size();

  function drawWarp(v) {
    const n = Math.round(stars.length * (0.45 + 0.55 * cfg().stars)), cx = S.cx * W, cy = S.cy * H, R = Math.hypot(W, H) * 0.62; g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const s = stars[i], k = (s.r0 + S.t * s.v * (0.25 + v)) % 1, r1 = R * k * k, len = R * (0.02 + 0.36 * v) * k * s.v * 0.7, r0 = Math.max(0, r1 - len);
      const c = Math.cos(s.a), sn = Math.sin(s.a);
      g.strokeStyle = `rgba(${200 + (i % 3) * 18},${220 + (i % 2) * 14},255,${Math.min(1, 0.15 + k) * Math.min(1, v * 1.4)})`; g.lineWidth = s.w * (0.35 + k * 0.9);
      g.beginPath(); g.moveTo(cx + c * r0, cy + sn * r0); g.lineTo(cx + c * r1, cy + sn * r1); g.stroke();
    }
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5); gr.addColorStop(0, `rgba(190,215,255,${0.22 * v})`); gr.addColorStop(1, 'rgba(190,215,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  function drawPlasma(v) {
    const [r, gg, b] = S.tint, fl = 0.85 + 0.15 * Math.sin(S.t * 38) * Math.sin(S.t * 23 + 1), cx = W / 2, cy = H * 0.42;
    const gr = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.12, cx, cy, Math.hypot(W, H) * 0.62);
    gr.addColorStop(0, `rgba(${r},${gg},${b},0)`); gr.addColorStop(0.55, `rgba(${r},${gg * 0.6 | 0},${b * 0.4 | 0},${0.35 * v * fl})`); gr.addColorStop(1, `rgba(255,${gg * 0.9 | 0},${b},${0.92 * v * fl})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const n = Math.round(flames.length * (0.5 + 0.5 * cfg().stars)), R = Math.hypot(W, H) * 0.6; g.lineCap = 'round'; const ox = cx, oy = H * 0.3; // vệt lửa toả ra từ phía trên (tàu ở trước mũi)
    for (let i = 0; i < n; i++) {
      const f = flames[i], a = f.x * 6.2832, k = ((f.p + S.t * f.v * 1.3) % 1), r1 = R * (0.25 + 0.75 * k), r0 = r1 - R * f.l * v * 0.9, c = Math.cos(a), sn = Math.sin(a);
      g.strokeStyle = `rgba(255,${200 - i % 5 * 28},${120 - i % 4 * 28},${(0.2 + 0.5 * k) * v * fl})`; g.lineWidth = f.w * (0.6 + k); g.beginPath(); g.moveTo(ox + c * r0, oy + sn * r0 * 0.8); g.lineTo(ox + c * r1, oy + sn * r1 * 0.8); g.stroke();
    }
  }
  function drawGlow(o) { // loá vàng của Mặt Trời ló sau mép Trái Đất (toạ độ 0..1, có thể ngoài khung)
    const x = o.x * W, y = o.y * H, R = Math.max(W, H) * 0.55, gr = g.createRadialGradient(x, y, 0, x, y, R);
    gr.addColorStop(0, `rgba(255,236,190,${0.85 * o.a})`); gr.addColorStop(0.12, `rgba(255,196,110,${0.5 * o.a})`); gr.addColorStop(0.4, `rgba(255,150,60,${0.14 * o.a})`); gr.addColorStop(1, 'rgba(255,130,40,0)');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  }
  function drawDust(dt) {
    S.dust = S.dust.filter((p) => p.life > 0); const c = S.dustCol;
    for (const p of S.dust) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 0.985; p.r += p.gr * dt; const a = Math.max(0, p.life / p.max) * 0.7;
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      g.fillStyle = gr; g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
  }
  return {
    set warp(v) { S.warp = v; }, get warp() { return S.warp; }, set plasma(v) { S.plasma = v; }, get plasma() { return S.plasma; },
    glow(o) { S.glow = o && o.a > 0.002 ? o : null; },
    center(x, y) { S.cx = x; S.cy = y; }, tint(rgb) { S.tint = rgb; },
    flash(v = 1) { S.flash = Math.max(S.flash, v); },
    dust(col, count = 1) {
      S.dustCol = col; const n = Math.round(46 * count * (0.4 + 0.6 * cfg().stars));
      for (let i = 0; i < n; i++) {
        const side = rnd() < 0.5 ? -1 : 1, x = W * (0.5 + side * rnd() * 0.55), l = 1.6 + rnd() * 1.6;
        S.dust.push({ x, y: H * (0.78 + rnd() * 0.25), vx: side * (30 + rnd() * 150) * (0.3 + Math.abs(x / W - 0.5)), vy: -(30 + rnd() * 110), r: 24 + rnd() * 40, gr: 38 + rnd() * 60, life: l, max: l });
      }
    },
    letter(on) { top.classList.toggle('vt-on', !!on); bot.classList.toggle('vt-on', !!on); },
    update(dt) {
      S.t += dt; S.flash = Math.max(0, S.flash - dt * 2.2);
      const act = S.warp > 0.001 || S.plasma > 0.001 || S.flash > 0.001 || S.dust.length || S.glow;
      if (!act) { if (S.dirty) { g.clearRect(0, 0, W, H); S.dirty = false; } return; }
      S.dirty = true; g.clearRect(0, 0, W, H);
      if (S.warp > 0.001) drawWarp(S.warp);
      if (S.plasma > 0.001) drawPlasma(S.plasma);
      if (S.glow) drawGlow(S.glow);
      if (S.dust.length) drawDust(dt);
      if (S.flash > 0.001) { g.fillStyle = `rgba(255,252,240,${Math.min(1, S.flash)})`; g.fillRect(0, 0, W, H); }
    },
  };
}
