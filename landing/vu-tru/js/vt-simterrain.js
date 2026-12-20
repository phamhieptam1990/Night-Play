// Địa hình cho toàn cảnh 360° DỰNG (vt-simpano.js): mặt đất đo theo phối cảnh thật (camera cao 1,7 m), đồi nhiều tầng + bóng ép theo hướng Mặt Trời thấp,
// núi xa đỉnh nhọn (ridged noise tuần hoàn), đá góc cạnh có bóng đổ cứng kéo dài. Mọi hàm chỉ vẽ vào canvas 2D; rng/seed cố định để kết quả lặp lại.
const TAU = Math.PI * 2;
export const rgb = (h) => { if (h.length === 4) h = '#' + [...h.slice(1)].map((c) => c + c).join(''); return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const sm = (t) => t * t * (3 - 2 * t);
function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi), a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
function vn1(x, per, seed) { const xi = Math.floor(x), f = sm(x - xi); const h = (i) => hash(((i % per) + per) % per, seed); return h(xi) + (h(xi + 1) - h(xi)) * f; }
export function rng(seed) { let s = seed | 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const LAM = [60, 18, 6, 2, 0.7, 0.22, 0.07]; // bước sóng (m) từng tầng địa hình

// mặt đất phối cảnh: sun = {az, el} rad, haze = [r,g,b,a] trộn dần về chân trời (thế giới có khí quyển)
export function paintGround(g, W, H, HZ, P, sun, haze) {
  const lit = rgb(P.g[0]), dark = rgb(P.g[1]), rows = H - HZ + 4, im = g.createImageData(W, rows), px = TAU / W, sx = Math.cos(sun.az), sz = Math.sin(sun.az), anti = sun.az + Math.PI;
  const flat = Math.max(0.1, Math.sin(sun.el) * 1.6);
  for (let y = 0; y < rows; y++) {
    const dep = Math.max(0.0035, (y - 3) * px + 0.0035), d = 1.7 / Math.tan(dep), foot = d * px, hz = haze ? Math.pow(Math.max(0, 1 - dep / 0.6), 6) * haze[3] : 0;
    for (let x = 0; x < W; x++) {
      const th = x * px, X = d * Math.cos(th), Z = d * Math.sin(th); let sl = 0, hh = 0;
      for (let o = 0; o < LAM.length; o++) {
        const lam = LAM[o], w = Math.min(1, Math.max(0, (lam / foot - 1.5) / 3)); if (w <= 0) continue; // tầng nhỏ hơn điểm ảnh -> bỏ (chống nhiễu xa)
        const u = X / lam, v = Z / lam, n1 = vn(u, v), n2 = vn(u + 0.3 * sx, v + 0.3 * sz); sl += (n1 - n2) * w * Math.pow(lam, 0.18); hh += n1 * w * 0.2;
      }
      let k = 0.5 + 0.5 * Math.tanh(sl * 1.7 + (flat - 0.42) * 1.4) * 0.92 + 0.08;
      const da = Math.abs(((th - anti + Math.PI * 3) % TAU) - Math.PI); k *= 1 + 0.55 * Math.exp(-da * da * 6); // hiệu ứng đối nghịch: sáng bừng ngược hướng Mặt Trời
      k *= 0.9 + 0.2 * hash(x, y); k = Math.min(1, Math.max(0, k + (hh - 0.3) * 0.15)); const hf = Math.max(0, 1 - dep / 0.035); k += (0.42 - k) * hf * hf; // sát chân trời: hoà về màu trung bình, hết sọc dọc
      const i = (y * W + x) * 4; let r = dark[0] + (lit[0] - dark[0]) * k, gg = dark[1] + (lit[1] - dark[1]) * k, b = dark[2] + (lit[2] - dark[2]) * k;
      if (hz > 0) { r += (haze[0] - r) * hz; gg += (haze[1] - gg) * hz; b += (haze[2] - b) * hz; }
      im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, HZ - 3);
  const R2 = rng(333); for (let i = 0; i < 9000; i++) { const t = Math.pow(R2(), 0.55), y = HZ + 2 + t * (H - HZ - 4), sz = 0.5 + t * 2.1 * R2(), lt = R2() > 0.5; g.fillStyle = lt ? `rgba(${lit[0]},${lit[1]},${lit[2]},${0.18 + t * 0.2})` : 'rgba(0,0,0,.3)'; g.fillRect(R2() * W, y, sz * 1.4, sz); } // hạt regolith mịn
}

// núi xa: 6 lớp đỉnh nhọn, lớp xa thấp/nhạt/xanh-xám dần (phối cảnh khí quyển giả), mặt hướng nắng sáng, mặt khuất tối, vân đá dọc sườn
export function paintRidges(g, W, HZ, P, sun, haze, amp = 1) {
  const lit = rgb(P.ridge[0]), dark = rgb(P.ridge[1]), sgn = Math.sin(sun.az), fog = haze ? haze.slice(0, 3) : [(lit[0] + dark[0]) * 0.36, (lit[1] + dark[1]) * 0.36, (lit[2] + dark[2]) * 0.36 + 10];
  [[11, 64, 3, 0.0], [23, 46, 5, 0.18], [37, 32, 8, 0.38], [53, 22, 12, 0.55], [71, 14, 18, 0.7], [89, 8, 27, 0.82]].forEach(([seed, a, f, far]) => {
    const hgt = (x) => { let h = 0, am = 1, fr = f; for (let o = 0; o < 4; o++) { const n = vn1(x / W * fr, Math.round(fr), seed + o); h += am * (1 - Math.abs(n * 2 - 1)); am *= 0.5; fr *= 2; } return h * a * amp; };
    const mix = far * (haze ? 0.7 * haze[3] + 0.3 : 0.5);
    for (let x = 0; x < W; x++) {
      const top = HZ - 2 - hgt(x), slope = (hgt(x + 110) - hgt(x - 110)) / 220 * 3, kk = Math.min(1, Math.max(0.1, 0.5 - slope * sgn * 0.35 + Math.sin(sun.el) * 0.3)), tex = 0.95 + 0.1 * vn(x / 70, seed);
      const col = (k) => { let r = (dark[0] + (lit[0] - dark[0]) * k) * tex, gg = (dark[1] + (lit[1] - dark[1]) * k) * tex, b = (dark[2] + (lit[2] - dark[2]) * k) * tex; r += (fog[0] - r) * mix; gg += (fog[1] - gg) * mix; b += (fog[2] - b) * mix; return `rgb(${r | 0},${gg | 0},${b | 0})`; };
      const gr = g.createLinearGradient(0, top, 0, HZ + 3); gr.addColorStop(0, col(Math.min(1, kk * 1.25))); gr.addColorStop(0.35, col(kk)); gr.addColorStop(1, col(kk * 0.55 + 0.05)); g.fillStyle = gr; g.fillRect(x, top, 1, HZ - top + 3);
    }
  });
}

// hố va chạm các cỡ trên mặt đất (ellipse theo phối cảnh): vành sáng phía nắng, lòng tối, bóng thành trong phía nắng
export function paintCraters(g, W, HZ, P, sun, n = 90) {
  const R = rng(515), pxr = W / TAU, base = rgb(P.g[0]);
  const cr = Array.from({ length: n }, () => { const d = 8 * Math.pow(24, R()); return { th: R() * TAU, d, D: Math.min(d * 0.55, 0.7 + Math.pow(R(), 2.6) * 34) }; }).sort((a, b) => b.d - a.d);
  const done = []; for (const c of cr.reverse()) { // gần trước để cái gần không bị chồng
    const pw = (c.D / c.d) * pxr * 0.5, ph = pw * Math.min(0.5, 1.7 / c.d * 2.2), x = c.th * pxr, y = HZ + Math.atan2(1.7, c.d) * pxr; if (pw < 3 || ph < 0.9 || done.some(([a, b, c]) => Math.abs(a - x) < (c + pw) * 0.9 && Math.abs(b - y) < (pw + c) * 0.25)) continue; done.push([x, y, pw]);
    const sd = Math.sin(sun.az - c.th), bd = Math.cos(sun.az - c.th), ox = sd * pw * 0.16, oy = -bd * ph * 0.22;
    for (const o of [0, -W, W]) {
      const X = x + o;
      g.save(); g.beginPath(); g.ellipse(X, y, pw, ph, 0, 0, TAU); g.clip();
      let gr = g.createLinearGradient(X - sd * pw, y + bd * ph, X + sd * pw, y - bd * ph); gr.addColorStop(0, 'rgba(255,248,236,.16)'); gr.addColorStop(0.4, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(X - pw, y - ph, pw * 2, ph * 2); g.restore(); // lòng: tối dần về phía nắng
      gr = g.createLinearGradient(X - sd * pw, y + bd * ph, X + sd * pw, y - bd * ph); gr.addColorStop(0, 'rgba(0,0,0,.28)'); gr.addColorStop(0.5, 'rgba(180,176,168,.14)'); gr.addColorStop(1, 'rgba(255,250,240,.4)');
      g.strokeStyle = gr; g.shadowColor = 'rgba(255,250,240,.35)'; g.shadowBlur = Math.min(8, 1 + ph * 0.3); g.lineWidth = Math.max(1.4, ph * 0.14); g.beginPath(); g.ellipse(X, y, pw, ph, 0, 0, TAU); g.stroke(); g.shadowBlur = 0; g.shadowColor = 'transparent'; // vành sáng phía nắng
    }
  }
}

// đá góc cạnh trên mặt phẳng đất: bóng đổ cứng kéo dài ngược hướng nắng, mặt sáng/mặt tối/mặt trên tách rõ
export function paintRocks(g, W, HZ, P, sun, n = 300) {
  const R = rng(902), base = rgb(P.rocks), pxr = W / TAU, ax = Math.cos(sun.az), az = Math.sin(sun.az), cot = 1 / Math.tan(sun.el);
  const wr = (a) => ((a + Math.PI * 3) % TAU) - Math.PI; let th0 = 0; // góc tham chiếu: đa giác không bị kéo ngang qua đường nối 0/2π
  const proj = (X, Z) => { const d = Math.hypot(X, Z); return [(th0 + wr(Math.atan2(Z, X) - th0)) * pxr, HZ + Math.atan2(1.7, d) * pxr]; };
  const rocks = Array.from({ length: n }, () => ({ th: R() * TAU, d: 5 * Math.pow(25, R()), s: 0.04 + Math.pow(R(), 4.5) * 0.85 })).sort((a, b) => b.d - a.d);
  const draw = (fn) => { fn(0); fn(-W); fn(W); };
  for (const r of rocks) {
    th0 = r.th; const X = r.d * Math.cos(r.th), Z = r.d * Math.sin(r.th), hgt = r.s * (0.45 + R() * 0.4), len = hgt * cot, lit = 0.5 - 0.5 * Math.cos(r.th - sun.az), side = Math.sin(sun.az - r.th) > 0 ? 1 : -1;
    const [x0, y0] = proj(X, Z), pw = r.s / r.d * pxr * 1.2, ph = hgt / r.d * pxr * 1.1; if (pw < 0.6) continue;
    const sh = [[X - r.s * 0.5 * -az, Z - r.s * 0.5 * ax], [X + r.s * 0.5 * -az, Z + r.s * 0.5 * ax], [X - ax * len + r.s * 0.25 * -az, Z - az * len + r.s * 0.25 * ax], [X - ax * len - r.s * 0.25 * -az, Z - az * len - r.s * 0.25 * ax]].map(([a, b]) => proj(a, b));
    draw((o) => { g.save(); g.fillStyle = 'rgba(0,0,0,.8)'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = Math.min(10, 1 + pw * 0.18); g.beginPath(); sh.forEach(([a, b], i) => (i ? g.lineTo(a + o, b) : g.moveTo(a + o, b))); g.closePath(); g.fill(); g.restore(); }); // bóng cứng lõi + viền mềm
    const m = 14, ph0 = R() * TAU, pts = Array.from({ length: m }, (_, i) => { const a = (i / m) * TAU, k = 0.62 + 0.28 * Math.sin(a * 2 + ph0) * R() + R() * 0.16; return [Math.cos(a) * pw * k, Math.sin(a) * ph * k * (a > Math.PI ? 1.15 : 0.85)]; });
    const blob = () => { g.beginPath(); const n = pts.length, mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2]; let s0 = mid(n - 1); g.moveTo(s0[0], s0[1]);
      for (let i = 0; i < n; i++) { const q = mid(i); g.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } g.closePath(); };
    const shadeCol = (k, a = 1) => `rgba(${Math.min(255, base[0] * k) | 0},${Math.min(255, base[1] * k) | 0},${Math.min(255, base[2] * k) | 0},${a})`, dark = 0.1 + 0.4 * lit, brt = 0.5 + 0.75 * lit, sx = side * -pw * 0.5;
    draw((o) => {
      g.save(); g.translate(x0 + o, y0 - ph * 0.4); blob(); const rg = g.createRadialGradient(-sx * 0.8, -ph * 0.7, 0, 0, 0, pw * 1.1); rg.addColorStop(0, shadeCol(Math.min(1.2, brt * 1.3))); rg.addColorStop(0.55, shadeCol(brt * 0.85)); rg.addColorStop(1, shadeCol(dark));
      g.fillStyle = rg; g.fill(); g.clip(); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(sx * -0.35, ph * 0.45, pw * 1.2, ph * 0.55, 0, 0, TAU); g.fill(); // đáy tối mềm
      g.restore();
    });
  }
}
