// Khối hang: 4 đoạn vách (mỗi tầng một chất đá, nối liền nhau) và các bậc đá có bề mặt đứng được. Màu theo đỉnh: chỗ lõm tối hơn, tầng hoá thạch nhuộm theo kỷ.
import { grid, fbm, noise, sm } from './util.js';
import { W0, ZB, wallZ, rimY, ledgeZ, ledgeTop, LEDGES } from './shape.js';
import { ZH } from '../ld-zones.js';
import { maAt, periodAt, COL_MAX } from '../ld-eras.js';

const TINT = [[1.02, 0.86, 0.7], [0.92, 0.88, 0.86], [0.62, 0.82, 0.86], [1, 0.95, 0.9]];
const SET = ['dat', 'voi', 'voi', 'tang'];
export function createShell(THREE, scene, A, quality) {
  const mobile = quality.mobile, X = W0 * 1.55, group = new THREE.Group();
  scene.add(group);
  const mats = SET.map((s, i) => {
    const m = new THREE.MeshStandardMaterial({
      map: A[s].map, normalMap: A[s].nor, vertexColors: true, color: 0xffffff, roughness: i === 1 ? 0.62 : i === 2 ? 0.5 : 0.95, metalness: 0
    });
    m.normalScale.set(1.5, 1.5);
    return m;
  });
  const floorMat = new THREE.MeshStandardMaterial({ map: A.nen.map, normalMap: A.nen.nor, vertexColors: true, color: 0xd8c4a8, roughness: 0.95 });
  const bandColor = new THREE.Color();
  function tint(layer, x, y, z) {
    const t = TINT[layer];
    let k = 0.55 + 0.45 * sm(-0.9, 0.9, z - ZB) + (fbm(x * 0.9, y * 0.9) - 0.5) * 0.45;
    if (layer === 3) {
      const d = Math.max(0, Math.min(COL_MAX, ((-y - 3 * ZH) / ZH) * COL_MAX + (noise(x * 0.35, y) - 0.5) * 7));
      bandColor.set(periodAt(maAt(d)).color);
      return [bandColor.r * 1.9 * k, bandColor.g * 1.9 * k, bandColor.b * 1.9 * k];
    }
    return [t[0] * k, t[1] * k, t[2] * k];
  }
  const chunks = [];
  for (let L = 0; L < 4; L++) {
    const y0 = L === 3 ? -4 * ZH - 9 : -(L + 1) * ZH, y1 = -L * ZH, nx = mobile ? 54 : 100, ny = Math.round((y1 - y0 + (L ? 0 : 6)) * (mobile ? 2.6 : 4.4));
    const g = grid(THREE, nx, ny, (u, v) => {
      const x = -X + u * 2 * X, top = L ? y1 : rimY(x), y = y0 + v * (top - y0), z = wallZ(x, y);
      // toạ độ ảnh theo cung: vách nghiêng ra không bị kéo giãn
      const uu = (x + Math.sign(x) * Math.max(0, z - ZB) * 0.55) / 5.5;
      return [x, y, z, uu, (y + z * 0.3) / 5.5, ...tint(L, x, y, z)];
    });
    const m = new THREE.Mesh(g, mats[L]);
    m.userData.band = [y0, y1 + (L ? 0 : 7)];
    group.add(m);
    chunks.push(m);
  }
  // bậc đá: tiết diện (mặt trên phẳng, mép tròn, chân ăn vào vách) quét ngang
  const ledges = LEDGES.map((ly) => {
    const layer = Math.floor(-ly / ZH), nx = mobile ? 44 : 80;
    const sec = [[0, 0.5], [0.3, 0.02], [0.62, 0], [0.93, 0], [1.0, -0.22], [0.97, -0.6], [0.78, -0.95], [0.45, -1.7], [0, -2.5]];
    const g = grid(THREE, nx, sec.length - 1, (u, v) => {
      const x = -X + u * 2 * X, [a, dy] = sec[Math.round(v * (sec.length - 1))], back = wallZ(x, ly) - 0.6, front = Math.max(back + 0.8, ledgeZ(x, ly));
      const z = back + (front - back) * a, y = (dy === 0 || a <= 0.3 ? ledgeTop(x, z, ly) + Math.max(0, dy) : ly + dy * (0.55 + fbm(x * 0.9, ly) * 0.9));
      const t = tint(layer, x, ly, z), k = dy < -0.1 ? 0.62 : 1.08;
      return [x, y, z, x / 4.2, (z - y) / 4.2, t[0] * k, t[1] * k, t[2] * k];
    }, true);
    const m = new THREE.Mesh(g, layer === 0 ? floorMat : mats[layer]);
    m.userData.band = [ly - 2.6, ly + 0.6];
    group.add(m);
    return m;
  });
  return { group, chunks, ledges, mats };
}
