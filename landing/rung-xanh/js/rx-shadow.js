// Bóng tiếp xúc dưới chân con vật đứng trên đất hoặc cành: một InstancedMesh đốm tối mềm (một lệnh vẽ cho tất cả).
export function createShadows(THREE, scene, max = 8) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(0.5, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mat.userData.noAir = true;
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, max),
    m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = 1; scene.add(mesh);
  return {
    begin() { mesh.count = 0; },
    add(px, py, pz, w, d) { if (mesh.count < max) mesh.setMatrixAt(mesh.count++, m.compose(p.set(px, py + 0.025, pz), q, s.set(w, 1, d))); },
    end() { mesh.instanceMatrix.needsUpdate = true; }
  };
}
