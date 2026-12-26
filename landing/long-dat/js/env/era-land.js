// Trồng cây/đá/san hô cho từng kỷ (bản sao InstancedMesh, mỗi loại một lệnh vẽ) + bóng tiếp đất dưới gốc.
import { rng, placer, merge } from './util.js';
import { leafTexture, blobs } from './era-kit.js';
import { conifer, araucaria, cycad, treeFern, tuft, moundGeo, hornGeo, crinoid } from './era-flora.js';

export function plant(THREE, ctx) {
  const { kind, scene, height, assets, era, mobile, sway, clear } = ctx, r = rng(23), set = placer(THREE), col = new THREE.Color();
  const lam = (o) => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o });
  const needle = leafTexture(THREE, true), pinna = leafTexture(THREE, false);
  const leaf = (color, map) => lam({ color, map, alphaTest: 0.35, emissive: new THREE.Color(color).multiplyScalar(0.12) });
  const bark = lam({ map: era.bark, color: 0xc8b49a });
  const shade = blobs(THREE, 90, 0.42);
  let ns = 0;
  const shadow = (x, z, s) => ns < 90 && set(shade, ns++, x, height(x, z) + 0.05, z, 0, 0, 0, s);
  // rải n bản sao; zone = [zMin, zMax, |x|Max, nửa bề rộng lối trống phía trước]
  const scatter = (geo, mat, n, [z0, z1, xm, keep], [s0, s1], { tilt = 0, shadowK = 0, tint = 0.25, sink = 0.05, also } = {}) => {
    const m = new THREE.InstancedMesh(geo, mat, n), twin = also && new THREE.InstancedMesh(also[0], also[1], n);
    for (let i = 0; i < n; i++) {
      let x = r(-xm, xm);
      const z = r(z0, z1), s = r(s0, s1), a = r(0, 6.28), tx = r(-tilt, tilt), tz = r(-tilt, tilt);
      if (z > -13 && Math.abs(x) < keep) x += x < 0 ? -keep : keep;
      set(m, i, x, height(x, z) - sink, z, tx, a, tz, s);
      if (twin) set(twin, i, x, height(x, z) - sink, z, tx, a, tz, s);
      m.setColorAt(i, col.setScalar(1 - r(0, tint)));
      if (shadowK) shadow(x, z, s * shadowK);
    }
    for (const o of [m, twin]) {
      if (!o) continue;
      o.frustumCulled = false;
      scene.add(o);
    }
    return m;
  };
  const tree = (g, leafMat, n, zone, size, o) => scatter(g.trunk, bark, n, zone, size, { also: [g.crown, leafMat], tint: 0, ...o });
  if (ctx.rocks.length) scatter(ctx.rocks[0].geo, new THREE.MeshStandardMaterial({ color: era.D.rock, map: ctx.rocks[0].map, roughness: 0.9 }), mobile ? 9 : 16, [-30, 3, 28, clear], [0.5,
    2.2], { shadowK: 1.3, sink: 0.12 });
  if (ctx.pebbles.length) scatter(ctx.pebbles[0].geo, new THREE.MeshStandardMaterial({ color: era.D.rock, map: ctx.pebbles[0].map, roughness: 0.9 }), mobile ? 8 : 22, [-8, 9, 12, 1.4], [0.5,
    1.4], { sink: 0.02 });
  const ferns = (n, zone, size, color) => era.ferns.slice(0, mobile ? 2 : 4).forEach((f) =>
    scatter(f.geo, lam({ map: f.map, color, alphaTest: 0.3, emissive: 0x101804, emissiveMap: f.map }), n, zone, size, { shadowK: 0.85 }));
  if (kind === 'ice') {
    const pine = conifer(THREE), needles = leaf(0x3d5a4c, needle);
    tree(pine, needles, mobile ? 16 : 34, [-46, -15, 34, 9], [0.8, 1.7], { shadowK: 2.6 });
    tree(pine, needles, mobile ? 3 : 6, [-13, -5, 19, 10], [0.7, 1.2], { shadowK: 2.6 });
    scatter(tuft(THREE, 11, 0.8), lam({ color: 0xc8aa6a, map: pinna, emissive: 0x2a200c }), mobile ? 150 : 420, [-22, 9, 20, 1.6], [0.45, 1.25], { tilt: 0.12 });
  } else if (kind === 'cret') {
    tree(araucaria(THREE), leaf(0x3f5e2c, needle), mobile ? 9 : 18, [-46, -17, 34, 6], [0.9, 1.6], { shadowK: 3 });
    tree(conifer(THREE, 4), leaf(0x49682e, needle), mobile ? 10 : 22, [-44, -14, 32, 8], [0.9, 1.9], { shadowK: 2.6 });
    tree(treeFern(THREE), leaf(0x6e9236, pinna), mobile ? 6 : 11, [-24, -6, 22, 8], [0.7, 1.25], { shadowK: 2 });
    tree(cycad(THREE), leaf(0x587c2a, pinna), mobile ? 9 : 17, [-20, 4, 17, 4.5], [0.65, 1.3], { shadowK: 2.4 });
    ferns(mobile ? 15 : 24, [-24, 6, 19, 3.2], [0.8, 2.1], 0xd8e0b8);
    // lá mục rụng trên đất trống
    const litter = new THREE.PlaneGeometry(0.34, 0.16).rotateX(-Math.PI / 2);
    scatter(litter, lam({ color: 0x8a6a34, map: pinna, alphaTest: 0.3 }), mobile ? 120 : 380, [-12, 10, 13, 0], [0.6, 1.4], { tilt: 0.3, sink: -0.03, tint: 0.5 });
  } else {
    const algae = tuft(THREE, 9, 1.5, 4);
    scatter(algae, sway(lam({ color: 0x4f9a5c, map: pinna, emissive: 0x0c2a1a })), mobile ? 40 : 100, [-30, 3, 24, 3.4], [0.5, 1.5]);
    scatter(moundGeo(THREE), new THREE.MeshStandardMaterial({ color: 0xa8845c, roughness: 0.8, map: era.barkAlt }), mobile ? 14 : 30, [-24, 4, 20, 2.6], [0.45, 1.8], { shadowK: 1.7,
      sink: 0.06 });
    scatter(hornGeo(THREE), new THREE.MeshStandardMaterial({ color: 0xa8745a, roughness: 0.8, side: THREE.DoubleSide }), mobile ? 30 : 70, [-18, 6, 14, 2.2], [0.35, 1.1], { tilt: 0.35,
      shadowK: 0.6 });
    const tube = merge(THREE, [0, 1, 2, 3].map((i) => new THREE.CylinderGeometry(0.11, 0.07, 0.5 + i * 0.22, 9, 3, true).translate(Math.cos(i * 2) * 0.17, (0.5 + i * 0.22) / 2,
      Math.sin(i * 2) * 0.17)));
    scatter(tube, new THREE.MeshStandardMaterial({ color: 0x8a6e86, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x140c16 }), mobile ? 9 : 20, [-18, 2, 15, 3], [0.6, 1.5], { shadowK: 1 });
    // vụn san hô, đá nhỏ sát chỗ nhìn cận
    scatter(hornGeo(THREE), new THREE.MeshStandardMaterial({ color: 0xb87a62, roughness: 0.8, side: THREE.DoubleSide }), mobile ? 16 : 30, [-6, 3, 5.5, 1.7], [0.2, 0.55], { tilt: 1.3,
      shadowK: 0.7 });
    scatter(moundGeo(THREE), new THREE.MeshStandardMaterial({ color: 0x8a9a6a, roughness: 0.85, map: era.barkAlt }), mobile ? 10 : 20, [-7, 3, 6, 1.9], [0.15, 0.55], { shadowK: 1.5 });
    const lily = crinoid(THREE);
    scatter(lily.trunk, sway(lam({ color: 0xc8a878 })), mobile ? 14 : 32, [-20, -1, 17, 3.8], [0.7, 1.6], { also: [lily.crown, sway(leaf(0xe0a050, pinna))], tint: 0, shadowK: 0.8 });
  }
  shade.count = ns;
  scene.add(shade);
}
// khóm sát máy ở hai mép khung (vị trí/cỡ đặt theo tỉ lệ màn trong era.js); userData.r = bán kính chuẩn
export function foreground(THREE, kind, era, scene) {
  return [0, 1].map((i) => {
    let m;
    if (kind === 'cret' && era.ferns.length) {
      const f = era.ferns[i % era.ferns.length];
      m = new THREE.Mesh(f.geo.clone(), new THREE.MeshLambertMaterial({ map: f.map, color: 0x6a7858, alphaTest: 0.3, side: THREE.DoubleSide }));
      m.userData.r = 0.5;
    } else if (kind === 'ice') {
      m = new THREE.Mesh(tuft(THREE, 60, 0.6, 17 + i), new THREE.MeshLambertMaterial({ color: 0x6e5a38, side: THREE.DoubleSide }));
      m.userData.r = 0.62;
    } else {
      m = new THREE.Mesh(tuft(THREE, 16, 1.4, 21 + i), new THREE.MeshLambertMaterial({ color: 0x1c4a3a, side: THREE.DoubleSide }));
      m.userData.r = 0.8;
    }
    m.rotation.y = i * 2.4;
    scene.add(m);
    return m;
  });
}
