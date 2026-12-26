// Vẽ mặt cắt tổ dưới đất (canvas 2D) từ species.nest.rooms: khối đất bị cắt, đường hầm, buồng (độ sâu theo dữ liệu, vị trí ngang là bố cục minh hoạ), gò mối trên mặt đất.
import { yOf } from './ld-zones.js';

export const NW = 12; // bề rộng tấm tổ (đơn vị cảnh)
// bố cục minh hoạ: x của từng buồng, đường hầm [[x, độ sâu m]], buồng phụ [x, độ sâu, bán kính], gò mối, màu buồng đặc biệt
export const LAYOUT = {
  'kien-cat-la': {
    x: { cua: 0, nam: -2.2, rac: 2.4 },
    tun: [
      [
        [0, 0],
        [0, 0.7],
        [-2.2, 1.5]
      ],
      [
        [0, 0.7],
        [1.1, 1.9],
        [2.4, 3]
      ],
      [
        [-2.2, 1.5],
        [-4, 1.1]
      ],
      [
        [-2.2, 1.5],
        [-1.6, 2.6]
      ],
      [
        [2.4, 3],
        [4, 2.4]
      ]
    ],
    extra: [
      [-4, 1.1, 0.7],
      [-1.6, 2.6, 0.7],
      [4, 2.4, 0.65],
      [3.4, 1.3, 0.55]
    ],
    kind: { nam: 'fungus', rac: 'refuse' },
    ants: '#f0b26a'
  },
  'moi-macrotermes': {
    x: { ong: 2.1, nam: -2.3, vua: 0 },
    mound: true,
    tun: [
      [
        [2.1, 0.5],
        [1.2, 1],
        [0, 1.5]
      ],
      [
        [-2.3, 1],
        [-1.2, 1.2],
        [0, 1.5]
      ],
      [
        [-2.3, 1],
        [-3.8, 0.6]
      ],
      [
        [2.1, 0.5],
        [3.6, 0.9]
      ]
    ],
    extra: [
      [-3.8, 0.6, 0.55],
      [3.6, 0.9, 0.55]
    ],
    kind: { nam: 'fungus', vua: 'royal', ong: 'vent' },
    ants: '#f7ecd2'
  },
  'cho-dong-co': {
    x: { go: 0, canh: -2.4, con: 2.2 },
    crater: true,
    tun: [
      [
        [0, 0],
        [0, 1],
        [-2.4, 1]
      ],
      [
        [0, 1],
        [0, 1.8],
        [2.2, 2.5]
      ],
      [
        [-2.4, 1],
        [-3.6, 1.6]
      ]
    ],
    extra: [
      [-3.6, 1.6, 0.6],
      [3.6, 1.1, 0.55]
    ],
    kind: { con: 'nursery' }
  },
  'lung-chau-au': {
    x: { cua: -3.4, ham: -0.8, ngu: 2.4 },
    entr2: 3.9,
    tun: [
      [
        [-3.4, 0],
        [-3.4, 0.5],
        [-0.8, 1]
      ],
      [
        [-0.8, 1],
        [0.8, 1.5],
        [2.4, 2]
      ],
      [
        [3.9, 0],
        [3.9, 0.7],
        [2.4, 2]
      ],
      [
        [-0.8, 1],
        [-1.8, 1.8]
      ]
    ],
    extra: [[-1.8, 1.8, 0.6]],
    kind: { ngu: 'nursery' }
  }
};
export const ROOM_RX = 1.5,
  ROOM_RY = 0.82;
