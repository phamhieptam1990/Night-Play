/* Hoa giấy mừng. */
import { THREE } from "./world.js";

export function confetti(world, n = 90) {
  const geo = new THREE.PlaneGeometry(0.075, 0.12);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, depthTest: false }), n);
  const C = ["#ff5d73", "#ffc53d", "#3ec46d", "#4cb2fa", "#a77bff"], c = new THREE.Color(), o = new THREE.Object3D(), bits = [];
  for (let i = 0; i < n; i++) mesh.setColorAt(i, c.set(C[i % C.length]));
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 9;
  mesh.position.z = -8;
  world.camera.add(mesh);
  let t = 0;
  world.stage.onTick((dt) => {
    if (!mesh.visible) return;
    t += dt;
    bits.forEach((b, i) => {
      o.position.set(b.x + b.vx * t, b.y + b.vy * t - 2.4 * t * t, 0);
      o.rotation.set(b.r + t * b.w, t * b.w * 0.6, b.r);
      o.scale.setScalar(Math.max(0, 1 - t / 1.8));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (t > 1.8) mesh.visible = false;
  });
  return () => {
    if (world.reduce) return;
    bits.length = 0;
    for (let i = 0; i < n; i++) bits.push({ x: (Math.random() - 0.5) * 0.6, y: 0.2, vx: (Math.random() - 0.5) * 2.6, vy: 1 + Math.random() * 2.6, r: Math.random() * 6, w: 2 + Math.random() * 7 });
    t = 0;
    mesh.visible = true;
  };
}
