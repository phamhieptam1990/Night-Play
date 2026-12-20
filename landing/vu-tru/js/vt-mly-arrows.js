// Mũi tên 3D nằm trên mặt đất (trong cảnh pano) chỉ hướng các ảnh kề. Bấm: chiếu vị trí lên màn hình, lấy mũi tên gần nhất trong 56 px.
import * as THREE from 'three';

const GROUND = -2.1, RAD = Math.PI / 180;
export const dirOf = (bearingDeg) => [-Math.cos(bearingDeg * RAD), -Math.sin(bearingDeg * RAD)]; // hướng thế giới (x,z) của một hướng la bàn
function chevron(k) {
  const s = new THREE.Shape(), p = [[0, 0.9], [0.95, -0.15], [0.6, -0.5], [0, 0.15], [-0.6, -0.5], [-0.95, -0.15]];
  p.forEach(([x, y], i) => (i ? s.lineTo(x * k, y * k) : s.moveTo(x * k, y * k))); s.closePath(); return new THREE.ShapeGeometry(s);
}
export function createArrows(pano) {
  const group = new THREE.Group(), items = [], gIn = chevron(1.4), gOut = chevron(1.65);
  const mIn = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const mOut = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  group.renderOrder = 5; pano.scene.add(group);
  const v = new THREE.Vector3();
  return {
    group,
    set(list) {
      items.splice(0).forEach((i) => group.remove(i.g));
      for (const n of list) {
        const d = dirOf(n.bearing), r = 7.5 + 2.5 * Math.min(1, n.dist / 30), g = new THREE.Group(), out = new THREE.Mesh(gOut, mOut), inn = new THREE.Mesh(gIn, mIn);
        out.renderOrder = 5; inn.renderOrder = 6; out.position.z = -0.002; g.add(out, inn); g.rotation.x = 0; inn.rotation.x = out.rotation.x = -Math.PI / 2; inn.scale.set(1, 2, 1); out.scale.set(1, 2, 1);
        const wrap = new THREE.Group(); wrap.add(g); wrap.rotation.y = Math.atan2(-d[0], -d[1]); wrap.position.set(d[0] * r, GROUND, d[1] * r); group.add(wrap);
        out.position.y = -0.01; items.push({ g: wrap, n, base: wrap.position.clone() });
      }
    },
    show(on) { group.visible = on; },
    update(t, motion) { items.forEach((i, k) => { const p = motion ? 0.5 + 0.5 * Math.sin(t * 2.2 + k) : 0.5; i.g.children[0].children[1].material.opacity = 0.78 + 0.16 * p; i.g.position.y = GROUND + (motion ? 0.05 * p : 0); }); },
    pick(x, y, w, h, camera) { // toạ độ pixel trong khung w×h
      let best = null, bd = 56;
      for (const i of items) { v.copy(i.base).project(camera); if (v.z > 1 || v.z < -1) continue; const d = Math.hypot((v.x * 0.5 + 0.5) * w - x, (-v.y * 0.5 + 0.5) * h - y); if (d < bd) { bd = d; best = i.n; } }
      return best;
    },
    get count() { return items.length; }
  };
}
