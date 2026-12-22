// Cầu thang hạng nhì (boong C): giếng thang ~11 x 6 m, ba tầng liên tiếp (3 nhịp chữ U, mỗi nhịp 2 vế x 14 bậc), tay vịn gỗ sồi + con tiện, thang máy lồng đồng ở tường mũi (places.json: có thêm một thang máy),
// sàn chiếu nghỉ trải thảm xanh, cửa sổ chiếu nghỉ. Gỗ sồi giản dị hơn hạng nhất, không mái kính. Mỗi bậc là một ô đi bộ. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = -42,
  FY = 3.5,
  HX = 5.5,
  HZ = 3.2,
  DH = 2.9,
  NF = 3,
  N = 14,
  TREAD = 0.3,
  RISE = DH / (2 * N);
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    T = THREE,
    TOP = NF * DH;
  const HT = TOP + 2.7;
  K.floor(-HX, -HZ, HX, HZ, M.carpetBlue, 0, 3);
  K.ceiling(-HX, -HZ, HX, HZ, HT);
  [-1, 1].forEach((s) => K.wall(-HX, s * HZ, HX, s * HZ, HT, M.oakPanel, 0));
  [-1, 1].forEach((s) => K.wall(s * HX, -HZ, s * HX, HZ, HT, M.oakPanel, 0));
  // sàn mỗi tầng (ngoài giếng thang) + cửa ra hành lang mỗi tầng
  for (let f = 0; f <= NF; f++) {
    const y = f * DH;
    K.box(2.0, 0.2, HZ * 2, M.oak, -HX + 1.0, y - 0.2, 0);
    K.floor(-HX, -HZ, -HX + 2.0, HZ, M.carpetBlue, y + 0.005, 3);
    K.box(0.6, 0.18, HZ * 2, M.oak, -HX + 2.0, y - 0.18, 0);
    if (f < NF) K.door('st2-f' + f, f === 0 ? 'cabin-hang-nhi' : f === 1 ? 'thu-vien-hang-nhi' : 'phong-hut-thuoc-2', -HX + 0.05, y, -1.6, 1, 0);
    K.walk(-HX + 0.4, -HZ + 0.5, -HX + 2.0, HZ - 0.5, y);
    if (f > 0) K.window(2, y + 1.0, HZ - 0.12, 1.4, 1.1, 0, -1);
  }
  // các nhịp: mỗi tầng 2 vế (vế đi lên +x phía z<0, vế quay lại -x phía z>0), chiếu nghỉ ở x=+3.8
  const steps = [],
    posts = [],
    bal = [];
  for (let f = 0; f < NF; f++) {
    const y0 = f * DH;
    for (let v = 0; v < 2; v++) {
      const z = v === 0 ? -1.9 : 1.9,
        d = v === 0 ? 1 : -1,
        xs = v === 0 ? -HX + 2.3 : -HX + 2.3 + N * TREAD;
      for (let k = 1; k <= N; k++) {
        const y = y0 + (v * N + k) * RISE;
        steps.push([xs + d * (k - 0.5) * TREAD, y - 0.1, z, 0, 1]);
        if (k % 2 === 0) bal.push([xs + d * (k - 0.5) * TREAD, y, z + (v === 0 ? 0.55 : -0.55), 0, 1]);
        K.walk(xs + d * (k - 1) * TREAD, z - 0.6, xs + d * k * TREAD, z + 0.6, y);
      }
      // tay vịn nghiêng
      const xa = xs,
        xb = xs + d * N * TREAD,
        ya = y0 + v * N * RISE + 0.9,
        yb = y0 + (v * N + N) * RISE + 0.9,
        zr = z + (v === 0 ? 0.55 : -0.55);
      K.pipe([xa, ya, zr], [xb, yb, zr], 0.04, M.oak, 6);
      posts.push([xa, 0, zr], [xb, 0, zr]);
    }
    // chiếu nghỉ giữa (x ở cuối vế 1)
    const yl = y0 + N * RISE;
    K.box(2.0, 0.18, HZ * 2 - 0.2, M.oak, -HX + 2.3 + N * TREAD + 0.8, yl - 0.18, 0);
    K.floor(-HX + 2.3 + N * TREAD - 0.2, -HZ + 0.1, -HX + 2.3 + N * TREAD + 1.8, HZ - 0.1, M.carpetBlue, yl + 0.005, 3);
    K.walk(-HX + 2.3 + N * TREAD - 0.2, -HZ + 0.6, HX - 0.3, HZ - 0.6, yl);
  }
  K.inst(new T.BoxGeometry(0.06, 0.9, 0.06), M.oak, bal.map((p) => [p[0], p[1], p[2], 0, 1]));
  K.inst(new T.BoxGeometry(0.2, 1.1, 0.2), M.oak, steps.length ? [[-HX + 2.3, 0.55, -1.35, 0, 1]] : []);
  K.inst(new T.BoxGeometry(0.88, 0.1, 1.1), M.oak, steps);
  // thang máy lồng đồng ở tường mũi
  K.box(0.6, HT, 1.8, M.walnut, HX - 0.3, 0, 0);
  K.box(0.12, 2.2, 1.3, M.brass, HX - 0.65, 0, 0);
  for (let i = 0; i < 6; i++) K.box(0.03, 2.0, 0.03, M.iron, HX - 0.71, 0.1, -0.55 + i * 0.22);
  K.door('st2-lift', 'cau-thang-hang-nhi', HX - 0.75, 0, 0, -1, 0);
  // đèn
  [0, 1, 2].forEach((f) => [-1, 1].forEach((s) => {
    K.mesh(new T.SphereGeometry(0.13, 8, 6), M.bulb, s * 2.5, f * DH + 2.4, 0);
    K.lamp(s * 2.5, f * DH + 2.3, 0, f === 0 ? 24 : 12, 11, 0);
  }));
  K.spawn(-HX + 1.2, 0, 0, 0);
  return K.finish3({ hemiK: 0.8 });
}
