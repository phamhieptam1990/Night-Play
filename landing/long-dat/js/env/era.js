// Cảnh "Dựng lại" sống dậy quanh hoá thạch: Kỷ băng hà, rừng Phấn Trắng, biển kỷ Devon. Cảnh riêng, máy quay riêng; mỗi lúc chỉ giữ một cảnh.
import { loadGLB, dropGLB, makeModel } from '../../../kham-pha/engine/fauna/kp-gltf.js';
import { fernGeo, palmGeo, pineGeo, ridge, trilobiteGeo } from './era-props.js';
import { rng, fbm, placer } from './util.js';
import { ERAS } from './era-data.js';

const BASE = new URL('../../models/', import.meta.url).href;

function skyTexture(THREE, stops) {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  stops.forEach(([at, col]) => g.addColorStop(at, col));
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function createEra(THREE, kind, focus, assets, mobile) {
  const D = ERAS[kind], scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.2, 200), r = rng(17), set = placer(THREE);
  scene.background = skyTexture(THREE, D.sky);
  scene.fog = new THREE.FogExp2(D.fog, D.dens);
  const hemi = new THREE.HemisphereLight(D.hemi[0], D.hemi[1], D.hemi[2]), sun = new THREE.DirectionalLight(D.sun[0], D.sun[1]);
  sun.position.set(...D.sun[2]);
  scene.add(hemi, sun);
  const height = (x, z) => (fbm(x * 0.12 + 3, z * 0.12) - 0.5) * D.bumps * Math.min(1, Math.hypot(x, z) / 7);
  const g = new THREE.PlaneGeometry(120, 90, mobile ? 60 : 100, mobile ? 45 : 75).rotateX(-Math.PI / 2).translate(0, 0, -30), p = g.attributes.position, col = [];
  const c1 = new THREE.Color(D.ground[0]), c2 = new THREE.Color(D.ground[1]), tmp = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, height(x, z));
    tmp.copy(c1).lerp(c2, Math.min(1, Math.max(0, (fbm(x * 0.25, z * 0.25) - 0.4) * 3)));
    col.push(tmp.r, tmp.g, tmp.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const gmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  if (assets.nen.nor) {
    gmat.normalMap = assets.nen.nor.clone();
    gmat.normalMap.repeat.set(30, 22);
  }
  scene.add(new THREE.Mesh(g, gmat));
  const scatter = (geo, mat, n, zMin, zMax, size, clear = 3, tilt = 0) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) {
      let x = r(-30, 30);
      const z = r(zMin, zMax);
      if (z > -12 && Math.abs(x) < clear) x += x < 0 ? -clear : clear;
      set(m, i, x, height(x, z) - 0.04, z, r(-tilt, tilt), r(0, 6), r(-tilt, tilt), r(size[0], size[1]));
    }
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const std = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, side: THREE.DoubleSide, ...extra });
  const uT = { value: 0 };
  let flakes = null;
  if (D.ridges) D.ridges.forEach(([z, h, color, snow], i) => scene.add(ridge(THREE, z, h, color, 4 + i * 7, snow)));
  if (assets.rocks.length) scatter(assets.rocks[0].geo, std(D.rock, { map: assets.rocks[0].map, side: THREE.FrontSide }), 14, -30, 2, [0.6, 2.2], 4.5);
  if (kind === 'ice') {
    scatter(pineGeo(THREE), std(0x2f4a42), mobile ? 28 : 70, -48, -16, [1, 2.4], 9);
    scatter(fernGeo(THREE, 14, 0.5, 2), std(0x9a8a5a), mobile ? 70 : 260, -26, 5, [0.4, 1.1], 2.2);
    const N = mobile ? 320 : 700, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) pos.set([r(-18, 18), r(0, 14), r(-24, 8)], i * 3);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    flakes = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.85, depthWrite: false }));
    scene.add(flakes);
  } else if (kind === 'cret') {
    scatter(fernGeo(THREE, 9, 1, 4), std(0x4f8a34), mobile ? 60 : 200, -30, 4, [0.5, 1.5], 2.6);
    const palm = palmGeo(THREE), n = mobile ? 18 : 36, trunk = new THREE.InstancedMesh(palm.trunk, std(0x6a4a30), n), crown = new THREE.InstancedMesh(palm.crown, std(0x3f7a30), n);
    for (let i = 0; i < n; i++) {
      let x = r(-30, 30);
      const z = r(-42, -9), s = r(1, 2.3), a = r(0, 6);
      if (z > -20 && Math.abs(x) < 7) x += x < 0 ? -7 : 7;
      set(trunk, i, x, height(x, z), z, 0, a, 0, s);
      set(crown, i, x, height(x, z), z, 0, a, 0, s);
    }
    trunk.frustumCulled = crown.frustumCulled = false;
    scene.add(trunk, crown);
  } else {
    // rong và bọt biển đung đưa theo dòng nước
    const sway = (m) => {
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uSway = uT;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSway;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>
  float ph = instanceMatrix[3].x + instanceMatrix[3].z;
  transformed.x += sin(uSway * 1.1 + ph + position.y * 1.6) * position.y * position.y * .09;`);
      };
      return m;
    };
    const blade = new THREE.PlaneGeometry(0.22, 2.4, 1, 12).translate(0, 1.2, 0), bp = blade.attributes.position;
    for (let i = 0; i < bp.count; i++) bp.setXYZ(i, bp.getX(i) * (1 - bp.getY(i) * 0.3) + Math.sin(bp.getY(i) * 4) * 0.08, bp.getY(i), 0);
    scatter(blade, sway(std(0x3f8a5a, { emissive: 0x0a2418 })), mobile ? 110 : 240, -34, 3, [0.5, 1.7], 3);
    scatter(new THREE.CylinderGeometry(0.16, 0.1, 0.9, 9, 4, true).translate(0, 0.45, 0), sway(std(0xc0705a)), 40, -22, 1, [0.5, 1.3], 2.8, 0.25);
  }
  // con vật: chủ thể = loài vừa rọi trúng; con còn lại ở xa
  const models = [], urls = [], hero = D.cast.find((a) => a.species === focus) || D.cast[0];
  let disposed = false;
  const ready = Promise.all(D.cast.map(async (a) => {
    const url = BASE + a.file + '.glb';
    urls.push(url);
    const gltf = await loadGLB(url);
    if (disposed) return;
    const m = makeModel(gltf, { forward: a.forward, clip: a.clip, speed: a.speed }), main = a === hero;
    m.holder.scale.setScalar(a.size);
    const y = D.swim ? a.y : m.size.y * a.size * 0.5 - 0.05;
    const at = main ? [a.shift || 0, y, 0] : [a.back[0], y + (a.back[1] || 0), a.back[2]];
    m.holder.position.set(at[0], at[1] + height(at[0], at[2]), at[2]);
    m.holder.rotation.y = main ? -0.42 : Math.PI + 0.5;
    scene.add(m.holder);
    models.push({ m, y: m.holder.position.y, main, shift: a.shift });
  })).catch((e) => console.warn('cảnh thời đại lỗi', e));
  let trilo = null;
  if (kind === 'sea') {
    trilo = new THREE.InstancedMesh(trilobiteGeo(THREE), std(0xc08a50, { roughness: 0.5, emissive: 0x33190a }), 5);
    trilo.frustumCulled = false;
    scene.add(trilo);
  }
  let t = 0;
  return {
    kind, focus, scene, camera, ready, label: D.label,
    // đóng khung chủ thể, dời ảnh để nó nằm đúng tâm quầng (uv tính từ góc dưới trái)
    frame(aspect, cx, cy) {
      const k = Math.tan((camera.fov * Math.PI) / 360), dist = Math.max(8, (hero.size * 1.25) / (2 * k * Math.min(aspect, 0.95)));
      camera.aspect = aspect;
      camera.position.set(0, D.swim ? hero.y + 0.6 : hero.size * 0.34 + 1, dist);
      camera.lookAt(0, D.swim ? hero.y : hero.size * 0.24, 0);
      camera.setViewOffset(1000 * aspect, 1000, (0.5 - cx) * 1000 * aspect, (cy - 0.5) * 1000, 1000 * aspect, 1000);
      camera.updateProjectionMatrix();
      this.dist = dist;
    },
    update(dt, still) {
      const k = still ? 0 : 1;
      t += dt * k;
      uT.value = t;
      for (const a of models) {
        if (k) a.m.update(dt, t);
        if (D.swim) a.m.holder.position.set(a.main ? (a.shift || 0) + Math.sin(t * 0.3) * 0.4 : a.m.holder.position.x, a.y + Math.sin(t * 0.6) * 0.2, a.m.holder.position.z);
      }
      if (trilo) {
        for (let i = 0; i < 5; i++) {
          const x = [-1.3, 1.2, -0.2, 2.1, -2.2][i] + Math.sin(t * 0.22 + i) * 0.3, z = [2.4, 1.4, 3.1, -0.8, 0.4][i];
          set(trilo, i, x, height(x, z) + 0.03, z, 0, -0.6 + i * 1.4 + Math.sin(t * 0.3 + i * 2) * 0.2, 0, [1.8, 1.5, 1.2, 1, 1.3][i]);
        }
        trilo.instanceMatrix.needsUpdate = true;
      }
      if (flakes && k) {
        const a = flakes.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) a.setY(i, (a.getY(i) - dt * 0.8 + 14) % 14);
        a.needsUpdate = true;
      }
    },
    dispose() {
      disposed = true;
      models.forEach((a) => a.m.dispose());
      urls.forEach(dropGLB);
      scene.traverse((o) => {
        if (!o.isMesh && !o.isPoints) return;
        if (!assets.rocks.some((x) => x.geo === o.geometry)) o.geometry.dispose();
        o.material.dispose();
      });
      scene.background.dispose();
    }
  };
}
