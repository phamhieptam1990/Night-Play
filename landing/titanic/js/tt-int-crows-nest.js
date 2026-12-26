// Cột buồm trước + tổ chim (crow's nest): nhìn từ thùng quan sát ~19 m trên boong mũi, chuông đồng treo trước thùng (ba tiếng = vật ở phía trước), thang sắt trong cột, dây néo xuống mạn,
// boong mũi có hầm hàng số 1, cần cẩu và cột chống; nơi hai quan sát viên báo "tảng băng" lúc 23:39 (places.json). Dựng thủ tục; biển/trời do cảnh ngoài vẽ.
import { markPost } from './tt-int-seats.js';
import { make3 } from './tt-int-kit3.js';

const OX = 94,
  FY = 9.4,
  NEST = 19;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.bowDeck(-16, 28, 11, 14, M.pine);
  // cột buồm trước: thân ống buff, cột cao, xà ngang, đèn đỉnh cột
  K.cyl(0.44, 0.5, 23, 18, X.paintCream, 0, 0, 0);
  K.cyl(0.26, 0.4, 11, 14, X.paintCream, 0, 23, 0);
  K.box(0.12, 0.12, 5.6, X.paintCream, 0.0, 26.3, 0);
  K.mesh(new T.SphereGeometry(0.18, 10, 8), X.lampGreen, 0, 34.4, 0);
  K.mesh(new T.SphereGeometry(0.16, 10, 8), M.bulb, 0, 29, 1.2);
  K.mesh(new T.SphereGeometry(0.16, 10, 8), M.bulb, 0, 29, -1.2);
  // thang sắt trong cột (bậc) lên thùng
  const rg = [];
  for (let y = 0.6; y < NEST - 0.4; y += 0.38) rg.push([-0.52, y, 0, 0, 1]);
  K.inst(new T.BoxGeometry(0.06, 0.05, 0.5), X.steelBlack, rg);
  // thùng quan sát (tổ chim): sàn + vách tròn kín gió, mép trên gờ gỗ, ô nhìn về mũi
  K.cyl(0.9, 0.9, 0.12, 24, M.pine, 0, NEST - 0.12, 0);
  const wall = K.mesh(new T.CylinderGeometry(0.88, 0.88, 1.35, 28, 1, true, 0.6, 5.1), X.paintCream, 0, NEST + 0.55, 0);
  wall.material = wall.material.clone();
  wall.material.side = T.DoubleSide;
  K.mesh(new T.TorusGeometry(0.89, 0.05, 6, 28), M.oak, 0, NEST + 1.22, 0).rotation.x = Math.PI / 2;
  K.mesh(new T.TorusGeometry(0.88, 0.04, 6, 28), M.brass, 0, NEST - 0.05, 0).rotation.x = Math.PI / 2;
  // chuông đồng + dây kéo + điện thoại (hộp) bên cạnh
  const bell = K.mesh(new T.LatheGeometry([[0.02, 0.28], [0.12, 0.25], [0.2, 0.1], [0.26, -0.04], [0.28, -0.1], [0.0, -0.1]].map(([r, y]) => new T.Vector2(r, y)), 18), M.brass, 0.92, NEST + 1.0, 0.0);
  bell.material = bell.material.clone();
  bell.material.side = T.DoubleSide;
  K.box(0.06, 0.06, 0.35, M.brass, 0.9, NEST + 1.28, 0);
  K.cyl(0.01, 0.01, 0.5, 4, M.linen, 0.92, NEST + 0.5, 0);
  K.box(0.28, 0.4, 0.2, M.walnut, -0.55, NEST + 0.7, 0.55);
  // dây néo xuống mạn và mũi (đường mảnh)
  [
    [-7, -9],
    [-7, 9],
    [1, -10],
    [1, 10],
    [12, 0]
  ].forEach(([x, z]) => K.pipe([0, 26.2, 0], [x, 1.0, z], 0.018, X.steelBlack, 4));
  [-1, 1].forEach((s) => K.pipe([0, 22, s * 0.2], [-8, 12, s * 7.5], 0.015, X.steelBlack, 4));
  // boong mũi: hầm hàng số 1 (viền + nắp bạt), cột chống + cần cẩu hàng, tời, cọc bích
  K.box(5.4, 0.3, 4.2, M.oak, 13, 0, 0);
  K.box(5.0, 0.18, 3.8, X.green, 13, 0.3, 0);
  [-1, 1].forEach((s) => K.cyl(0.28, 0.32, 6.2, 12, X.paintCream, 8.2, 0, s * 3.2));
  K.pipe([8.2, 6.0, 3.2], [13.8, 2.0, 7.2], 0.12, X.paintCream, 8);
  K.pipe([8.2, 6.0, -3.2], [13.8, 2.0, -7.2], 0.12, X.paintCream, 8);
  K.pipe([8.2, 6.0, 3.2], [8.2, 6.0, -3.2], 0.09, X.paintCream, 6);
  const bt = [];
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1,
      x = -10 + ((i / 2) | 0) * 7;
    bt.push([x, 0, s * 10.2, 0, 1]);
  }
  K.inst(K.merge([[new T.CylinderGeometry(0.16, 0.2, 0.7, 10), -0.25, 0.35, 0], [new T.CylinderGeometry(0.16, 0.2, 0.7, 10), 0.25, 0.35, 0], [new T.BoxGeometry(0.9, 0.12, 0.45), 0, 0.04, 0]]), X.steelBlack, bt);
  K.box(2.2, 1.0, 2.2, X.cast, -3, 0, 0);
  K.hcyl(0.5, 3.2, 'z', X.castLight, -3, 1.55, 0);
  // đèn boong (lồng đèn) + ánh sáng sao đêm
  K.lamp(-1, 3.5, 3, 35, 22, 0);
  K.lamp(14, 3.5, -3, 20, 18, 0);
  // đi lại: thùng quan sát (nhỏ), lối xuống là cửa sang boong mũi
  // hai người trực đứng nép hai bên vách, hơi xoay ra ngoài: chừa giữa khung cho chuông và đường chân trời
  [-0.64, 0.64].forEach((z) => markPost(K, 0.2, NEST, z, Math.PI / 2 - Math.sign(z) * 0.35, 'sa', 'idle'));
  K.walk(-0.55, -0.45, -0.12, 0.45, NEST);
  K.R.doors.push({ id: 'cn-down', to: 'mui-tau', x: -0.5 + OX, y: NEST + FY, z: 0.6 });
  K.spawn(-0.48, NEST, 0, 0.05);
  K.R.spawn.pitch = -0.2;                                                            // nhìn ra phía trước hơi xuống: thấy mặt biển, đường chân trời, sao
  return K.finish3({ outdoor: true });
}
