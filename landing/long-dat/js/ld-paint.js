// Vẽ tấm nền mặt cắt (canvas 2D, một lần): trời + cỏ, đất có lớp, hang đá, nước ngầm, cột địa tầng 12 kỷ. Tất cả là minh hoạ, không có số đo.
import { ZH, SKY } from './ld-zones.js';
import { PERIODS, dAtMa, COL_MAX } from './ld-eras.js';

export const SPAN = SKY + 4 * ZH + 4; // tổng chiều cao (đơn vị cảnh): trời + 4 tầng + đệm dưới cùng
const rng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export function paintBackdrop(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d'),
    R = rng(11),
    ppu = h / SPAN,
    Y = (u) => (SKY + u) * ppu,
    rn = (a, b) => a + R() * (b - a);
  const grad = (y0, y1, stops) => {
    const g = x.createLinearGradient(0, Y(y0), 0, Y(y1));
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    x.fillStyle = g;
    x.fillRect(0, Y(y0), w, Y(y1) - Y(y0) + 1);
  };
  const dots = (y0, y1, n, cols, r0, r1, al) => {
    for (let i = 0; i < n; i++) {
      x.globalAlpha = al * rn(0.4, 1);
      x.fillStyle = cols[(R() * cols.length) | 0];
      const r = rn(r0, r1);
      x.fillRect(rn(0, w), rn(Y(y0), Y(y1)), r, r);
    }
    x.globalAlpha = 1;
  };
  const wavy = (u, amp, col, lw, al, ph = 0) => {
    x.strokeStyle = col;
    x.lineWidth = lw;
    x.globalAlpha = al;
    x.beginPath();
    for (let px = 0; px <= w; px += 12) {
      const yy = Y(u) + Math.sin(px * 0.011 + ph) * amp + Math.sin(px * 0.037 + ph * 2) * amp * 0.4;
      px ? x.lineTo(px, yy) : x.moveTo(px, yy);
    }
    x.stroke();
    x.globalAlpha = 1;
  };
  // trời + đồi xa + cỏ
  grad(-SKY, 0, [
    [0, '#5fa9e6'],
    [1, '#d4eefb']
  ]);
  x.fillStyle = '#8fc486';
  x.beginPath();
  x.moveTo(0, Y(0));
  for (let px = 0; px <= w; px += 16) x.lineTo(px, Y(-1.6 - 0.9 * Math.sin(px * 0.006) - 0.5 * Math.sin(px * 0.019 + 1)));
  x.lineTo(w, Y(0));
  x.fill();
  // đất: mùn tối trên cùng, lớp đất, lớp sét sáng hơn, đá mẹ, rồi chuyển sang đá hang
  grad(0, ZH, [
    [0, '#35220f'],
    [0.05, '#4a3020'],
    [0.22, '#74502e'],
    [0.45, '#5f4128'],
    [0.7, '#7a5b3c'],
    [0.88, '#473a30'],
    [1, '#262833']
  ]);
  dots(0, ZH, Math.round((w * h) / 150), ['#2a1a0e', '#8a6340', '#9c7b55', '#3a281a', '#b79a74'], 1, 3, 0.55);
  for (let i = 0; i < 70; i++) {
    const cx = rn(0, w),
      cy = rn(Y(0.8), Y(ZH * 0.95)),
      rx = rn(5, 17) * (ppu / 24),
      ry = rx * rn(0.55, 0.9);
    x.fillStyle = ['#a99880', '#8c7e6a', '#b8a58a'][(R() * 3) | 0];
    x.strokeStyle = 'rgba(30,20,12,.55)';
    x.lineWidth = 1.5;
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, rn(0, 3), 0, 6.3);
    x.fill();
    x.stroke();
  }
  [1.4, 4.4, 9.4].forEach((u, i) => wavy(u, 6 * (ppu / 24), '#20130a', 2.5, 0.35, i * 2));
  x.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    let px = rn(0, w),
      py = Y(0),
      a = Math.PI / 2 + rn(-0.5, 0.5);
    const len = rn(5, 14) * ppu;
    x.strokeStyle = '#c4a87a';
    x.globalAlpha = 0.5;
    x.lineWidth = rn(1.2, 3.4);
    x.beginPath();
    x.moveTo(px, py);
    for (let s = 0; s < 14; s++) {
      a += rn(-0.35, 0.35);
      px += (Math.cos(a) * len) / 14;
      py += (Math.sin(a) * len) / 14;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  x.globalAlpha = 1;
  x.fillStyle = '#4e9a3a';
  x.fillRect(0, Y(-0.35), w, Y(0.25) - Y(-0.35));
  for (let px = 0; px < w; px += 5) {
    x.strokeStyle = ['#3f8a30', '#68b04a', '#57a03c'][((px / 5) % 3) | 0];
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(px, Y(0));
    x.lineTo(px + rn(-4, 4), Y(-rn(0.5, 1.1)));
    x.stroke();
  }
  // hang đá: lòng hang rất tối, vách hai bên có mặt cắt
  const wall = (u0, u1, base, dark) => {
    for (const side of [0, 1]) {
      x.beginPath();
      x.moveTo(side ? w : 0, Y(u0));
      for (let yy = Y(u0); yy <= Y(u1); yy += 14) {
        const e = w * (0.13 + 0.07 * Math.sin(yy * 0.012 + side * 2) + 0.04 * Math.sin(yy * 0.041) + rn(0, 0.012));
        x.lineTo(side ? w - e : e, yy);
      }
      x.lineTo(side ? w : 0, Y(u1));
      x.closePath();
      x.fillStyle = base;
      x.fill();
    }
    for (let i = 0; i < 260; i++) {
      const yy = rn(Y(u0), Y(u1)),
        px = R() < 0.5 ? rn(0, w * 0.22) : w - rn(0, w * 0.22),
        s = rn(6, 26) * (ppu / 24);
      x.fillStyle = R() < 0.5 ? dark : 'rgba(255,255,255,.07)';
      x.globalAlpha = 0.5;
      x.beginPath();
      x.moveTo(px, yy);
      x.lineTo(px + s, yy + rn(-s, s));
      x.lineTo(px + rn(-s, s), yy + s);
      x.fill();
    }
    x.globalAlpha = 1;
  };
  grad(ZH, 2 * ZH, [
    [0, '#2c303c'],
    [0.12, '#2a3146'],
    [1, '#1a2030']
  ]);
  wall(ZH - 0.5, 2 * ZH + 1.5, '#4d5873', 'rgba(8,10,18,.5)');
  dots(ZH, 2 * ZH, 400, ['#9fd8ff', '#d8f0ff'], 1, 2, 0.45);
  // nước ngầm: không khí hang ở trên cùng, mặt nước, rồi xanh thẫm dần
  grad(2 * ZH, 2 * ZH + 1.6, [
    [0, '#0c1018'],
    [1, '#141a28']
  ]);
  grad(2 * ZH + 1.6, 3 * ZH, [
    [0, '#1f7482'],
    [0.2, '#0f4a60'],
    [0.6, '#06263a'],
    [1, '#020f1a']
  ]);
  wall(2 * ZH, 3 * ZH + 1, '#2a4256', 'rgba(0,10,20,.45)');
  for (let i = 0; i < 70; i++) wavy(2 * ZH + 2 + rn(0, ZH * 0.45), rn(4, 9) * (ppu / 24), '#9be8f2', 1.5, rn(0.04, 0.1), rn(0, 6));
  wavy(2 * ZH + 1.6, 3 * (ppu / 24), '#cff8ff', 3, 0.75, 1);
  // cột địa tầng: 12 kỷ, ranh giới lượn sóng, hạt mịn
  const col = (d) => 3 * ZH + (d / COL_MAX) * ZH;
  PERIODS.forEach((p, i) => {
    const u0 = col(dAtMa(p.ma[0])),
      u1 = i === PERIODS.length - 1 ? 4 * ZH + 4 : col(dAtMa(p.ma[1]));
    x.fillStyle = p.color;
    x.fillRect(0, Y(u0), w, Y(u1) - Y(u0) + 1);
    x.fillStyle = 'rgba(80,62,44,.5)';
    x.fillRect(0, Y(u0), w, Y(u1) - Y(u0) + 1);
    dots(u0, u1, Math.round(((u1 - u0) * ppu * w) / 90), ['rgba(0,0,0,.18)', 'rgba(255,255,255,.2)'], 1, 2.5, 0.6);
    for (let k = 0; k < (u1 - u0) * 1.4; k++) wavy(u0 + rn(0, u1 - u0), 3 * (ppu / 24), '#000', 1, 0.07, rn(0, 6));
    wavy(u0, 4 * (ppu / 24), '#1a1008', 3, 0.45, i);
  });
  grad(3 * ZH, 3 * ZH + 1.6, [
    [0, 'rgba(2,12,22,1)'],
    [1, 'rgba(2,12,22,0)']
  ]);
  return c;
}