export function nestFrame(sp) {
  const L = LAYOUT[sp.id],
    maxD = Math.max(...sp.nest.rooms.map((r) => r.depth)),
    top = L?.mound ? 4.7 : 1.2,
    bot = yOf('hang-nong', Math.min(10, maxD * 1.2 + 0.9)) - 0.5;
  return { L, top, bot, H: top - bot };
}
export function paintNest(sp, ppu) {
  const { L, top, H } = nestFrame(sp),
    w = Math.round(NW * ppu),
    h = Math.round(H * ppu),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  const X = (ux) => (ux + NW / 2) * ppu,
    Y = (uy) => (top - uy) * ppu,
    P = (pt) => [X(pt[0]), Y(yOf('hang-nong', pt[1]))],
    rn = (a, b) => a + Math.random() * (b - a);
  const g = x.createLinearGradient(0, Y(0), 0, h);
  g.addColorStop(0, '#8b6239');
  g.addColorStop(0.5, '#6e4b2c');
  g.addColorStop(1, '#4a3320');
  x.beginPath();
  x.moveTo(0, Y(0));
  x.lineTo(w, Y(0));
  for (let px = w; px >= 0; px -= 18) x.lineTo(px, h - 3 - rn(0, 9));
  x.closePath();
  x.fillStyle = g;
  x.fill();
  for (let i = 0; i < (w * h) / 90; i++) {
    x.fillStyle = ['rgba(30,18,8,.35)', 'rgba(220,190,140,.3)', 'rgba(110,80,50,.4)'][(Math.random() * 3) | 0];
    x.fillRect(rn(0, w), rn(Y(0), h), rn(1, 3), rn(1, 3));
  }
  x.lineWidth = 4;
  x.strokeStyle = 'rgba(25,14,6,.7)';
  x.stroke();
  x.fillStyle = '#4e9a3a';
  x.fillRect(0, Y(0) - 7, w, 9);
  for (let px = 0; px < w; px += 6) {
    x.strokeStyle = px % 12 ? '#68b04a' : '#3f8a30';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(px, Y(0) - 4);
    x.lineTo(px + rn(-3, 3), Y(0) - rn(10, 22));
    x.stroke();
  }
  if (L?.mound) {
    // gò mối: thân hình chuông + ống thông khí nhô lên
    const mg = x.createLinearGradient(0, Y(4.3), 0, Y(0));
    mg.addColorStop(0, '#d8bc8c');
    mg.addColorStop(1, '#a98558');
    x.fillStyle = mg;
    x.strokeStyle = 'rgba(60,40,20,.7)';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(X(-4.2), Y(0));
    x.bezierCurveTo(X(-3.4), Y(2.2), X(-1.6), Y(3.9), X(0.2), Y(4.3));
    x.bezierCurveTo(X(1.8), Y(3.7), X(3.4), Y(2), X(4.2), Y(0));
    x.closePath();
    x.fill();
    x.stroke();
    for (const [sx, sh] of [
      [-1.7, 0.6],
      [1.2, 0.8],
      [2.4, 0.4]
    ]) {
      x.fillStyle = '#c4a272';
      x.fillRect(X(sx) - 7, Y(2.6 + sh) - 16, 14, 30);
    }
  }
  if (L?.crater) {
    x.fillStyle = '#9a7648';
    x.beginPath();
    x.ellipse(X(0), Y(0) - 3, 0.9 * ppu, 0.28 * ppu, 0, Math.PI, 0);
    x.fill();
  }
  const curve = (pts, wd, col) => {
    const q = pts.map(P);
    x.strokeStyle = col;
    x.lineWidth = wd;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(...q[0]);
    for (let i = 1; i < q.length; i++) {
      const m = [(q[i - 1][0] + q[i][0]) / 2, (q[i - 1][1] + q[i][1]) / 2];
      x.quadraticCurveTo(q[i - 1][0], q[i - 1][1], ...m);
    }
    x.lineTo(...q[q.length - 1]);
    x.stroke();
  };
  (L?.tun || []).forEach((p) => {
    curve(p, 0.46 * ppu, '#3b2515');
    curve(p, 0.34 * ppu, '#1d1209');
  });
  const chamber = (cx, cy, rx, ry, kind) => {
    x.fillStyle = '#3b2515';
    x.beginPath();
    x.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, 6.3);
    x.fill();
    x.fillStyle = kind === 'refuse' ? '#2a1d12' : '#1d1209';
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, 0, 0, 6.3);
    x.fill();
    if (kind === 'fungus')
      for (let i = 0; i < 26; i++) {
        x.fillStyle = ['#d9d4b4', '#bdb78e', '#e9e6cf'][i % 3];
        x.beginPath();
        x.arc(cx + rn(-0.8, 0.8) * rx, cy + rn(-0.7, 0.7) * ry, rn(5, 11), 0, 6.3);
        x.fill();
      }
    if (kind === 'refuse')
      for (let i = 0; i < 30; i++) {
        x.fillStyle = ['#4a3a22', '#5c4a2a', '#3a4a22'][i % 3];
        x.fillRect(cx + rn(-0.8, 0.8) * rx, cy + rn(-0.5, 0.7) * ry, rn(3, 8), rn(2, 5));
      }
    if (kind === 'royal') {
      x.fillStyle = '#f2e6c8';
      x.beginPath();
      x.ellipse(cx, cy + ry * 0.15, rx * 0.5, ry * 0.45, 0, 0, 6.3);
      x.fill();
      x.fillStyle = '#c9b88a';
      x.fillRect(cx - rx * 0.5, cy + ry * 0.45, rx, 3);
    }
    if (kind === 'nursery')
      for (let i = 0; i < 7; i++) {
        x.fillStyle = '#e8dcc0';
        x.beginPath();
        x.ellipse(cx + (i - 3) * rx * 0.22, cy + ry * 0.4, 9, 6, 0, 0, 6.3);
        x.fill();
      }
    if (kind === 'vent')
      for (let i = -2; i <= 2; i++) {
        x.strokeStyle = '#4a3320';
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(cx + i * rx * 0.3, cy - ry);
        x.lineTo(cx + i * rx * 0.3, cy + ry);
        x.stroke();
      }
  };
  (L?.extra || []).forEach(([ex, d, r]) => {
    const [px, py] = P([ex, d]);
    chamber(px, py, r * ppu, r * 0.62 * ppu, '');
  });
  const rooms = sp.nest.rooms.map((r) => {
    const ux = L?.x[r.id] ?? 0,
      uy = yOf('hang-nong', r.depth),
      [px, py] = P([ux, r.depth]);
    if (r.depth > 0.05 || r.id === 'ong') chamber(px, py, ROOM_RX * ppu, ROOM_RY * ppu, L?.kind?.[r.id]);
    else {
      x.fillStyle = '#1d1209';
      x.beginPath();
      x.ellipse(px, py - 2, 0.55 * ppu, 0.16 * ppu, 0, 0, 6.3);
      x.fill();
    }
    return { id: r.id, x: ux, y: uy, name: r.name, role: r.role, depth: r.depth };
  });
  if (L?.entr2 != null) {
    x.fillStyle = '#1d1209';
    x.beginPath();
    x.ellipse(X(L.entr2), Y(0) - 2, 0.55 * ppu, 0.16 * ppu, 0, 0, 6.3);
    x.fill();
  }
  return { canvas: c, rooms, tun: (L?.tun || []).map((p) => p.map((pt) => [pt[0], yOf('hang-nong', pt[1])])) };
}
