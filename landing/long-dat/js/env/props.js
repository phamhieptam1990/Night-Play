// Vật thể trong hang: nhũ đá/măng đá (hang sâu + trên mặt hồ), đá quét rải trên bậc và ở tiền cảnh, rễ cây và cỏ ở tầng đất, trời ở miệng hang.
import { rng, noise, placer, merge, grid } from './util.js';
import { W0, ZB, LEDGES, WL, wallZ, rimY, ledgeZ } from './shape.js';
import { ZH } from '../ld-zones.js';

function dripGeo(THREE, seed) {
  const r = rng(seed), pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push(new THREE.Vector2(Math.max(0.004, 0.16 * Math.pow(1 - t, 1.5) * (0.75 + r() * 0.5) + (i === 0 ? 0.08 : 0)), t));
  }
  const g = new THREE.LatheGeometry(pts, 9), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 1 + (noise(p.getX(i) * 30 + seed, p.getY(i) * 14) - 0.5) * 0.5;
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}
export function createProps(THREE, scene, A, quality, group) {
  const mobile = quality.mobile, set = placer(THREE), r = rng(21), meshes = [], mirrorable = [];
  const add = (mesh, lo, hi, mirror) => {
    mesh.userData.band = [lo, hi];
    mesh.userData.full = mesh.count;
    mesh.frustumCulled = false;
    group.add(mesh);
    meshes.push(mesh);
    if (mirror) mirrorable.push(mesh);
    return mesh;
  };
  const X = W0 * 1.3;
  // nhũ đá treo dưới mép trần và mép bậc; măng đá mọc trên bậc, chừa giữa cho con vật
  const wet = new THREE.MeshStandardMaterial({ map: A.voi.map, color: 0xcdc0aa, roughness: 0.42, metalness: 0.02 });
  const hang = [[-ZH, -3.9, 2.6], [-22.4 - 0.9, -2.3, 1.7], [-27.2 - 0.9, -2.3, 1.7], [-31.8 - 0.9, -2.3, 1.7], [-2 * ZH, -3.9, 2.4], [-43.6 - 0.9, -2.3, 1.3]];
  for (const [y, z, len] of hang) {
    const n = mobile ? 20 : 40, m = new THREE.InstancedMesh(dripGeo(THREE, 3 + len * 9), wet, n);
    for (let i = 0; i < n; i++) {
      const x = r(-X, X), k = i % 6 === 0 ? r(1, 1.4) : r(0.25, 0.85);
      set(m, i, x, y + r(-0.1, 0.5), z + r(-1.6, 0.8), Math.PI, r(0, 6), 0, len * k * r(0.45, 0.8), len * k, len * k * r(0.45, 0.8));
    }
    add(m, y - len * 1.6, y + 1, y > WL);
  }
  for (const ly of LEDGES.filter((l) => l < -ZH)) {
    const n = mobile ? 14 : 24, m = new THREE.InstancedMesh(dripGeo(THREE, -ly), wet, n);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, x = side * r(2.3, X), k = r(0.5, 2.2);
      set(m, i, x, ly - 0.12, r(wallZ(x, ly) + 0.3, -2), 0, r(0, 6), 0, k * 1.1, k, k * 1.1);
    }
    add(m, ly - 0.5, ly + 2.5, ly > WL);
  }
  // đá quét
  if (A.rocks.length) {
    const rock = (tintHex) => new THREE.MeshStandardMaterial({ map: A.rocks[0].map, color: tintHex, roughness: 0.92 });
    const mats = [rock(0x8f7a66), rock(0xb4aca6), rock(0x7fa2a6), rock(0xc2ab90)];
    for (const ly of LEDGES) {
      const L = Math.floor(-ly / ZH), v = A.rocks[0], n = mobile ? 4 : 7, m = new THREE.InstancedMesh(v.geo, mats[L], n);
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1, x = side * r(3, X), k = r(0.6, 1.8);
        set(m, i, x, ly - 0.14, r(-4.6, -2), r(-0.1, 0.1), r(0, 6), r(-0.1, 0.1), k);
      }
      add(m, ly - 0.5, ly + 1.8, ly > WL);
    }
    // tiền cảnh: tảng đá to ở hai mép, chìm trong tối, tạo chiều sâu
    const dark = new THREE.MeshStandardMaterial({ map: A.rocks[0].map, color: 0x6e5a4c, roughness: 1 });
    for (let g = 0; g < 4; g++) {
      const n = 6, m = new THREE.InstancedMesh(A.rocks[0].geo, dark, n);
      for (let i = 0; i < n; i++) {
        const y = -g * ZH - 1 - i * 3, side = i % 2 ? 1 : -1;
        set(m, i, side * r(W0 * 0.98, W0 * 1.12), y - 1.5, r(0.4, 2), r(-0.5, 0.5), r(0, 6), side * r(0.2, 0.8), r(2.6, 4.2));
      }
      add(m, -(g + 1) * ZH - 2, -g * ZH + 2);
    }
  }
  if (A.pebbles.length) {
    const mat = new THREE.MeshStandardMaterial({ map: A.pebbles[0].map, color: 0xcdb9a0, roughness: 0.95 });
    LEDGES.slice(0, 6).forEach((ly, k) => {
      const v = A.pebbles[k % A.pebbles.length], n = mobile ? 9 : 22, m = new THREE.InstancedMesh(v.geo, mat, n);
      for (let i = 0; i < n; i++) {
        const x = r(-X * 0.8, X * 0.8), s2 = r(0.2, 0.9) * (Math.abs(x) < 1.8 ? 0.4 : 1);
        set(m, i, x, ly - 0.02, r(-4.2, ledgeZ(x, ly) - 0.2), 0, r(0, 6), 0, s2);
      }
      add(m, ly - 0.5, ly + 0.8, true);
    });
  }
  // rễ: ống thon dần rủ từ miệng hang và luồn dọc vách tầng đất
  const roots = [], rootR = rng(5);
  const tube = (pts, rad) => {
    const curve = new THREE.CatmullRomCurve3(pts), seg = mobile ? 14 : 22, sides = 5;
    const g = new THREE.TubeGeometry(curve, seg, rad, sides, false), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      curve.getPointAt(i / seg, c);
      for (let j = 0; j <= sides; j++) {
        const idx = i * (sides + 1) + j;
        v.fromBufferAttribute(p, idx).sub(c).multiplyScalar(1 - 0.85 * (i / seg)).add(c);
        p.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    return g;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (let i = 0; i < (mobile ? 44 : 80); i++) {
    const x0 = rootR(-X, X), top = i < 18 ? rimY(x0) : rootR(-12, 0), len = rootR(1.2, i < 18 ? 4.5 : 3), pts = [];
    let x = x0;
    for (let k = 0; k <= 4; k++) {
      const y = top - (len * k) / 4;
      if (k) x += rootR(-0.75, 0.75);
      pts.push(V(x, y, wallZ(x, y) + 0.12 + Math.sin((k / 4) * 3.14) * rootR(0, 0.7)));
    }
    const rad = rootR(0.02, i % 7 === 0 ? 0.14 : 0.065);
    roots.push(tube(pts, rad));
    if (rad > 0.04) roots.push(tube([pts[1], V(pts[2].x + rootR(-1, 1), pts[2].y - 0.2, pts[2].z + 0.25), V(pts[2].x + rootR(-1.5, 1.5), pts[3].y - 0.3, pts[3].z)], rad * 0.45));
  }
  const rootMesh = new THREE.Mesh(merge(THREE, roots), new THREE.MeshStandardMaterial({ map: A.tang.map, color: 0xc49a72, roughness: 1 }));
  rootMesh.userData.band = [-15, 7];
  group.add(rootMesh);
  meshes.push(rootMesh);
  // miệng hang: trời ấm phía sau, gờ đất và cỏ trên mép
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 34),
    new THREE.ShaderMaterial({
      fog: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 vUv;
        void main(){
          vec2 q = vUv - vec2(.54, .2);
          vec3 c = mix(vec3(1.0, .78, .46), vec3(.2, .46, .72), smoothstep(.02, .42, vUv.y));
          c += vec3(1., .85, .55) * exp(-dot(q, q) * 55.);
          gl_FragColor = vec4(c * 1.05, 1.);
        }`
    })
  );
  sky.position.set(0, 9, ZB - 7);
  sky.userData.band = [-4, 26];
  sky.userData.keep = true;
  group.add(sky);
  meshes.push(sky);
  const lip = grid(THREE, 60, 3, (u, v) => {
    const x = -X * 1.2 + u * X * 2.4, y = rimY(x), z = wallZ(x, y);
    return [x, y + Math.sin(v * 2.4) * 0.45 - v * v * 0.3, z - v * 2.2, x / 3, v, 0.8, 0.66, 0.5];
  });
  const lipMesh = new THREE.Mesh(lip, new THREE.MeshStandardMaterial({ map: A.nen.map, vertexColors: true, roughness: 1, side: THREE.DoubleSide }));
  lipMesh.userData.band = [-3, 8];
  group.add(lipMesh);
  meshes.push(lipMesh);
  const blade = new THREE.PlaneGeometry(0.09, 1, 1, 4), bp = blade.attributes.position;
  blade.translate(0, 0.5, 0);
  for (let i = 0; i < bp.count; i++) {
    const y = bp.getY(i);
    bp.setXYZ(i, bp.getX(i) * (1 - y * 0.92), y, y * y * 0.35);
  }
  blade.computeVertexNormals();
  const ng = mobile ? 420 : 900,
    grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0x6f9a3a, emissive: 0x1c2a08, side: THREE.DoubleSide, roughness: 0.8 }), ng);
  for (let i = 0; i < ng; i++) {
    const x = r(-X, X), y = rimY(x), s = r(0.3, 1.1);
    set(grass, i, x, y + 0.2 + r(-0.15, 0.2), wallZ(x, y) - r(-0.15, 1.5), r(-0.5, 0.5), r(-1.5, 1.5), r(-0.6, 0.6), s * 1.3, s, s);
  }
  add(grass, -3, 8);
  return { meshes, mirrorable };
}
