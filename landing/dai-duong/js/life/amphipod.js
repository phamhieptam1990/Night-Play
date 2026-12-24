// Vài con amphipod bơi sát máy quay: thân cong dẹt bên chia đốt, mắt, râu, chân — đủ đọc được hình dáng (đàn xa vẫn là chấm nhỏ).
export function amphipodGeometry(THREE) {
  const parts = [], add = (g) => parts.push(g.toNonIndexed());
  // lưng cong: 9 đốt chồng mí nhau, đầu (+x) to vừa, đuôi nhỏ dần và quặp xuống
  const arc = (k) => { const a = 0.45 + k * 2.3; return [Math.cos(a) * 0.46, Math.sin(a) * 0.3 - 0.16, a - Math.PI / 2]; };
  for (let i = 0; i < 9; i++) {
    const k = i / 8, [x, y, a] = arc(k), r = 0.13 * Math.sin(0.5 + k * 2.2) + 0.035;
    add(new THREE.SphereGeometry(1, 12, 8).scale(0.085, r, r * 0.55).rotateZ(a).translate(x, y, 0));
    if (i > 0 && i < 8) for (const s of [1, -1]) {   // chân hai bên
      const len = 0.15 + 0.05 * Math.sin(i * 1.7);
      add(new THREE.ConeGeometry(0.014, len, 5).rotateZ(Math.PI + (i - 4) * 0.13).translate(x - (i - 4) * 0.008, y - r - len * 0.35, s * r * 0.35));
    }
  }
  const [hx, hy] = arc(0), [tx, ty] = arc(1);
  for (const s of [1, -1]) {
    add(new THREE.SphereGeometry(0.028, 8, 6).translate(hx + 0.035, hy + 0.04, s * 0.055));
    add(new THREE.ConeGeometry(0.009, 0.42, 4).rotateZ(-1.05).translate(hx + 0.22, hy + 0.11, s * 0.03));
    add(new THREE.ConeGeometry(0.008, 0.26, 4).rotateZ(-1.9).translate(hx + 0.17, hy - 0.04, s * 0.04));
    add(new THREE.ConeGeometry(0.014, 0.2, 4).rotateZ(2.2 + s * 0.12).translate(tx - 0.07, ty - 0.06, s * 0.03));
  }
  const P = [], N = [];
  for (const g of parts) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return out;
}
// đặt từng con theo ô cố định trong khung (không chồng nhau), trôi và quẫy nhẹ; spots: [x, y, z, hướng, cỡ]
export function makeCloseAmphipods(THREE, spots) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xd9b9a2, roughness: 0.42, emissive: 0x2a1a12 });
  const mesh = new THREE.InstancedMesh(amphipodGeometry(THREE), mat, spots.length), o = new THREE.Object3D(), pos = spots.map(() => new THREE.Vector3());
  mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return {
    mesh, pos, center: new THREE.Vector3(...spots[0].slice(0, 3)), tris: spots.length * (mesh.geometry.attributes.position.count / 3), calls: 1,
    update(dt, t, still) {
      const T = t * (still ? 0.08 : 1);
      spots.forEach(([x, y, z, yaw, size], i) => {
        const j = i * 2.1;
        o.position.set(x + Math.sin(T * 0.23 + j) * size * 0.5, y + Math.sin(T * 0.6 + j) * size * 0.25, z + Math.cos(T * 0.19 + j) * size * 0.3);
        o.rotation.set(Math.sin(T * 0.7 + j) * 0.12, yaw + Math.sin(T * 0.21 + j) * 0.35, Math.sin(T * 1.7 + j) * 0.14);
        this.warp?.(o, i);
        o.scale.setScalar(size); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); pos[i].copy(o.position);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() { mesh.removeFromParent(); mesh.geometry.dispose(); mat.dispose(); }
  };
}
