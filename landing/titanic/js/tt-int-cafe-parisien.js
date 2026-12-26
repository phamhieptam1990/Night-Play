// Café Parisien (boong B): W0b — hành lang DÀI hẹp dọc mạn (26 x 5,4 m) như ảnh 1912: giàn mắt cáo trắng phủ trần + tường (hoa văn bánh lái trên trần),
// dây leo vừa phải, ghế mây trắng đan chân cong + bàn vuông/tròn mặt nỉ xanh, sàn ván gỗ xám trắng, cửa sổ lớn khung trắng bên mạn, tông trắng, ánh sáng ban ngày. Dựng thủ tục.
import { markSeats } from './tt-int-seats.js';
import { make } from './tt-int-kit.js';
import { materials2 } from './tt-int-tex2.js';
import { extra } from './tt-int-kit2.js';
import { mats4 } from './tt-int-tex4.js';
import { tone, win, plane, parts } from './tt-int-w0b.js';
import { archAlcoves } from './tt-int-r4.js';
import { ivy, sunlight } from './tt-int-cafe-fx.js';

const OX = -27,
  FY = 12.4,
  HX = 13,
  HZ = 2.7,
  H = 2.75;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    N = mats4(THREE),
    X = materials2(THREE, M),
    low = K.low;
  tone(K, { hemi: 0xfff6e8, k: 1.8, lamp: 0xfff8ee, pk: 0.8 });
  K.floor(-HX, -HZ, HX, HZ, N.boards, 0, 3);
  // trần: nền trắng + giàn mắt cáo hạ thấp + dầm ngang trắng + hoa văn bánh lái mỗi nhịp
  const ceil = K.ceiling(-HX, -HZ, HX, HZ, H, N.wallWhite);
  ceil.material.color.set('#c9c2b0');
  plane(K, HX * 2, HZ * 2, N.lattice, 0, H - 0.1, 0, Math.PI / 2, 0, 0.55);
  const bx = [],
    wh = [];
  for (let x = -HX + 1.3; x <= HX - 1.2; x += 2.6) {
    bx.push([x, H - 0.2, 0]);
    wh.push([x + 1.3, H - 0.13, 0]);
  }
  K.inst(new THREE.BoxGeometry(0.2, 0.22, HZ * 2), N.whitePaint, bx);
  const wg = new THREE.PlaneGeometry(1.9, 1.9);
  wg.rotateX(Math.PI / 2);
  K.inst(wg, N.wheel, wh);
  K.box(HX * 2, 0.25, 0.22, N.whitePaint, 0, H - 0.25, HZ - 0.1);
  K.box(HX * 2, 0.25, 0.22, N.whitePaint, 0, H - 0.25, -HZ + 0.1);
  // tường: trắng + giàn mắt cáo (tường trong z=+HZ và hai đầu), tường mạn z=-HZ có cửa sổ lớn khung trắng
  K.wall(-HX, HZ, HX, HZ, H, N.wallWhite, 0.8, N.wallWhite);
  K.wall(-HX, -HZ, HX, -HZ, H, N.wallWhite, 0.8, N.wallWhite);
  K.wall(HX, -HZ, HX, HZ, H, N.wallWhite, 0.8, N.wallWhite);
  K.wall(-HX, -HZ, -HX, HZ, H, N.wallWhite, 0.8, N.wallWhite);
  plane(K, HX * 2 - 0.4, 1.7, N.lattice, 0, 0.82 + 0.85, HZ - 0.15, 0, Math.PI, 0.5);
  plane(K, HX * 2 - 0.4, 0.4, N.lattice, 0, H - 0.5, HZ - 0.15, 0, Math.PI, 0.5);
  plane(K, HZ * 2, 1.9, N.lattice, HX - 0.15, 1.5, 0, 0, -Math.PI / 2, 0.5);
  plane(K, HZ * 2, 1.9, N.lattice, -HX + 0.15, 1.5, 0, 0, Math.PI / 2, 0.5);
  plane(K, HX * 2 - 0.4, 0.6, N.lattice, 0, 0.5, -HZ + 0.15, 0, 0, 0.5);
  archAlcoves(K, N.whitePaint, N.lattice, N.whitePaint, [-10, -5, 0, 5, 10].map((x) => [x + 0.4, 0.78, HZ - 0.15, -1, 0.8]));   // vòm mắt cáo lõm trên tường trong
  for (let x = -HX + 1.3; x <= HX - 1.2; x += 2.6) win(K, x, 0.62, -HZ + 0.17, 2.0, 1.7, 0, 1, N.frameWhite, 2.2, 1.9, 0.0);
  const wx = [];
  for (let x = -HX + 1.3; x <= HX - 1.2; x += 2.6) wx.push(x);
  K.inst(new THREE.BoxGeometry(2.3, 0.07, 0.22), N.whitePaint, wx.map((x) => [x, 0.6, -HZ + 0.2, 0]));
  K.inst(new THREE.BoxGeometry(0.1, 1.8, 0.12), N.whitePaint, wx.flatMap((x) => [[x - 1.15, 1.5, -HZ + 0.19, 0], [x + 1.15, 1.5, -HZ + 0.19, 0]]));
  sunlight(K, wx.map((x) => [x, 0.62, 2.32, -HZ + 0.17, 1.0]), N.sunPatch.clone(), N.beam.clone(), { sx: 0.55, kz: 1.3 });
  K.door('nha-hang-a-la-carte', 'a-la-carte', HX - 0.05, 0, 0, -1, 0);
  K.door('boong-dao-a', 'promenade-a', -HX + 0.05, 0, 0, 1, 0);
  // dây thường xuân leo giàn mắt cáo: thân dọc tường trong + hai đầu hành lang (nhiều lá nhỏ gộp 1 mesh)
  const stems = [];
  for (let x = -11.2; x <= 11.5; x += 3.7) stems.push([x + ((x * 7) % 1) * 0.6, 0.15, HZ - 0.21, 2.45, 'z'], [x + 1.1, 0.5, HZ - 0.22, 2.3, 'z']);
  stems.push([HX - 0.21, 0.2, -1.6, 2.4, 'x'], [HX - 0.21, 0.2, 1.6, 2.4, 'x'], [-HX + 0.21, 0.2, -1.6, 2.4, 'x'], [-HX + 0.21, 0.2, 1.6, 2.4, 'x']);
  ivy(K, low ? stems.filter((_, i) => i % 2 === 0) : stems, N.leaf, low ? 18 : 34);
  // ghế mây trắng + bàn mặt nỉ xanh: dải sát cửa sổ (bàn tròn) và dải trong (bàn vuông)
  const ch = [],
    tr = [],
    sq = [],
    felt = [];
  for (let x = -HX + 2.6; x <= HX - 2.6; x += 2.6) {
    const k = Math.round((x + HX) / 2.6);
    [[-HZ + 1.05, 0], [HZ - 1.15, 1]].forEach(([z, j]) => {
      (j ? sq : tr).push([x + (j ? 0.5 : 0), 0, z, 0]);
      felt.push([x + (j ? 0.5 : 0), 0.76, z]);
      const n = 3;
      for (let c = 0; c < n; c++) {
        const a = c * 2.09 + k + j * 1.0,
          cx = x + (j ? 0.5 : 0) + Math.cos(a) * 0.78,
          cz = z + Math.sin(a) * 0.74;
        if (Math.abs(cz) > HZ - 0.4) continue;
        ch.push([cx, 0, cz, Math.atan2(-Math.cos(a), -Math.sin(a)), 0.88]);
      }
    });
  }
  K.inst(parts.wickerChair(K), N.wicker, ch);
  markSeats(K, ch, 0.44);
  K.inst(parts.roundTable(K, 0.5), N.whitePaint, tr);
  K.inst(parts.rectTable(K, 0.9, 0.9), N.whitePaint, sq);
  // mặt bàn đá xám tối ôm viền gỗ trắng (viền là thân bàn trắng); bóng đèn nhỏ giữa bàn
  K.inst(new THREE.CylinderGeometry(0.47, 0.47, 0.014, 18), N.stone, tr.map((p) => [p[0], 0.757, p[2]]));
  K.inst(new THREE.BoxGeometry(0.84, 0.014, 0.84), N.stone, sq.map((p) => [p[0], 0.757, p[2]]));
  K.inst(new THREE.SphereGeometry(0.04, 6, 5), M.bulb, felt.map((p) => [p[0] + 0.1, 0.8, p[2]]).slice(0, low ? 4 : 99));
  // cọ chậu đồng ở hai đầu + đèn treo bóng trần
  const pl = [[HX - 0.8, -HZ + 0.8, 1], [HX - 0.8, HZ - 0.8, 1.05], [-HX + 0.8, HZ - 0.8, 1]];
  extra(THREE, K).palms(pl.slice(0, low ? 2 : 3));
  // đèn bóng tròn treo dây từ dầm trần + chụp đồng
  const bl = [];
  for (let x = -HX + 1.3; x <= HX - 1.2; x += 2.6) bl.push([x + 1.3, H - 0.62, 0], [x + 1.3, H - 0.62, -1.5], [x + 1.3, H - 0.62, 1.5]);
  K.inst(new THREE.SphereGeometry(0.09, 7, 5), M.bulb, bl);
  K.inst(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 4), M.brass, bl.map((p) => [p[0], p[1] + 0.31, p[2]]));
  K.inst(new THREE.CylinderGeometry(0.05, 0.08, 0.07, 8), M.brass, bl.map((p) => [p[0], p[1] + 0.1, p[2]]));
  [-9, -3, 3, 9].forEach((x) => K.lamp(x, 2.3, 0, 12, 9, 0));
  K.people([[1.7, 0, 0.4, 2, 'f'], [2.4, 0, -0.2, 5, 'm'], [-5.5, 0, 0.3, 1, 'f']].slice(0, low ? 2 : 3));
  K.walkAuto(-HX + 0.7, -HZ + 0.5, HX - 0.7, HZ - 0.5);
  K.spawn(HX - 2.0, 0, 0, Math.PI);
  return K.finish();
}
