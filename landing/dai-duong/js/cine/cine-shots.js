// Thư viện cú máy (thuần toán). Mỗi cú trả về góc (yaw 0 = trước mũi, pitch > 0 = từ trên), phần thân cần lấy khung (part), độ lùi (fill), lia dọc thân (pan).
const L = (a, b, k) => a + (b - a) * k;
export const ease = (u) => u * u * (3 - 2 * u);
const TAU = Math.PI * 2, D = Math.PI / 180, START = 38 * D;

export const SHOTS = {
  // lượn đủ 360°: bắt đầu/kết thúc chếch 3/4 phía mặt, lên nhìn lưng rồi xuống nhìn bụng, tiến gần dần; 2 giây đầu lao ra từ sương
  explore: { dur: 11, cut: 'fade', at(u, ctx) {
    const k = 0.35 * u + 0.65 * ease(u), far = 1 - ease(Math.min(1, u / 0.2));
    const pitch = ctx.floor ? 0.3 + 0.24 * Math.sin(k * TAU) : 0.08 + 0.46 * Math.sin(k * TAU);
    return { yaw: START + k * TAU, pitch, part: 'all', fill: L(1.24, 1.04, ease(u)) + far * 1.1, minFit: 0.6 };
  } },
  track: { dur: 7, at: (u, c) => ({ yaw: L(78, 98, ease(u)) * D, pitch: c.floor ? 0.16 : 0.04, part: 'slab', pan: L(-0.28, 0.28, ease(u)), fill: 1.3 }) },
  head: { dur: 6.5, at: (u, c) => ({ yaw: L(48, 24, ease(u)) * D, pitch: c.floor ? 0.2 : L(0.12, 0.02, u), part: 'head', fill: L(1.9, 1.45, ease(u)) }) },
  low: { dur: 6.5, cut: 'fade', at: (u, c) => ({ yaw: L(128, 52, ease(u)) * D, pitch: c.floor ? 0.07 : L(-0.62, -0.36, u), part: 'all', fill: L(1.22, 1.05, u), minFit: 0.6 }) },
  top: { dur: 7, at: (u) => ({ yaw: L(55, 120, ease(u)) * D, pitch: L(1.08, 0.78, u), part: 'all', fill: L(1.28, 1.08, u), minFit: 0.7 }) },
  front: { dur: 6, at: (u, c) => ({ yaw: L(-12, 12, u) * D, pitch: c.floor ? 0.14 : 0.03, part: 'all', fill: L(1.9, 1.08, ease(u)) }) },
  pass: { dur: 7, at: (u, c) => ({ yaw: L(66, 108, u) * D, pitch: c.floor ? 0.14 : -0.06, part: 'all', pan: L(0.3, -0.22, u), fill: 1.12 }) },
  wide: { dur: 7.5, cut: 'fade', at: (u, c) => ({ yaw: L(52, 80, ease(u)) * D, pitch: c.floor ? 0.3 : 0.16, part: 'all', fill: L(1.25, 2.5, ease(u)), minFit: 0.6 }) },
  scale: { dur: 7, cut: 'fade', at: (u) => ({ yaw: L(80, 98, ease(u)) * D, pitch: 0.05, part: 'diver', fill: L(1.18, 1.06, u), diver: true }) },
  // vòng cuối: bay chậm mãi tới khi người xem muốn về
  loop: { dur: Infinity, at: (u, c, t) => ({ yaw: START + t * 0.11, pitch: (c.floor ? 0.26 : 0.1) + 0.16 * Math.sin(t * 0.17), part: 'all', fill: 1.14 + 0.1 * Math.sin(t * 0.13), minFit: 0.66 }) }
};
