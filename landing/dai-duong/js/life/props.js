// Đạo cụ nhỏ của cảnh: bụi hải quỳ cho cá hề, bóng tiếp xúc mềm dưới vật đáy, quầng phát quang ở đầu loài phát quang.
import { anemoneGeometry } from '../env/flora.js';
import { rng } from '../env/noise.js';

export function makeAnemones(THREE, at, floorAt) {
  const geo = anemoneGeometry(THREE, rng(19), 42), mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a2420 });
  const group = new THREE.Group();
  const spots = [[0, 0, 0.42, 0xffe2cc], [-0.27, 0.05, 0.27, 0xd8f0d0], [0.3, -0.14, 0.32, 0xf4d4c4]];
  for (const [x, z, s, color] of spots) {
    const m = new THREE.Mesh(geo, color === 0xffe2cc ? mat : mat.clone()); m.material.color.set(color);
    geo.computeBoundingBox(); const size = geo.boundingBox.max.x - geo.boundingBox.min.x;
    m.scale.setScalar(s / Math.max(size, 0.01)); m.position.set(at.x + x, (floorAt(at.x + x, at.z + z) ?? at.y - 0.3) - 0.02, at.z + z); group.add(m);
  }
  return { obj: group, calls: spots.length, tris: (spots.length * (geo.index?.count || geo.attributes.position.count)) / 3,
    dispose() { group.removeFromParent(); geo.dispose(); group.children.forEach((m) => m.material.dispose()); } };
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
