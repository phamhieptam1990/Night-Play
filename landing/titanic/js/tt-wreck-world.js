// Thế giới xác tàu (toạ độ m, đáy biển y = 0): nền bùn, nửa mũi (cắm ~14 m vào bùn), nửa đuôi xoắn cách ~600 m, rusticle (khối nhũ gỉ treo), neo và chân vịt thủ tục, bãi vật dụng.
import { loadHull, splitHull, sampleSurface, CUT_BOW, CUT_STERN } from './tt-wreck-model.js';
import { rustMat } from './tt-wreck-mat.js';
import { buildDebris, rng } from './tt-wreck-debris.js';
import { buildProps } from './tt-wreck-props.js';

export const BURY = 14, STERN_POS = [-640, 0], STERN_YAW = Math.PI * 0.86;
function mudTexture(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rng(5), im = x.createImageData(256, 256);
  const cell = new Float32Array(256 * 256); for (let i = 0; i < cell.length; i++) cell[i] = r();
  for (let y = 0; y < 256; y++) for (let xx = 0; xx < 256; xx++) {
    let s = 0, a = 0.5; for (let o = 0; o < 4; o++) { const f = 1 << o; s += a * cell[((y * f) & 255) * 256 + ((xx * f + (y >> 2) * 3) & 255)]; a *= 0.5; }
    const v = 0.35 + s * 0.55, i = (y * 256 + xx) * 4; im.data[i] = 96 * v + 26; im.data[i + 1] = 88 * v + 24; im.data[i + 2] = 76 * v + 20; im.data[i + 3] = 255;
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(260, 260); t.anisotropy = 4; return t;
}
function rusticles(THREE, items, n, rnd, mobile) {
  const geo = new THREE.ConeGeometry(1, 1, 5, 1, true); geo.rotateX(Math.PI); geo.translate(0, -0.5, 0);          // gốc rộng ở y=0, mũi nhọn chúc xuống
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, side: THREE.DoubleSide });
  const m = new THREE.InstancedMesh(geo, mat, items.length), D = new THREE.Object3D(), col = new THREE.Color();
  items.forEach((it, i) => {
    const len = 0.4 + Math.pow(rnd(), 2.0) * 4.2, rad = 0.05 + rnd() * 0.13 * (len > 1.5 ? 1.5 : 1);
    D.position.copy(it.p).addScaledVector(it.n, 0.05); D.rotation.set((rnd() - 0.5) * 0.25, rnd() * 6, (rnd() - 0.5) * 0.25); D.scale.set(rad, len, rad); D.updateMatrix(); m.setMatrixAt(i, D.matrix);
    m.setColorAt(i, col.setHSL(0.045 + rnd() * 0.03, 0.62 + rnd() * 0.2, 0.1 + rnd() * 0.13));
  });
  m.frustumCulled = false; return m;
}
export async function buildWorld(THREE, q, opt = {}) {
  const parts = await loadHull(THREE), root = new THREE.Group(), r = rng(11);
  const seabed = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200), Object.assign(new THREE.MeshStandardMaterial({ map: mudTexture(THREE), color: '#3b352c', roughness: 1, metalness: 0 }), {}));
  seabed.material.bumpMap = seabed.material.map; seabed.material.bumpScale = 1.4; seabed.rotation.x = -Math.PI / 2; seabed.position.set(-300, 0, 0); root.add(seabed);
  const bow = splitHull(THREE, parts, 'bow'), stern = splitHull(THREE, parts, 'stern'), ymin = -10.6;
  // xoay quanh tâm đoạn tàu
  const host = (grp, cx) => { const outer = new THREE.Group(), inner = new THREE.Group(); inner.position.x = -cx; inner.add(grp); outer.add(inner); return { outer, inner }; };
  const B = host(bow, 60), St = host(stern, -108), bowG = B.inner, sternG = St.inner;
  B.outer.position.set(60, -ymin - BURY, 0); B.outer.rotation.set(0.01, 0, -0.045);
  St.outer.position.set(STERN_POS[0], -ymin - 6, STERN_POS[1]); St.outer.rotation.set(0.12, STERN_YAW, 0.28);
  root.add(B.outer, St.outer); root.updateMatrixWorld(true);
  const nr = q.mobile ? 700 : 1700, items = [];
  const putItems = (grp, host, n, minX, maxX) => { sampleSurface(THREE, grp, n, r, minX, maxX).forEach((it) => { it.p.applyMatrix4(host.matrixWorld); it.n.transformDirection(host.matrixWorld);
    items.push(it); }); };
  putItems(bow, bowG, Math.round(nr * 0.7), CUT_BOW + 4, 140); putItems(stern, sternG, Math.round(nr * 0.3), -140, CUT_STERN - 3);
  root.add(rusticles(THREE, items, items.length, r, q.mobile));
  const deb = buildDebris(THREE, q); root.add(deb.group);
  const props = buildProps(THREE, 'wreck'); props.position.set(0, 0, 0); sternG.add(props);                 // bánh lái + 3 chân vịt theo toạ độ đuôi mô hình
  const bowAnchor = props.userData.anchor; if (bowAnchor) { bowAnchor.parent.remove(bowAnchor); bowG.add(bowAnchor); }
  const w = (x, y, z, host = null) => { const v = new THREE.Vector3(x, y, z); return host ? host.localToWorld(v) : v; };
  const spots = {
    bow: { pos: w(172, 19, 40), look: w(98, 11, -2, bowG) }, tip: { pos: w(176, 30, 30), look: w(128, 14, 0, bowG) },
    field: { pos: new THREE.Vector3(-233, 3.2, 72), look: new THREE.Vector3(-258, 0.2, 49) },
    stern: { pos: w(-190, 30, 40, sternG), look: w(-110, 8, 0, sternG) }, props: { pos: w(-196, 11, -34, sternG), look: w(-126, 0, 0, sternG) }
  };
  const solids = [{ host: bowG, min: [CUT_BOW + 12, -12, -12], max: [135, 9, 12] }];                         // thân dưới mũi (đặc), ROV không xuyên vào
  return { root, bowG, sternG, spots, solids, tris: bow.userData.tris + stern.userData.tris, rusticles: items.length, debris: deb, parts };
}
