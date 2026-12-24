// Sân khấu của chuyến thám hiểm: một buồng đá kín (vách gồ ghề, nền, tảng đá, nhũ/rễ) dựng quanh chủ thể để máy quay lượn đủ mọi phía.
// Đơn vị: chủ thể dài 2; nền phẳng y = 0 ở giữa. Dùng ảnh bề mặt + đá quét CC0 sẵn có của trang (env.assets).
import { fbm, noise, sm, rng, placer, grid } from '../env/util.js';
import { dotTexture } from '../env/era-kit.js';

const KIND = {
  burrow: { tex: 'dat', wall: 0x9a7456, floor: 0x8a684a, fog: 0x0d0704, dens: 0.028, rock: 0x6e5a48, hang: 'root', uv: 7 },
  cave: { tex: 'voi', wall: 0x9c9284, floor: 0x7c7266, fog: 0x070608, dens: 0.026, rock: 0x77706a, hang: 'spike', uv: 5 },
  water: { tex: 'voi', wall: 0x3f8a82, floor: 0x3c766c, fog: 0x031a1b, dens: 0.05, rock: 0x3f7a70, hang: 'spike', uv: 5 },
  rock: { tex: 'tang', wall: 0x8e745c, floor: 0x6e5844, fog: 0x0b0705, dens: 0.022, rock: 0x74604c, hang: null, uv: 4, strata: true }
};
export const floorAt = (x, z) => {
  const r = Math.hypot(x, z);
  return (fbm(x * 0.55 + 5, z * 0.55) - 0.5) * 0.5 * sm(2.2, 5, r) + sm(16, 24, r) * 5;
};

