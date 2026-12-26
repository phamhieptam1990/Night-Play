// Tiền cảnh "nấp sau tán lá": vài cành lá mờ tối gắn theo máy quay ở mép khung (ngoài tiêu cự), đung đưa nhẹ, không bao giờ che chủ thể ở giữa.
import { blurred } from './assets.js';
import { rng } from './util.js';
import { cardGeometry, CELL } from './cards.js';

export function createFront(THREE, scene, camera, A) {
  const R = rng(5), group = new THREE.Group(), map = blurred(THREE, A.leaves), dist = 4;
  const mat = new THREE.MeshBasicMaterial({ map, color: 0x22301a, opacity: 0.94, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }); mat.userData.noAir = true;
  // [mép x (-1..1), mép y (-1..1), góc hướng vào trong, cỡ theo nửa chiều cao, hình]
  const PLAN = [[-1.12, 0.98, -2.2, 0.62, 0], [-0.75, 1.16, -2.9, 0.5, 2], [-1.2, 0.55, -1.75, 0.42, 1], [1.16, -0.92, 0.95, 0.66, 1], [1.08, -1.16, 0.3, 0.55, 3],
    [-1.18, -1.0, -0.8, 0.5, 0], [1.14, 1.02, 2.35, 0.4, 2]];
  // một InstancedMesh cho cả bộ (một lệnh vẽ): ô atlas theo từng lá
  const geo = cardGeometry(THREE, 0.1), mesh = new THREE.InstancedMesh(geo, mat, PLAN.length), cell = [CELL.broad, CELL.lance, CELL.vine, CELL.heart];
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(Float32Array.from(PLAN, (c) => cell[c[4]]), 1));
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCell;')
    .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vMapUv = (uv + vec2(mod(aCell, 4.), 1. - floor(aCell / 4.))) * vec2(.25, .5);'); };
  mesh.renderOrder = 50; mesh.frustumCulled = false; group.add(mesh);
  const cards = PLAN.map(([x, y, a, k]) => ({ x, y, a, k, ph: R(0, 6) })), m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(),
    Z = new THREE.Vector3(0, 0, 1);
  scene.add(group);
  let t = 0, lag = 0, lastY = null;
  return {
    group, material: mat,
    update(dt, still) {
      t += dt;
      const hh = Math.tan((camera.fov * Math.PI) / 360) * dist, hw = hh * camera.aspect;
      group.position.copy(camera.position); group.quaternion.copy(camera.quaternion);
      // leo: lá tiền cảnh trượt ngược chiều máy rồi từ từ về
      const vy = lastY === null ? 0 : camera.position.y - lastY; lastY = camera.position.y;
      lag += (Math.max(-0.5, Math.min(0.5, -vy * 2)) - lag) * Math.min(1, dt * 3);
      cards.forEach((c, i) => {
        const k = c.k * Math.min(hh, hw * 1.5), sway = still ? 0 : Math.sin(t * 0.7 + c.ph) * 0.035;
        mesh.setMatrixAt(i, m4.compose(pos.set(c.x * hw, c.y * hh + lag * k, -dist), q.setFromAxisAngle(Z, c.a + sway), sc.setScalar(k * 1.25)));
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
