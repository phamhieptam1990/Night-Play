// Đạo cụ nhỏ của cảnh: bụi hải quỳ cho cá hề, bóng tiếp xúc mềm dưới vật đáy, quầng phát quang ở đầu loài phát quang.
import { anemoneGeometry, anemoneMaterial } from '../env/anemone.js';
import { rng } from '../env/noise.js';

// spots: [dx, dz, bề rộng (m), màu nhân]; mobile tự giảm số cạnh qua sides
export function makeAnemones(THREE, at, floorAt, { spots = [[0, 0, 0.42, 0xffffff], [-0.29, 0.02, 0.25, 0xf0ffe8], [0.31, -0.16, 0.3, 0xffe4ee]], sides = 6, count = 380,
  thick = 1, smallSides = 4, smallThick = 1.4 } = {}) {
  // bụi chính dày và mịn; hai bụi phụ nhỏ dùng chung một hình thưa hơn
  const main = anemoneGeometry(THREE, rng(19), count, sides, thick),
    small = anemoneGeometry(THREE, rng(23), Math.round(count * 0.38), smallSides, smallThick), time = { value: 0 };
  const group = new THREE.Group();
  main.computeBoundingBox(); const width = main.boundingBox.max.x - main.boundingBox.min.x;
  let tris = 0;
  spots.forEach(([x, z, s, color], i) => {
    const geo = i ? small : main, m = new THREE.Mesh(geo, anemoneMaterial(THREE, time)); m.material.color.set(color);
    m.scale.setScalar(s / Math.max(width, 0.01)); m.position.set(at.x + x, (floorAt(at.x + x, at.z + z) ?? at.y - 0.3) - 0.01, at.z + z);
    m.rotation.y = x * 7; group.add(m); tris += geo.index.count / 3;
  });
  return { obj: group, calls: spots.length, tris, height: (main.boundingBox.max.y * spots[0][2]) / width,
    update(dt, t, still) { time.value = still ? time.value + dt * 0.2 : t; },
    dispose() { group.removeFromParent(); main.dispose(); small.dispose(); group.children.forEach((m) => m.material.dispose()); } };
}
let soft = null;
function softTexture(THREE) {
  if (soft) return soft;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (soft = new THREE.CanvasTexture(c));
}
export function makeShadow(THREE) {
  const mat = new THREE.MeshBasicMaterial({ map: softTexture(THREE), color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat); mesh.renderOrder = 1;
  return { mesh,
    place(obj, half, floorAt, fade) {
      const f = floorAt(obj.position.x, obj.position.z), h = f == null ? 99 : obj.position.y - half.y - f, near = Math.max(0, 1 - h / (half.x * 2 + 0.5));
      mesh.visible = near > 0.02 && obj.visible; if (!mesh.visible) return;
      mesh.position.set(obj.position.x, f + 0.03, obj.position.z); mesh.rotation.y = obj.rotation.y; mesh.scale.set(half.x * 2.4, 1, Math.max(half.z, half.x * 0.45) * 2.4);
      mat.opacity = 0.6 * near * fade;
    },
    dispose() { mesh.removeFromParent(); mesh.geometry.dispose(); mat.dispose(); } };
}
export function makeHalo(THREE, map) {
  const mat = new THREE.SpriteMaterial({ map, color: 0x66e8ff, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
  return new THREE.Sprite(mat);
}
