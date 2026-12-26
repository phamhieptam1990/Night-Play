// W0b: theo ảnh 1912 — vách gụ khảm xà cừ, cửa vòm kính màu hình người, lò sưởi khung đá + cột + tranh lớn, ghế bành tròn bọc hoa văn, thảm gạch hình học, trần gờ cong + đèn chùm thuỷ tinh, bàn phụ.
// (Mô tả cũ) Phòng hút thuốc hạng nhất (boong A, đuôi khu hạng nhất): ốp gỗ gụ, cửa kính màu chì, lò sưởi với tranh cảng trên bệ, ghế bành da xanh, quầy rượu, thảm xanh lục. Dựng thủ tục.
import { make } from './tt-int-kit.js';
import { mats4 } from './tt-int-tex4.js';
import { tone, cove, ceilOrn, parts } from './tt-int-w0b.js';
import { win } from './tt-int-w0b.js';
import { reliefPanels } from './tt-int-r4.js';

const OX = -12,
  FY = 15.4,
  HX = 10,
  HZ = 11.4,
  H = 3.0;
function paintingTex(THREE) {
  // tranh phong cảnh cảng vẽ canvas: trời, biển, vài thuyền buồm (tác phẩm giả định, không sao chép)
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const g = c.getContext('2d'),
    gr = g.createLinearGradient(0, 0, 0, 100);
  gr.addColorStop(0, '#5d86b8');
  gr.addColorStop(1, '#e8c58a');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 100);
  g.fillStyle = '#2d5a6e';
  g.fillRect(0, 100, 256, 60);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  [
    [30, 30, 60],
    [150, 22, 70],
    [200, 50, 40]
  ].forEach(([x, y, w]) => g.fillRect(x, y, w, 7));
  [
    [70, 110, 1],
    [170, 104, 0.7],
    [215, 112, 0.5]
  ].forEach(([x, y, s]) => {
    g.fillStyle = '#2b1a0e';
    g.fillRect(x - 14 * s, y, 28 * s, 6 * s);
    g.fillStyle = '#f2ead6';
    g.beginPath();
    g.moveTo(x, y - 36 * s);
    g.lineTo(x + 14 * s, y);
    g.lineTo(x, y);
    g.fill();
    g.beginPath();
    g.moveTo(x - 2, y - 28 * s);
    g.lineTo(x - 13 * s, y);
    g.lineTo(x - 2, y);
    g.fill();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    N = mats4(THREE),
    low = K.low;
  tone(K, { hemi: 0xffe8cc, k: 1.5, lamp: 0xffe6c4, pk: 1 });
  K.floor(-HX, -HZ, HX, HZ, N.geoTile, 0, 1.28);
  ceilOrn(K, -HX, -HZ, HX, HZ, H, N.ceilOrn, 4.5);
  cove(K, HX, HZ, H, N.plasterWhite, 0.55);
  [HZ, -HZ].forEach((z) => K.wall(-HX, z, HX, z, H, N.pearlPanel, 0));
  K.wall(HX, -HZ, HX, HZ, H, N.pearlPanel, 0);
  K.wall(-HX, -HZ, -HX, HZ, H, N.pearlPanel, 0);
  // cửa vòm kính màu hình người hai mạn + cột ốp giữa các ô (đầu cột trắng) + đèn tường nến
  const sg = N.stainedLead,
    pil = [],
    sc = [];
  [HZ, -HZ].forEach((z) => {
    const n = z > 0 ? -1 : 1;
    for (let x = -7.5; x <= 7.6; x += 3) {
      win(K, x, 0.6, z + n * 0.14, 1.3, 2.0, 0, n, sg, 1.75, 2.7, 0.01);
      pil.push([x + 1.5, 0, z + n * 0.18]);
      sc.push([x - 1.05, 1.9, z + n * 0.2, n > 0 ? 0 : Math.PI], [x + 1.05, 1.9, z + n * 0.2, n > 0 ? 0 : Math.PI]);
    }
  });
  K.inst(parts.flutedColumn(K, H - 0.1), N.mahogDark, pil);
  // pa-nô chạm nổi 3D (khung lồng 3 lớp + núm đồng) dưới cửa kính hai mạn và hai bên lò sưởi / vách đầu mũi
  const rp = [];
  for (let x = -7.5; x <= 7.6; x += 3) rp.push([x, 0.1, HZ - 0.1, Math.PI, 1.5, 0.4], [x, 0.1, -HZ + 0.1, 0, 1.5, 0.4]);
  [-8.7, -4.9, 4.9, 8.7].forEach((z) => rp.push([-HX + 0.08, 0.35, z, Math.PI / 2, 2.6, 2.1]));
  reliefPanels(K, N.mahogDark, M.brass, rp);
  // quầng sáng sau kính màu: tấm cộng sáng ngay trước ô kính (đèn đặt sau kính)
  const gm = new THREE.MeshBasicMaterial({ map: M.t.glow, color: 0xffe2a0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    gp = [];
  [HZ, -HZ].forEach((z) => {
    const n = z > 0 ? -1 : 1;
    for (let x = -7.5; x <= 7.6; x += 3) gp.push([x, 1.6, z + n * 0.2, n > 0 ? 0 : Math.PI]);
  });
  K.inst(new THREE.PlaneGeometry(1.9, 2.9), gm, gp).renderOrder = 3;
  K.inst(new THREE.CylinderGeometry(0.03, 0.05, 0.26, 5), M.brass, sc.map((p) => [p[0], p[1] - 0.1, p[2], 0]));
  K.inst(new THREE.SphereGeometry(0.05, 6, 5), M.bulb, sc);
  const st = K.setTod;
  K.setTod = (t) => {
    st(t);
    sg.color.setScalar(t === 'day' ? 0.85 : t === 'dusk' ? 0.72 : 0.6);
    gm.opacity = t === 'day' ? 0.16 : 0.1;
    K.g.userData.setTod = K.setTod;
  };
  // lò sưởi ở tường đuôi: hai trụ + dầm + mặt lò đá cẩm thạch, hộp lửa than, rào đồng, khung gụ chạm + khung vàng + tranh lớn, hai cột rãnh + đèn nến hai bên
  const fx = -HX + 0.3;
  [-1.05, 1.05].forEach((z) => K.box(0.46, 1.3, 0.5, N.fireStone, fx + 0.05, 0, z));
  K.box(0.5, 0.26, 2.7, N.fireStone, fx + 0.05, 1.3, 0);
  K.box(0.68, 0.07, 3.1, N.fireStone, fx + 0.1, 1.56, 0);
  K.box(0.3, 1.0, 1.7, M.iron, fx + 0.12, 0.04, 0);
  K.box(0.12, 0.14, 1.9, M.brass, fx + 0.52, 0.04, 0);
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.5), new THREE.MeshBasicMaterial({ color: 0xff7a2a, fog: false }));
  fire.position.set(fx + 0.29, 0.38, 0);
  fire.rotation.y = Math.PI / 2;
  K.g.add(fire);
  K.emissiveMats = [fire.material];
  K.box(0.16, 1.42, 3.3, N.mahogDark, fx - 0.04, 1.58, 0);
  K.box(0.12, 1.22, 2.8, M.brass, fx + 0.03, 1.68, 0);
  const pt = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.1), new THREE.MeshStandardMaterial({ map: paintingTex(THREE), roughness: 0.6 }));
  pt.position.set(fx + 0.1, 2.29, 0);
  pt.rotation.y = Math.PI / 2;
  K.g.add(pt);
  K.inst(parts.flutedColumn(K, H - 0.1), N.mahogDark, [[fx + 0.35, 0, -1.95], [fx + 0.35, 0, 1.95]]);
  K.inst(new THREE.SphereGeometry(0.05, 6, 5), M.bulb, [[fx + 0.45, 2.0, -2.5], [fx + 0.45, 2.0, 2.5]]);
  K.lamp(fx + 1.2, 0.6, 0, 20, 8, 2.4);
  // quầy rượu đầu mũi
  K.box(1.1, 1.05, 7, M.mahog, HX - 1.4, 0, 0);
  K.box(1.3, 0.06, 7.2, M.marble, HX - 1.4, 1.05, 0);
  K.box(0.4, 2.0, 7, M.mahog, HX - 0.35, 0, 0);
  K.box(0.5, 0.05, 7, M.brass, HX - 0.35, 1.2, 0);
  K.box(0.5, 0.05, 7, M.brass, HX - 0.35, 1.7, 0);
  K.inst(new THREE.CylinderGeometry(0.05, 0.05, 0.32, 6), M.glass, Array.from({ length: 18 }, (_, i) => [HX - 0.3, 1.25 + (i % 2) * 0.5, -3.2 + (i >> 1) * 0.76]));
  K.door('sm-fwd', 'boong-dao-a', HX - 0.05, 0, -9.4, -1, 0);
  K.door('sm-fwd2', 'boong-dao-a', HX - 0.05, 0, 9.4, -1, 0);
  // ghế bành tròn bọc hoa văn chân cong quanh bàn nhỏ: 8 nhóm + 2 ghế cạnh lò sưởi
  const ch = [],
    tt = [],
    lp = [];
  [[-4.5, -7], [0, -7], [4.5, -7], [-4.5, 7], [0, 7], [4.5, 7], [-5, 0], [1, 0]].forEach(([cx, cz], i) => {
    tt.push([cx, 0, cz]);
    lp.push([cx, 0.68, cz]);
    const n = i % 2 ? 3 : 4;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 6.283 + i;
      ch.push([cx + Math.cos(a) * 1.15, 0, cz + Math.sin(a) * 1.15, Math.atan2(-Math.cos(a), -Math.sin(a))]);
    }
  });
  [[-8.5, -2.6, 1.57], [-8.5, 2.6, 1.57]].forEach(([x, z, r]) => ch.push([x, 0, z, r]));
  Object.assign(K.inst(parts.tubChair(K), N.tuft, ch), { name: 'tt-seat', userData: { seat: 0.57 } });
  K.inst(parts.roundTable(K, 0.45), N.mahogDark, tt.map((p) => [p[0], -0.1, p[2]]));
  K.inst(new THREE.SphereGeometry(0.06, 6, 5), M.bulb, lp);
  // bàn phụ/xe đẩy 2 tầng sát vách (chừa lối đi)
  const cart = K.merge([
    [new THREE.BoxGeometry(1.2, 0.05, 0.5), 0, 0.82, 0],
    [new THREE.BoxGeometry(1.1, 0.04, 0.45), 0, 0.42, 0],
    [new THREE.BoxGeometry(1.1, 0.04, 0.45), 0, 0.12, 0],
    ...[[-0.55, -0.2], [0.55, -0.2], [-0.55, 0.2], [0.55, 0.2]].map(([a, b]) => [new THREE.CylinderGeometry(0.03, 0.025, 0.82, 6), a, 0.41, b])
  ]);
  K.inst(cart, N.mahogDark, [[-2.5, 0, -10.95, 0], [3, 0, 10.95, 0], [-2.5, 0, 10.95, 0], [0.6, 0, -9.2, 0.15, 1.3]]);   // + bàn phụ tiền cảnh phải
  // 6 đèn chùm thuỷ tinh nhiều bóng (8 tay + 4 tay phụ) + khung gờ trần nổi và vòng quanh mỗi đèn
  const cp = [-7.5, 0, 7.5].flatMap((z) => [[-4.5, z], [4.5, z]]).map(([x, z]) => [x, H - 0.12, z]);
  K.inst(parts.chand(K, 8), M.brass, cp);
  K.inst(parts.chandBulbs(K, 8), M.bulb, cp);
  const T = THREE;
  K.mesh(K.merge(cp.flatMap(([x, , z]) => [[new T.TorusGeometry(1.0, 0.045, 4, 20), x, H - 0.05, z, Math.PI / 2], [new T.TorusGeometry(1.35, 0.03, 4, 20), x, H - 0.04, z, Math.PI / 2]])), N.plasterWhite);
  [[-4.5, -6], [4.5, 6], [-4.5, 6], [4.5, -6], [0, 0]].forEach(([x, z]) => K.lamp(x, 2.2, z, 44, 12, 3.4));
  K.people([[-1, 0, -3, 0.5, 'm'], [3, 0, 3.4, 2, 'm'], [-5.2, 0, 8.4, 4, 'm'], [6, 0, -4.2, 1, 'm'], [0.2, 0, -8.5, 3, 'm']].slice(0, low ? 3 : 5));
  K.walk(-HX + 1.2, -HZ + 0.7, HX - 2.6, HZ - 0.7);
  K.walk(HX - 2.6, -HZ + 0.7, HX - 0.7, -4.4);
  K.walk(HX - 2.6, 4.4, HX - 0.7, HZ - 0.7);
  K.spawn(7, 0, 0, Math.PI);
  return K.finish();
}
