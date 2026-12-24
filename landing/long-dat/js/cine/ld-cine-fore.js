// Tiền cảnh sát máy quay: vài bóng tối (lá, rễ, chóp đất, cỏ, nhũ đá) ở góc khung, đung đưa rất nhẹ, cho cảm giác đang len vào trong.
import { rng } from '../env/util.js';

export function createFore(THREE, film, kind, color) {
  const r = rng(53), group = new THREE.Group(), own = [], items = [];
  const mat = new THREE.MeshBasicMaterial({ color, fog: false, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, opacity: 0.92 });
  own.push(mat);
  // hình phẳng trong đơn vị "nửa chiều cao khung": gốc ở (0,0), mọc theo +y
  const shape = () => {
    const s = new THREE.Shape();
    if (kind === 'grass') s.moveTo(-0.035, 0).quadraticCurveTo(-0.02, 0.45, r(0.1, 0.3), r(0.65, 0.9)).quadraticCurveTo(0.04, 0.4, 0.035, 0);
    else if (kind === 'spike' || kind === 'spire') s.moveTo(-0.11, 0).lineTo(-0.035, 0.28).lineTo(0.01, r(0.45, 0.7)).lineTo(0.05, 0.22).lineTo(0.12, 0);
    else if (kind === 'root') s.moveTo(-0.045, 0).bezierCurveTo(0.08, 0.25, -0.12, 0.45, r(0.02, 0.16), r(0.7, 1)).bezierCurveTo(-0.06, 0.45, 0.14, 0.25, 0.045, 0);
    else s.moveTo(0, 0).bezierCurveTo(-0.22, 0.12, -0.18, 0.42, r(-0.05, 0.1), r(0.45, 0.62)).bezierCurveTo(0.2, 0.36, 0.16, 0.12, 0, 0);
    const g = new THREE.ShapeGeometry(s, 8);
    own.push(g);
    return g;
  };
  const down = kind === 'spike' || kind === 'root';   // nhũ đá, rễ rủ từ trên xuống
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, top = down ? i % 3 !== 0 : false, m = new THREE.Mesh(shape(), mat);
    m.renderOrder = 20; m.frustumCulled = false;
    group.add(m);
    items.push({ m, side, top, x: r(0.78, 1.08), y: r(-0.04, 0.06), tilt: r(-0.45, 0.2), size: r(0.45, 0.85), phase: r(0, 6) });
  }
  film.add(group);
  const D = 1.2;
  return {
    update(camera, time, still) {
      group.position.copy(camera.position); group.quaternion.copy(camera.quaternion);
      const hh = D * Math.tan((camera.fov * Math.PI) / 360), hw = hh * camera.aspect;
      for (const it of items) {
        const k = hh * it.size;
        it.m.position.set(it.side * hw * it.x, (it.top ? 1 : -1) * hh * (1 + it.y), -D);
        it.m.scale.set(k * it.side * -1, it.top ? -k : k, 1);
        it.m.rotation.z = it.side * it.tilt * (it.top ? -1 : 1) * 0.6 + (still ? 0 : Math.sin(time * 0.6 + it.phase) * 0.035);
      }
    },
    dispose() { group.removeFromParent(); own.forEach((x) => x.dispose()); }
  };
}