export function createSet(THREE, kind, assets, mobile, { tiny, bed, fly, yaw = 0, tone } = {}) {
  const K = { ...KIND[kind], ...tone }, group = new THREE.Group(), r = rng(29), set = placer(THREE), own = [];
  const A = assets?.[K.tex] || {}, grain = tiny ? 0.45 : 1;
  const mat = (o) => { const m = new THREE.MeshStandardMaterial({ roughness: kind === 'water' || kind === 'cave' ? 0.62 : 0.95, metalness: 0, ...o }); own.push(m); return m; };
  const add = (mesh) => { group.add(mesh); own.push(mesh.geometry); mesh.frustumCulled = false; return mesh; };
  // vách + trần: nửa cầu dẹt, lồi lõm; tối dần lên trần
  const nu = mobile ? 72 : 110, nv = mobile ? 30 : 48;
  const shade = (y, x, z) => {
    const band = K.strata ? 0.72 + noise(y * 1.5 + fbm(x * 0.2, z * 0.2) * 1.4, 3) * 0.56 : 0.85 + fbm(x * 0.4, y * 0.4 + z * 0.3) * 0.3;
    return band * (1 - 0.55 * sm(3, 11, y));
  };
  const wall = grid(THREE, nu, nv, (u, v) => {
    const a = u * Math.PI * 2, e = -0.12 + v * (Math.PI / 2 + 0.12);
    const cx = Math.cos(a) * Math.cos(e), cz = Math.sin(a) * Math.cos(e), cy = Math.sin(e);
    const bump = 1 + (fbm(cx * 3.2 + 2, cy * 5 + cz * 3.2) - 0.5) * 0.42 + (noise(cx * 11, cy * 14 + cz * 11) - 0.5) * 0.09
      + (K.strata ? sm(0.7, 1, (cy * 13) % 1) * 0.05 : 0);
    const x = cx * 23 * bump, y = cy * 12.5 * bump - 0.6, z = cz * 23 * bump, k = shade(y, x, z);
    return [x, y, z, u * K.uv * 3 * grain, v * K.uv * grain, k, k, k];
  }, true);
  add(new THREE.Mesh(wall, mat({ map: A.map, normalMap: A.nor, color: K.wall, vertexColors: true, side: THREE.DoubleSide })));
  const n = mobile ? 56 : 90;
  const ground = grid(THREE, n, n, (u, v) => {
    const x = (u - 0.5) * 52, z = (v - 0.5) * 52, k = 0.8 + fbm(x * 0.9, z * 0.9) * 0.45;
    return [x, floorAt(x, z) - 0.02, z, x / 4.5 * grain, z / 4.5 * grain, k, k, k];
  });
  add(new THREE.Mesh(ground, mat({ map: (assets?.nen || A).map, normalMap: (assets?.nen || A).nor, color: K.floor, vertexColors: true, side: THREE.DoubleSide })));
  // tảng đá quét xa + đá vụn gần: cho cảm giác bò sát
  const scatter = (list, count, place) => {
    if (!list?.length) return;
    const per = Math.ceil(count / list.length);
    list.forEach((it, j) => {
      const m = mat({ map: it.map, color: K.rock });
      const mesh = new THREE.InstancedMesh(it.geo, m, per);
      for (let i = 0; i < per; i++) place(mesh, i, j);
      mesh.frustumCulled = false;
      group.add(mesh);
    });
  };
  const big = (assets?.rocks || []).slice(0, 2), small = (assets?.pebbles || []).slice(0, 3);
  // tảng lớn nằm phía sau (z âm) và ở xa, không chắn đường máy quay
  scatter(big, mobile ? 8 : 12, (mesh, i, j) => {
    const a = r(0, Math.PI * 2), d = Math.sin(a) < 0 ? r(9, 17) : r(15, 19), x = Math.cos(a) * d, z = Math.sin(a) * d, s = r(1.6, Math.sin(a) < 0 ? 4.6 : 2.6) * (j ? 0.8 : 1);
    set(mesh, i, x, floorAt(x, z) - 0.15 * s, z, 0, r(0, 6), 0, s, s * r(0.6, 1.1), s);
  });
  scatter(small, mobile ? 36 : 60, (mesh, i) => {
    const a = r(0, Math.PI * 2), d = r(1.7, 12), x = Math.cos(a) * d, z = Math.sin(a) * d, s = r(0.12, d < 3 ? 0.3 : 0.7) * (tiny ? 1.7 : 1);
    set(mesh, i, x, floorAt(x, z) - s * 0.08, z, r(-0.2, 0.2), r(0, 6), r(-0.2, 0.2), s, s * r(0.5, 0.9), s);
  });
  if (K.hang) {
    const spike = K.hang === 'spike', geo = spike ? new THREE.ConeGeometry(1, 1, 7, 5) : new THREE.CylinderGeometry(0.16, 0.03, 1, 5, 7);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), k = 1 + (noise(y * 9, p.getX(i) * 7) - 0.5) * (spike ? 0.55 : 0.3);
      p.setXYZ(i, p.getX(i) * k + (spike ? 0 : Math.sin(y * 7) * 0.12), y, p.getZ(i) * k);
    }
    geo.computeVertexNormals();
    const count = mobile ? 34 : 56;
    const m = new THREE.InstancedMesh(geo, mat({ map: spike ? A.map : null, color: spike ? K.wall : 0x7a5636 }), count);
    for (let i = 0; i < count; i++) {
      const a = r(0, Math.PI * 2), d = r(4.5, 18), len = r(1.2, spike ? 4.5 : 5.5), top = 12.5 * Math.sqrt(Math.max(0, 1 - (d / 23) ** 2)) - 0.9;
      const w = spike ? len * r(0.1, 0.17) : len * 0.22;
      set(m, i, Math.cos(a) * d, top - len * 0.42, Math.sin(a) * d, spike ? Math.PI : r(-0.2, 0.2), r(0, 6), r(-0.06, 0.06), w, len, w);
    }
    m.frustumCulled = false;
    group.add(m);
    own.push(geo);
  }
  // bóng tiếp đất dưới chủ thể (không lơ lửng); hoá thạch nằm trên một mảng đá gốc của nó
  const shadowMap = dotTexture(THREE), shadowMat = new THREE.MeshBasicMaterial({ map: shadowMap, color: 0x000000, transparent: true, opacity: fly ? 0.35 : 0.72, depthWrite: false });
  own.push(shadowMap, shadowMat);
  const shadow = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadowMat));
  shadow.position.y = bed ? 0.13 : 0.04;
  shadow.rotation.y = yaw;
  shadow.scale.set(2.5, 1, fly ? 1.4 : 1.15);
  shadow.renderOrder = 1;
  if (bed) {
    const g = new THREE.CylinderGeometry(1, 1.12, 0.22, 44, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), k = 1 + (fbm(x * 2.3 + 4, z * 2.3) - 0.5) * 0.55;
      p.setXYZ(i, x * k, p.getY(i) + (noise(x * 6, z * 6) - 0.5) * 0.05, z * k);
    }
    g.computeVertexNormals();
    const slab = add(new THREE.Mesh(g, mat({ map: assets?.voi?.map, normalMap: assets?.voi?.nor, color: 0x857a6c, roughness: 1 })));
    slab.rotation.y = yaw;
    slab.scale.set(1.45, 1, 0.95);
  }
  return {
    group, kind, fog: K.fog, dens: K.dens,
    dispose() {
      group.removeFromParent();
      own.forEach((x) => x.dispose());
      group.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
    }
  };
}
