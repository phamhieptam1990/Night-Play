// Buồng nồi hơi (Tank Top): nồi hơi hai đầu nằm dọc tàu (đường kính ~4,8 m), mỗi đầu 3 cửa lò đang cháy, hành lang đốt than giữa hai hàng, ống khói dẫn lên trần, đống than,
// thợ đốt than, hầm than kề bên (đưa than qua cửa trượt). Ánh sáng chính là lửa đỏ cam từ cửa lò, đèn làm việc rất yếu. Dựng thủ tục (số liệu: facts.json: 29 nồi hơi, 159 lò).
import { make3 } from './tt-int-kit3.js';

const OX = 30,
  FY = -8.6,
  HX = 14,
  HZ = 11,
  H = 8.2;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.tread, wall: X.steel, ceil: X.steelBlack, tile: 2 });
  K.floor(-HX, HZ, HX, HZ + 0.01, X.tread, 0.01);
  // lan can sắt + cột chống dọc theo hai mạn, dầm trần
  for (let x = -HX + 3; x < HX; x += 7) {
    K.box(0.5, H, 0.5, X.steelBlack, x, 0, -HZ + 0.4);
    K.box(0.5, H, 0.5, X.steelBlack, x, 0, HZ - 0.4);
    K.box(0.35, 0.5, HZ * 2, X.steelBlack, x, H - 0.5, 0);
  }
  // nồi hơi: 2 hàng x 3; thân thép + 3 cửa lò mỗi đầu (khối phát sáng), ống thông lên trần
  const doorG = new T.BoxGeometry(0.1, 0.38, 0.52),
    frameG = new T.BoxGeometry(0.16, 0.62, 0.8),
    ashG = new T.BoxGeometry(0.14, 0.2, 0.7),
    gaugeG = new T.CylinderGeometry(0.13, 0.13, 0.08, 14);
  const dr = [],
    fr = [],
    ash = [],
    ga = [],
    ZS = [-7.6, 0, 7.6];
  [-6.2, 6.2].forEach((cx) =>
    ZS.forEach((cz) => {
      K.hcyl(2.4, 6.0, 'x', X.steelRust, cx, 2.9, cz, 28);
      [-2.4, 0, 2.4].forEach((o) => K.hcyl(2.43, 0.12, 'x', X.steelBlack, cx + o, 2.9, cz, 28));
      K.box(6.2, 0.5, 1.2, X.steelBlack, cx, 0, cz);
      K.cyl(0.85, 0.85, H - 5.3, 14, X.steelRust, cx, 5.2, cz);
      K.cyl(1.0, 1.0, 0.18, 14, X.steelBlack, cx, H - 0.2, cz);
      [-1, 1].forEach((e) => {
        const fx = cx + e * 3.05;
        K.box(0.3, 2.8, 4.4, X.steelBlack, fx, 0.4, cz);
        [-1.35, 0, 1.35].forEach((dz) => {
          fr.push([fx + e * 0.2, 1.65, cz + dz]);
          dr.push([fx + e * 0.27, 1.65, cz + dz]);
          ash.push([fx + e * 0.2, 0.95, cz + dz]);
        });
        ga.push([fx + e * 0.15, 2.95, cz - 0.7], [fx + e * 0.15, 2.95, cz + 0.7]);
      });
    })
  );
  K.inst(frameG, X.cast, fr);
  const fire = K.inst(doorG, X.fire, dr);
  if (fire) fire.name = 'tt-fire-doors';                  // thợ đốt 3D (tt-crowd-live.js) đứng trước các cửa này
  K.inst(ashG, X.cast, ash);
  K.inst(gaugeG, M.brass, ga);
  // đường ống trần
  [-6, -1.8, 4.2].forEach((z, i) => K.hcyl(0.22 + i * 0.05, HX * 2, 'x', X.steelBlack, 0, H - 1.1, z, 10));
  [-8, 0, 8].forEach((x) => K.hcyl(0.18, HZ * 2, 'z', X.steelBlack, x, H - 1.9, 0, 10));
  [-12, 12].forEach((x) => K.pipe([x, 0.3, -HZ + 0.8], [x, H - 1.1, -HZ + 0.8], 0.16, X.copper));
  // than: đống ở ba hành lang (hình cầu dẹt InstancedMesh), thùng chứa than + xẻng
  const lumps = [];
  [-11.4, 0, 11.4].forEach((ax, ai) => {
    if (ai === 1) return;
    for (let i = 0; i < (low ? 4 : 8); i++) lumps.push([ax + ((i * 37) % 9) / 3 - 1.5, 0.08, (i % 2 ? 1 : -1) * (4.2 + ((i * 53) % 11) / 5), i, 0.28 + ((i * 17) % 7) / 20]);
  });
  K.inst(new T.IcosahedronGeometry(0.8, 1), X.coal, lumps);
  [-1, 1].forEach((sg) => {
    K.box(1.6, 0.9, 2.6, X.coal, sg * 12.4, 0, 7.2);
    K.box(1.7, 0.12, 2.7, X.steelBlack, sg * 12.4, 0.9, 7.2);
  });
  // thợ đốt than đang xúc: cạnh cửa lò hai hành lang gần
  K.figures(
    [
      [-3.9, 0, -7.6, 1.57],
      [3.9, 0, 0, -1.57],
      [-3.9, 0, 7.6, 1.57],
      [-9.5, 0, 0, -1.57],
      [10, 0, -7.6, 1.57]
    ].slice(0, low ? 3 : 5),
    's'
  );
  // hầm than kề bên: phòng nhỏ chất than, cửa trượt thép ở tường mạn phải (z=+HZ), lối đưa than
  K.room(-4, HZ, 4, HZ + 6, 4.4, { floor: X.coal, wall: X.steelBlack, ceil: X.steelBlack, skipS: true, tile: 3 });
  K.wall(-HX, HZ, -4, HZ, H, X.steel, 0, M.oak);
  K.wall(4, HZ, HX, HZ, H, X.steel, 0, M.oak);
  K.box(8, 1.9, 5.2, X.coal, 0, 0, HZ + 3.1);
  K.box(8.2, 0.1, 0.1, X.steelBlack, 0, 3.7, HZ + 0.3);
  K.box(0.3, 2.4, 0.3, X.steelBlack, -2, 0, HZ);
  K.box(0.3, 2.4, 0.3, X.steelBlack, 2, 0, HZ);
  K.box(4, 2.3, 0.18, X.steel, -2, 0, HZ + 0.02).position.x = -2.2;
  K.box(2, 0.08, 0.5, X.coal, 0.1, 0.3, HZ - 0.4);
  // cửa kín nước sang khoang máy (mặt sau, tường x=-HX) và cửa tới khoang kín nước
  K.sdoor('bl-engine', 'khoang-may', -HX + 0.12, 0, 0, 1, 0, true, 1.2, 2.0);
  K.sdoor('bl-wt', 'khoang-kin', HX - 0.12, 0, -4, -1, 0, true);
  // ánh sáng: lửa ở 3 hành lang (đỏ cam), 3 đèn lồng làm việc vàng yếu
  K.light(-11.4, 1.7, 0, 0xff5a1c, 120, 16, 1.4);
  K.light(0, 1.7, 0, 0xff6a24, 130, 17, 1.4);
  K.light(11.4, 1.7, 0, 0xff5a1c, 120, 16, 1.4);
  [-8, 8].forEach((z) => K.light(0, 6.2, z, 0x8fa0c0, 14, 24, 1.1)); // phản sáng lạnh từ trần, để thân nồi hơi không đen
  [-11.4, 0, 11.4].forEach((x) => {
    K.pool(x, 0.04, 0, 3.6, 0.7, '#ff5a20');
    K.lamp(x, 3.3, 9.8, 6, 8);
  });
  K.walk(-HX + 1.2, -HZ + 1.0, -9, HZ - 0.9);
  K.walk(-3.3, -HZ + 1.0, 3.3, HZ - 0.9);
  K.walk(9, -HZ + 1.0, HX - 1.2, HZ - 0.9);
  ZS.forEach((z, i) => {
    if (i < 2) {
      K.walk(-9, z + 2.5, -3.3, ZS[i + 1] - 2.5);
      K.walk(3.3, z + 2.5, 9, ZS[i + 1] - 2.5);
    }
  });
  K.walk(-3, HZ, 3, HZ + 4.2);
  K.spawn(0, 0, -9.2, 1.57);
  const hemi = K.R.lights[0];
  return K.finish3({
    onTod: () => {
      hemi.color.setHex(0x8fa0c0); // phản sáng lạnh nhạt từ vách thép, tương phản với lửa
      hemi.groundColor.setHex(0x5a463c);
      hemi.intensity = 0.9;
    }
  });
}
