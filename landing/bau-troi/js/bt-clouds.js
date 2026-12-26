// Mây nhiều lớp theo độ cao thật (tầng tích 1.500 m, trung tích 3.500 m, 6.500 m, ti 9.500 m): các mảng phẳng mềm (InstancedMesh) đặt theo độ lệch độ cao so với máy quay,
// nên bay lên là xuyên qua từng lớp mây. Mỗi lớp trôi chậm theo gió; chế độ bay có mây quấn quanh theo người bay.
import { comp } from './bt-zones.js';

const LAYERS = [{ a: 1500, n: 0.34, sx: 1, sy: 0.5, op: 0.85 }, { a: 3500, n: 0.26, sx: 1.1, sy: 0.45, op: 0.7 }, { a: 6500, n: 0.2, sx: 1.4, sy: 0.4, op: 0.55 }, { a: 9500, n: 0.2, sx: 2.6,
  sy: 0.22, op: 0.4 }];
function puffTex(THREE) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  for (let i = 0; i < 14; i++) { const cx = 40 + Math.random() * 176, cy = 54 + Math.random() * 30, r = 22 + Math.random() * 26, g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function createClouds(THREE, root, quality) {
  const total = quality.mobile ? 56 : 100, items = [], dummy = new THREE.Object3D(), BOX = 120;
  LAYERS.forEach((L, li) => { const n = Math.round(total * L.n); for (let i = 0; i < n; i++) items.push({ L, li, x: (Math.random() - 0.5) * BOX * 2, z: -150 + Math.random() * 160,
    d: (Math.random() - 0.5) * 220, s: 22 + Math.random() * 30, w: 0.4 + Math.random() * 0.8 }); });
  const mat = new THREE.MeshBasicMaterial({ map: puffTex(THREE), transparent: true, depthWrite: false, opacity: 0.9 });
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.5), mat, items.length);
  mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.renderOrder = -1; root.add(mesh);
  const col = new THREE.Color();
  return {
    mesh,
    look(night, p) { mat.color.set(night ? 0x6a7ca4 : 0xffffff).lerp(col.set(0xdfe9f6), night ? 0 : p * 0.2); mat.opacity = night ? 0.5 : 0.92; },
    // h = độ cao đã hiện; anchor = vị trí máy (chế độ bay, để mây lặp quanh người bay); yaw = quay mảng mây hướng về máy
    update(dt, t, h, anchor, yaw = 0) {
      for (let i = 0; i < items.length; i++) {
        const c = items[i], dy = comp(c.L.a + c.d - h);
        let x = c.x + t * c.w * 0.6, z = c.z; x = ((((x - anchor.x + BOX) % (BOX * 2)) + BOX * 2) % (BOX * 2)) - BOX + anchor.x; z = ((((z - anchor.z + 90) % 180) + 180) % 180) - 90 + anchor.z;
        const far = Math.abs(dy) > 60 ? 0 : 1;
        dummy.position.set(x, dy, z); dummy.rotation.set(0, yaw, 0); dummy.scale.set(c.s * c.L.sx * far, c.s * c.L.sy * far + 0.001, 1); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
