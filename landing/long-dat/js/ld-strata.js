// Tấm nền mặt cắt (một mặt phẳng lớn ở z=-12, texture vẽ bằng canvas) + vật thể 3D xa gần cho có chiều sâu: măng đá/nhũ đá ở tầng hang, đá tảng ở tầng đất, bọt nước ở tầng nước ngầm,
// cột sáng Sơn Đoòng (bật khi chọn điểm gặp đó).
import { paintBackdrop, SPAN } from './ld-paint.js';
import { ZH, SKY } from './ld-zones.js';

const PW = 66,
  rnd = (a, b) => a + Math.random() * (b - a);
export function createStrata(THREE, scene, quality, dotTex) {
  const mobile = quality.mobile,
    cv = paintBackdrop(mobile ? 640 : 1024, mobile ? 1536 : 2048);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 2;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(PW, SPAN), new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false }));
  plane.position.set(0, SKY - SPAN / 2, -12);
  plane.frustumCulled = false;
  scene.add(plane);
  const flat = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const cone = (r, h, up, mat, n, y0, y1, xmin, xmax, z) => {
    const g = new THREE.ConeGeometry(r, h, 6),
      m = new THREE.InstancedMesh(g, mat, n),
      o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const s = rnd(0.6, 1.5),
        side = Math.random() < 0.5 ? -1 : 1;
      o.position.set(side * rnd(xmin, xmax), rnd(y0, y1), z + rnd(-2, 2));
      o.rotation.set(up ? 0 : Math.PI, rnd(0, 6), 0);
      o.scale.set(s, s * rnd(0.8, 1.6), s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const caveY0 = -ZH - 1,
    caveY1 = -2 * ZH - 1,
    nc = mobile ? 14 : 26;
  const stalac = cone(0.9, 3.4, false, flat(0x59647d), nc, caveY0 - 2, caveY1, 5, 12, -8),
    stalag = cone(1.0, 3, true, flat(0x4d586f), nc, caveY0 - 2, caveY1, 5, 12, -8);
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), flat(0x8a7b66), 16),
    o = new THREE.Object3D();
  for (let i = 0; i < 16; i++) {
    const s = rnd(0.5, 1.4);
    o.position.set((Math.random() < 0.5 ? -1 : 1) * rnd(5, 12), rnd(-ZH * 0.95, -1.5), -8);
    o.rotation.set(rnd(0, 3), rnd(0, 3), 0);
    o.scale.set(s, s * 0.7, s);
    o.updateMatrix();
    rocks.setMatrixAt(i, o.matrix);
  }
  rocks.frustumCulled = false;
  scene.add(rocks);
  const NB = mobile ? 60 : 120,
    bp = new Float32Array(NB * 3),
    bs = new Float32Array(NB),
    wy0 = -2 * ZH - 2,
    wy1 = -3 * ZH;
  for (let i = 0; i < NB; i++) {
    bp.set([rnd(-14, 14), rnd(wy1, wy0), rnd(-6, 2)], i * 3);
    bs[i] = rnd(0.5, 1.6);
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const bubbles = new THREE.Points(
    bg,
    new THREE.PointsMaterial({ map: dotTex, size: 14, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false, color: 0xbff4ff })
  );
  bubbles.frustumCulled = false;
  scene.add(bubbles);
  const shaft = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 22),
    new THREE.MeshBasicMaterial({
      color: 0xfff1c4,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    })
  );
  shaft.position.set(3.5, -ZH - 9, -5);
  shaft.rotation.z = 0.12;
  shaft.visible = false;
  scene.add(shaft);
  return {
    plane,
    update(dt) {
      for (let i = 0; i < NB; i++) {
        let y = bp[i * 3 + 1] + dt * bs[i] * 0.9;
        if (y > wy0) y = wy1;
        bp[i * 3 + 1] = y;
        bp[i * 3] += Math.sin(y * 1.7 + i) * dt * 0.1;
      }
      bg.attributes.position.needsUpdate = true;
    },
    setCave(id) {
      const big = id === 'son-doong';
      stalac.scale.setScalar(big ? 1.9 : 1);
      stalag.scale.setScalar(big ? 1.9 : 1);
      shaft.visible = big;
    }
  };
}
