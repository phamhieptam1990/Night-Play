// Cảnh "Dựng lại" sống dậy quanh hoá thạch: Kỷ băng hà, rừng Phấn Trắng, biển kỷ Devon. Cảnh riêng, máy quay riêng; mỗi lúc chỉ giữ một cảnh.
import { loadGLB, dropGLB, makeModel } from '../../../kham-pha/engine/fauna/kp-gltf.js';
import { trilobiteGeo } from './era-props.js';
import { rng, fbm, placer } from './util.js';
import { ERAS } from './era-data.js';
import { skyTexture, ground, mountains, mist, rays, blobs, dotTexture } from './era-kit.js';
import { plant, foreground } from './era-land.js';
import { eraAssets } from './assets-era.js';

// vân mai bọ ba thuỳ: đốm và vệt ngang theo đốt
function shell(THREE) {
  const c = document.createElement('canvas'), r = rng(5);
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#b8a48c';
  x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) {
    const v = Math.round(r(40, 255));
    x.fillStyle = `rgba(${v},${Math.round(v * 0.82)},${Math.round(v * 0.6)},.45)`;
    x.beginPath();
    x.arc(r(0, 128), r(0, 128), r(1, 5), 0, 7);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const BASE = new URL('../../models/', import.meta.url).href;
const MACRO = { size: 1.9, y: 0.25 }; // cận đáy biển: chủ thể là bọ ba thuỳ

export function createEra(THREE, kind, focus, assets, mobile) {
  const D = ERAS[kind], scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, 0.3, 240), r = rng(17), set = placer(THREE);
  const macro = focus === 'bo-ba-thuy';
  scene.background = skyTexture(THREE, D.sky, D.sunAt, D.sunColor, D.clouds);
  scene.fog = new THREE.FogExp2(D.fog, D.dens);
  const hemi = new THREE.HemisphereLight(D.hemi[0], D.hemi[1], D.hemi[2]), sun = new THREE.DirectionalLight(D.sun[0], D.sun[1]), rim = new THREE.DirectionalLight(D.rim[0], D.rim[1]);
  sun.position.set(...D.sun[2]);
  rim.position.set(-D.sun[2][0], 5, -10);
  scene.add(hemi, sun, rim);
  const height = (x, z) => (fbm(x * 0.12 + 3, z * 0.12) - 0.5) * D.bumps * Math.min(1, Math.hypot(x, z) / 8) + (fbm(x * 0.7, z * 0.7) - 0.5) * 0.14;
  scene.add(ground(THREE, height, D, kind === 'ice' ? null : assets.nen.map, assets.nen.nor, mobile));
  D.hills.forEach(([z, tall, color, snow], i) => scene.add(mountains(THREE, z, tall, color, 4 + i * 7, snow)));
  const drift = mist(THREE, scene, D.mistColor, D.mist), shimmer = rays(THREE, scene, D.ray[0], mobile ? 5 : 9, D.ray[1], -30, -7);
  const uT = { value: 0 };
  // rong, huệ biển đung đưa theo dòng nước
  const sway = (m) => {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uSway = uT;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSway;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  float ph = instanceMatrix[3].x + instanceMatrix[3].z;
  transformed.x += sin(uSway * 1.1 + ph + position.y * 1.6) * position.y * position.y * .07;`);
    };
    return m;
  };
  // tuyết rơi / phù du trôi
  let flakes = null;
  if (kind !== 'cret') {
    const N = mobile ? 260 : 700, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) pos.set([r(-16, 16), r(0, 12), r(-22, 12)], i * 3);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    flakes = new THREE.Points(fg, new THREE.PointsMaterial({ map: dotTexture(THREE), color: D.swim ? 0xbff5e0 : 0xffffff, size: D.swim ? 0.05 : 0.08, transparent: true, opacity: D.swim ? 0.55 : 0.85,
      depthWrite: false }));
    scene.add(flakes);
  }
  // con vật: chủ thể = loài vừa rọi trúng; con còn lại ở xa
  const models = [], urls = [], hero = D.cast.find((a) => a.species === focus) || D.cast[0];
  const shadows = blobs(THREE, D.cast.length + 7, 0.6);
  scene.add(shadows);
  let disposed = false;
  const fore = [];
  const animals = Promise.all(D.cast.map(async (a, i) => {
    const url = BASE + a.file + '.glb';
    urls.push(url);
    const gltf = await loadGLB(url);
    if (disposed) return;
    const m = makeModel(gltf, { forward: a.forward, clip: a.clip, speed: a.speed }), main = !macro && a === hero;
    m.holder.scale.setScalar(a.size);
    m.holder.updateMatrixWorld(true);
    // đáy thật của mô hình để chân chạm đất
    const low = new THREE.Box3().setFromObject(m.holder, true).min.y, y = D.swim ? a.y : -low - 0.06;
    const at = main ? [a.shift || 0, y, 0] : [a.back[0], y + (a.back[1] || 0), a.back[2]];
    m.holder.position.set(at[0], at[1] + height(at[0], at[2]), at[2]);
    m.holder.rotation.y = main ? -0.42 : Math.PI + 0.5;
    scene.add(m.holder);
    models.push({ m, y: m.holder.position.y, x: at[0], main, size: a.size, i });
  }));
  const ready = Promise.all([animals, eraAssets(THREE).then((e) => {
    if (disposed) return;
    plant(THREE, {
      kind, scene, height, mobile, sway, rocks: assets.rocks, pebbles: assets.pebbles, assets, clear: hero.size * 0.75,
      era: { ...e, D, barkAlt: assets.voi.map }
    });
    fore.push(...foreground(THREE, kind, e, scene));
  })]).catch((e) => console.warn('cảnh thời đại lỗi', e));
  let trilo = null;
  const nT = 6, spots = [[-0.2, 1], [1.9, -0.6], [-2.3, -1.4], [2.6, 2.2], [-1.7, 2.8], [0.8, -3]];
  if (kind === 'sea') {
    trilo = new THREE.InstancedMesh(trilobiteGeo(THREE), new THREE.MeshStandardMaterial({ color: 0xa8743e, roughness: 0.5, metalness: 0.1, emissive: 0x241204, map: shell(THREE),
      side: THREE.DoubleSide }), nT);
    trilo.frustumCulled = false;
    scene.add(trilo);
  }
  let t = 0;
  return {
    kind, focus, scene, camera, ready, label: D.label,
    // đóng khung chủ thể trong phần màn còn thấy: (cx, cy) = tâm mong muốn (uv gốc dưới trái), room = [tỉ lệ rộng, tỉ lệ cao] còn trống
    frame(aspect, cx, cy, room = [0.86, 0.6]) {
      const k = Math.tan((camera.fov * Math.PI) / 360), size = macro ? MACRO.size : hero.size;
      const tall = macro ? 0.55 : D.swim ? 0.42 : 0.62;
      const dist = Math.max(macro ? 3.4 : 8, size / (2 * k * aspect * room[0] * 0.94), (size * tall) / (2 * k * Math.max(room[1], 0.55) * 0.82));
      const aimY = macro ? MACRO.y : D.swim ? hero.y : size * 0.27, sway = Math.sin(t * 0.13);
      camera.aspect = aspect;
      camera.position.set(sway * dist * 0.09, aimY + (macro ? dist * 0.34 : D.swim ? 0.5 : dist * 0.075), dist * (1 + Math.cos(t * 0.1) * 0.035));
      camera.lookAt(0, aimY, 0);
      camera.setViewOffset(1000 * aspect, 1000, (0.5 - cx) * 1000 * aspect, (cy - 0.5) * 1000, 1000 * aspect, 1000);
      camera.updateProjectionMatrix();
      this.dist = dist;
      // nền trời không bị kéo giãn: cắt theo tỉ lệ màn (dọc thì lấy dải quanh mặt trời, ngang thì lấy phần trên)
      const bg = scene.background;
      bg.repeat.set(Math.min(1, aspect), Math.min(1, 1 / aspect));
      bg.offset.set(Math.max(0, Math.min(1 - bg.repeat.x, D.sunAt[0] - bg.repeat.x / 2)), (1 - bg.repeat.y) * 0.8);
      // hai khóm sát mép khung: tiền cảnh tối, mờ sâu
      const hw = k * aspect * dist * 0.5, big = Math.min(hw, dist * 0.2);
      fore.forEach((m, i) => {
        const side = i ? 1 : -1;
        m.position.set(side * (hw + m.userData.r * 0.28) + (i ? 0.2 : -0.1), height(side * hw, dist * 0.5) - (macro ? 0.6 : 0.3), dist * (macro ? 0.3 : 0.5));
        m.scale.setScalar(Math.max(0.6, big * (macro ? 0.55 : 0.8)) / m.userData.r);
      });
    },
    // khung chiếu [x0, y0, x1, y1] (px) của con vật chính trong cảnh (phim dùng để kiểm chủ thể trọn khung); null = chưa dựng
    heroBox() {
      const main = models.find((a) => a.main), out = [1e9, 1e9, -1e9, -1e9], p = new THREE.Vector3();
      let box = null;
      if (main) box = new THREE.Box3().setFromObject(main.m.holder, true);
      else if (macro && trilo) {
        const m4 = new THREE.Matrix4();
        trilo.getMatrixAt(0, m4);
        trilo.geometry.computeBoundingBox();
        box = trilo.geometry.boundingBox.clone().applyMatrix4(m4);
      }
      if (!box) return null;
      camera.updateMatrixWorld();
      for (let i = 0; i < 8; i++) {
        p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
        const x = (p.x * 0.5 + 0.5) * innerWidth, y = (-p.y * 0.5 + 0.5) * innerHeight;
        out[0] = Math.min(out[0], x); out[1] = Math.min(out[1], y); out[2] = Math.max(out[2], x); out[3] = Math.max(out[3], y);
      }
      return out.map(Math.round);
    },
    update(dt, still) {
      const k = still ? 0 : 1;
      t += dt * k;
      uT.value = t;
      drift(t);
      shimmer(t);
      let ns = 0;
      for (const a of models) {
        if (k) a.m.update(dt, t);
        const p = a.m.holder.position;
        if (D.swim) p.set(a.x + Math.sin(t * 0.3) * 0.5, a.y + Math.sin(t * 0.6) * 0.2, p.z);
        const s = a.size * (D.swim ? 0.7 : 0.82);
        set(shadows, ns++, p.x, height(p.x, p.z) + 0.07, p.z, 0, -0.42, 0, s, 1, s * 0.5);
      }
      if (trilo) {
        for (let i = 0; i < nT; i++) {
          const big = macro && !i, sc = big ? MACRO.size : macro ? [1, 0.8, 0.7, 0.55, 0.65, 0.9][i] : [1.5, 1.2, 1, 0.9, 1.1, 1.3][i];
          const x = spots[i][0] + Math.sin(t * 0.22 + i) * 0.3, z = spots[i][1] + (macro ? 0 : 3), a = -0.5 + i * 1.4 + Math.sin(t * 0.3 + i * 2) * 0.2;
          const px = big ? Math.sin(t * 0.2) * 0.25 : x, pz = big ? 0 : z;
          set(trilo, i, px, height(px, pz) + 0.04, pz, 0, big ? -0.55 : a, 0, sc);
          set(shadows, ns++, px, height(px, pz) + 0.05, pz, 0, big ? -0.55 : a, 0, sc * 1.3, 1, sc * 0.85);
        }
        trilo.instanceMatrix.needsUpdate = true;
      }
      shadows.count = ns;
      shadows.instanceMatrix.needsUpdate = true;
      shadows.frustumCulled = false;
      if (flakes && k) {
        const a = flakes.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) a.setY(i, (a.getY(i) + dt * (D.swim ? 0.12 : -0.8) + 12) % 12);
        a.needsUpdate = true;
      }
    },
    dispose() {
      disposed = true;
      models.forEach((a) => a.m.dispose());
      urls.forEach(dropGLB);
      const shared = new Set([...assets.rocks, ...assets.pebbles].map((x) => x.geo));
      scene.traverse((o) => {
        if (!o.isMesh && !o.isPoints) return;
        if (!shared.has(o.geometry)) o.geometry.dispose();
        // chỉ huỷ ảnh do cảnh này tạo (ảnh quét dùng chung giữ lại)
        for (const x of [o.material.map, o.material.normalMap]) if (x && (x.isCanvasTexture || x.userData.own)) x.dispose();
        o.material.dispose();
      });
      scene.background.dispose();
    }
  };
}
