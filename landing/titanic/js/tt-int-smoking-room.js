// Phòng hút thuốc hạng nhất (boong A, đuôi khu hạng nhất): ốp gỗ gụ, cửa kính màu chì, lò sưởi với tranh cảng trên bệ, ghế bành da xanh, quầy rượu, thảm xanh lục. Dựng thủ tục.
import { make } from './tt-int-kit.js';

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
function leadTex(THREE) {
  // kính màu chì: lưới ô thoi nhiều màu + chì đen
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'),
    col = ['#c0392b', '#2e86c1', '#d4ac0d', '#1e8449', '#8e44ad', '#e67e22'];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      g.fillStyle = col[(i * 3 + j * 5) % 6];
      g.fillRect(i * 32, j * 32, 32, 32);
      g.fillStyle = col[(i + j * 2 + 1) % 6];
      g.beginPath();
      g.moveTo(i * 32 + 16, j * 32 + 3);
      g.lineTo(i * 32 + 29, j * 32 + 16);
      g.lineTo(i * 32 + 16, j * 32 + 29);
      g.lineTo(i * 32 + 3, j * 32 + 16);
      g.fill();
    }
  g.strokeStyle = '#111';
  g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.strokeRect(i * 32 - 1, 0, 2, 128);
    g.strokeRect(0, i * 32 - 1, 128, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low;
  K.floor(-HX, -HZ, HX, HZ, M.carpetGreen, 0, 3);
  K.ceiling(-HX, -HZ, HX, HZ, H);
  [HZ, -HZ].forEach((z) => K.wall(-HX, z, HX, z, H, M.mahogPanel, 0));
  K.wall(HX, -HZ, HX, HZ, H, M.mahogPanel, 0);
  K.wall(-HX, -HZ, -HX, HZ, H, M.mahogPanel, 0);
  // cửa sổ kính màu hai mạn (khung + sky + lớp kính màu phát sáng theo giờ)
  const lead = leadTex(THREE),
    stainedMat = new THREE.MeshBasicMaterial({ map: lead, transparent: true, opacity: 0.9, side: THREE.DoubleSide, fog: false, color: 0x303030 });
  [HZ, -HZ].forEach((z) => {
    const n = z > 0 ? -1 : 1;
    for (let x = -7.5; x <= 7.6; x += 3) {
      K.window(x, 0.7, z + n * 0.1, 1.5, 1.7, 0, n);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), stainedMat);
      p.position.set(x, 0.7 + 0.85, z + n * 0.12);
      p.rotation.y = z > 0 ? Math.PI : 0;
      K.g.add(p);
    }
  });
  const st = K.setTod;
  K.setTod = (t) => {
    st(t);
    stainedMat.color.setScalar(t === 'day' ? 1 : t === 'dusk' ? 0.7 : 0.4);
    K.g.userData.setTod = K.setTod;
  };
  // lò sưởi ở tường đuôi: khung đá cẩm thạch, hộp lửa phát sáng, bệ gỗ gụ, tranh cảng
  const fx = -HX + 0.3;
  K.box(0.6, 1.2, 3.0, M.marble, fx, 0, 0);
  K.box(0.7, 0.1, 3.4, M.mahog, fx, 1.2, 0);
  K.box(0.4, 0.8, 1.7, M.iron, fx + 0.2, 0.15, 0);
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.6), new THREE.MeshBasicMaterial({ color: 0xff6a20, fog: false }));
  fire.position.set(fx + 0.41, 0.5, 0);
  fire.rotation.y = Math.PI / 2;
  K.g.add(fire);
  K.emissiveMats = [fire.material];
  K.box(0.2, 1.5, 3.0, M.mahog, fx - 0.05, 1.3, 0);
  const pt = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.35), new THREE.MeshStandardMaterial({ map: paintingTex(THREE), roughness: 0.6 }));
  pt.position.set(fx + 0.07, 2.0, 0);
  pt.rotation.y = Math.PI / 2;
  K.g.add(pt);
  K.box(0.12, 1.55, 2.7, M.brass, fx + 0.01, 1.25, 0);
  K.lamp(fx + 1.2, 0.6, 0, 20, 8, 2.4);
  K.lamp(-HX + 4, 2.4, 0, 30, 10);
  K.lamp(HX - 3, 2.4, 0, 30, 10);
  // quầy rượu đầu mũi
  K.box(1.1, 1.05, 7, M.mahog, HX - 1.4, 0, 0);
  K.box(1.3, 0.06, 7.2, M.marble, HX - 1.4, 1.05, 0);
  K.box(0.4, 2.0, 7, M.mahog, HX - 0.35, 0, 0);
  K.box(0.5, 0.05, 7, M.brass, HX - 0.35, 1.2, 0);
  K.box(0.5, 0.05, 7, M.brass, HX - 0.35, 1.7, 0);
  K.inst(
    new THREE.CylinderGeometry(0.05, 0.05, 0.32, 6),
    M.glass,
    Array.from({ length: 18 }, (_, i) => [HX - 0.3, 1.25 + (i % 2) * 0.5, -3.2 + (i >> 1) * 0.76])
  );
  K.door('sm-fwd', 'boong-dao-a', HX - 0.05, 0, -9.4, -1, 0);
  K.door('sm-fwd2', 'boong-dao-a', HX - 0.05, 0, 9.4, -1, 0);
  // ghế bành da xanh (hộp ghép) quanh bàn tròn: 6 nhóm + ghế đôi cạnh lò sưởi
  const club = K.merge([
    [new THREE.BoxGeometry(0.78, 0.36, 0.75), 0, 0.3, 0],
    [new THREE.BoxGeometry(0.78, 0.62, 0.2), 0, 0.72, -0.3],
    [new THREE.BoxGeometry(0.2, 0.34, 0.75), -0.4, 0.52, 0],
    [new THREE.BoxGeometry(0.2, 0.34, 0.75), 0.4, 0.52, 0],
    [new THREE.BoxGeometry(0.7, 0.12, 0.7), 0, 0.06, 0]
  ]);
  const tb = K.merge([
    [new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16), 0, 0.62, 0],
    [new THREE.CylinderGeometry(0.06, 0.08, 0.6, 8), 0, 0.3, 0],
    [new THREE.CylinderGeometry(0.27, 0.3, 0.03, 12), 0, 0.02, 0]
  ]);
  const ch = [],
    tt = [],
    lp = [];
  [
    [-4.5, -7],
    [0, -7],
    [4.5, -7],
    [-4.5, 7],
    [0, 7],
    [4.5, 7],
    [-5, 0],
    [1, 0]
  ].forEach(([cx, cz], i) => {
    tt.push([cx, 0, cz]);
    lp.push([cx, 0.68, cz]);
    const n = i % 2 ? 3 : 4;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 6.283 + i;
      ch.push([cx + Math.cos(a) * 1.2, 0, cz + Math.sin(a) * 1.2, Math.atan2(-Math.cos(a), -Math.sin(a))]);
    }
  });
  [
    [-8.5, -2.6, 1.57],
    [-8.5, 2.6, 1.57]
  ].forEach(([x, z, r]) => ch.push([x, 0, z, r]));
  K.inst(club, M.leather, ch);
  K.inst(tb, M.mahog, tt);
  K.inst(new THREE.SphereGeometry(0.06, 6, 5), M.bulb, lp);
  // đèn thả có chụp: 4 cái dọc phòng + đèn tường
  [
    [-5, 0],
    [5, 0]
  ].forEach(([x]) =>
    [-6, 6].forEach((z) => {
      K.cyl(0.01, 0.01, 0.7, 4, M.brass, x, 2.3, z);
      K.cyl(0.14, 0.4, 0.3, 12, M.brass, x, 2.0, z);
      K.inst(new THREE.SphereGeometry(0.09, 6, 5), M.bulb, [[x, 2.0, z]]);
      K.lamp(x, 1.9, z, 46, 12, 3.6);
    })
  );
  K.people(
    [
      [-1, 0, -3, 0.5, 'm'],
      [3, 0, 3.4, 2, 'm'],
      [-5.2, 0, 8.4, 4, 'm'],
      [6, 0, -4.2, 1, 'm'],
      [0.2, 0, -8.5, 3, 'm']
    ].slice(0, low ? 3 : 5)
  );
  K.walk(-HX + 1.2, -HZ + 0.7, HX - 2.6, HZ - 0.7);
  K.walk(HX - 2.6, -HZ + 0.7, HX - 0.7, -4.4);
  K.walk(HX - 2.6, 4.4, HX - 0.7, HZ - 0.7);
  K.spawn(7, 0, 0, Math.PI);
  return K.finish();
}
