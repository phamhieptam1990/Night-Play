// Không gian dưới đất riêng cho từng nhóm loài có 3D: tổ kiến có vườn nấm, hang lửng có rễ và lối ra sáng, gò mối cho tê tê,
// bờ ruộng cho chuột, vòm hang thạch nhũ cho dơi. Đồ vật đứng yên quanh chủ thể (máy quay lượn thấy chiều sâu thật); phần nào chắn giữa
// máy quay và con vật thì cắt bỏ trong shader. Vài bóng tiền cảnh gắn theo máy quay, một nguồn sáng hắt từ một phía.
import { rng, placer, noise } from '../env/util.js';
import { dotTexture } from '../env/era-kit.js';

// tone = màu vách/nền/sương thay cho bộ mặc định; sun = [màu, mạnh, góc, cao] của luồng sáng một phía
export const HABITAT = {
  ant: { tone: { wall: 0x8a5a3c, floor: 0x7a4c30, fog: 0x100703 }, sun: [0xffc890, 9, 3.6, 3.4], fg: 'leaf', fgColor: 0x0d0f05 },
  badger: { tone: { wall: 0x7c5c40, floor: 0x6e5034, fog: 0x0e0804 }, sun: [0xffe6b0, 16, 4.0, 2.6], fg: 'root', fgColor: 0x140c05 },
  termite: { tone: { wall: 0xa0603c, floor: 0x8e5232, fog: 0x140803 }, sun: [0xffd0a0, 13, 2.6, 4.2], fg: 'spire', fgColor: 0x1a0b04 },
  field: { tone: { wall: 0x1d3150, floor: 0x55442c, fog: 0x07101e }, sun: [0xaecbff, 14, 3.8, 5.0], fg: 'grass', fgColor: 0x061006 },
  vault: { tone: { wall: 0x8d8a94, floor: 0x6c6670, fog: 0x07070c }, sun: [0x9ec4ff, 18, 2.5, 5.5], fg: 'spike', fgColor: 0x07070a }
};
const cutShader = (mat, U) => {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uCut = U.uCut;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut;').replace('#include <project_vertex>', `#include <project_vertex>
  vec4 wc = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
    wc = instanceMatrix * wc;
  #endif
  vCut = (modelMatrix * wc).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut;\nuniform vec2 uCut;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  {
    float along = dot(vCut.xz, uCut), side = abs(vCut.x * uCut.y - vCut.z * uCut.x);
    float k = smoothstep(-.6, .5, along) * (1. - smoothstep(1.3 + max(along, 0.) * .5, 2.1 + max(along, 0.) * .62, side));
    if (k > fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * .9 + .05) discard;
  }`);
  };
  mat.customProgramCacheKey = () => 'ld-cut';
};

export function createHabitat(THREE, kind, assets, mobile, groundAt) {
  const H = HABITAT[kind], group = new THREE.Group(), r = rng(kind.length * 131 + 7), set = placer(THREE), own = [], meshes = [];
  const U = { uCut: { value: new THREE.Vector2(0, 1) } };
  const mat = (o, basic) => {
    const m = new (basic ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial)(basic ? o : { roughness: 0.95, metalness: 0, ...o });
    cutShader(m, U);
    own.push(m);
    return m;
  };
  const soil = () => ({ map: assets?.dat?.map || null, normalMap: assets?.dat?.nor || null });
  const add = (mesh) => { group.add(mesh); own.push(mesh.geometry); meshes.push(mesh); mesh.frustumCulled = false; return mesh; };
  const many = (geo, m, n, place) => {
    const mesh = add(new THREE.InstancedMesh(geo, m, n));
    for (let i = 0; i < n; i++) place(mesh, i);
    return mesh;
  };
  const rough = (geo, amp, freq) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (noise(x * freq + y * freq * 0.7, z * freq - y * freq) - 0.5) * amp;
      p.setXYZ(i, x * k, y, z * k);
    }
    geo.computeVertexNormals();
    return geo;
  };
  // vị trí trên vòng quanh chủ thể
  const ring = (i, n, d0, d1, jit = 0.5) => { const a = ((i + r(-jit, jit)) / n) * Math.PI * 2, d = r(d0, d1); return [Math.cos(a) * d, Math.sin(a) * d, a]; };
  const tube = (pts, rad, seg) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, rad, 5);
  const merge = (geos) => {   // gộp nhiều ống/khối thành một lệnh vẽ
    const g = new THREE.BufferGeometry(), at = { position: [], normal: [], uv: [] };
    for (const src of geos) {
      const one = src.index ? src.toNonIndexed() : src;
      for (const k of Object.keys(at)) for (const x of one.attributes[k].array) at[k].push(x);
      src.dispose(); if (one !== src) one.dispose();
    }
    for (const [k, v] of Object.entries(at)) g.setAttribute(k, new THREE.Float32BufferAttribute(v, k === 'uv' ? 2 : 3));
    return g;
  };
  // miệng đường hầm: vòm đất quanh một lỗ tối
  const arches = (n, d, size) => {
    const arch = rough(new THREE.TorusGeometry(1, 0.34, 8, 20, Math.PI), 0.35, 3), hole = new THREE.CircleGeometry(0.96, 18, 0, Math.PI);
    const at = Array.from({ length: n }, (_, i) => { const [x, z] = ring(i, n, d, d + 1.2, 0.25); return [x, z, size * r(0.75, 1.15)]; });
    many(arch, mat({ ...soil(), color: H.tone.wall }), n, (m, i) => { const [x, z, s] = at[i]; set(m, i, x, -0.05, z, 0, Math.atan2(-x, -z), 0, s, s, s); });
    many(hole, mat({ color: 0x030201, side: THREE.DoubleSide }, true), n, (m, i) => { const [x, z, s] = at[i]; set(m, i, x, -0.05, z, 0, Math.atan2(-x, -z), 0, s, s, s); });
  };
  // lối ra sáng: lỗ tròn chói ở vách, có quầng
  const exit = (color, a, d, y, size) => {
    const x = Math.cos(a) * d, z = Math.sin(a) * d, look = Math.atan2(-x, -z);
    const disc = add(new THREE.Mesh(new THREE.CircleGeometry(size, 24), mat({ color, fog: false }, true)));
    disc.position.set(x, y, z); disc.rotation.y = look;
    const rim = add(new THREE.Mesh(rough(new THREE.TorusGeometry(size * 1.12, size * 0.3, 7, 24), 0.5, 4), mat({ ...soil(), color: H.tone.wall })));
    rim.position.copy(disc.position); rim.rotation.y = look;
    // quầng sáng mềm quanh lỗ (không dùng khối luồng sáng: nhìn nghiêng lộ thành mảng cạnh thẳng)
    const map = dotTexture(THREE);
    own.push(map);
    const halo = add(new THREE.Mesh(new THREE.PlaneGeometry(size * 6, size * 6), mat({ map, color, transparent: true, opacity: 0.3, depthWrite: false, fog: false,
      blending: THREE.AdditiveBlending }, true)));
    halo.position.set(x * 0.97, y, z * 0.97); halo.rotation.y = look;
  };
  const cones = (n, d0, d1, h0, h1, wide, color, top) => {
    const geo = rough(new THREE.ConeGeometry(1, 1, 7, 6), 0.5, 5);
    many(geo, mat({ map: assets?.voi?.map || null, color }), n, (m, i) => {
      const [x, z] = ring(i, n, d0, d1, 1.2), len = r(h0, h1), w = len * r(wide * 0.6, wide);
      set(m, i, x, top ? top - len / 2 : groundAt(x, z) + len / 2 - 0.05, z, top ? Math.PI : 0, r(0, 6), r(-0.05, 0.05), w, len, w);
    });
  };

  if (kind === 'ant') {
    arches(mobile ? 9 : 12, 4.2, 1.35);
    const ball = rough(new THREE.IcosahedronGeometry(1, 1), 0.7, 4), heaps = Array.from({ length: 5 }, (_, i) => ring(i, 5, 2.4, 3.3, 0.2));
    many(ball, mat({ color: 0xc9cfa4, emissive: 0x2a3018, roughness: 1 }), mobile ? 90 : 140, (m, i) => {
      const [hx, hz] = heaps[i % 5], a = r(0, 6.3), d = r(0, 0.7), s = r(0.1, 0.24);
      set(m, i, hx + Math.cos(a) * d, (0.7 - d) * r(0.2, 0.75), hz + Math.sin(a) * d, r(0, 3), r(0, 3), r(0, 3), s, s * 0.8, s);
    });
    const leaf = new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2);
    many(leaf, mat({ color: 0x5c8f32, emissive: 0x0e1c06, side: THREE.DoubleSide }), 44, (m, i) => {
      const [x, z] = ring(i, 44, 1.3, 4, 2), s = r(0.09, 0.2);
      set(m, i, x, r(0.03, 0.12), z, r(-0.4, 0.4), r(0, 6), r(-0.4, 0.4), s, 1, s * 0.6);
    });
  } else if (kind === 'badger') {
    const roots = [];
    for (let i = 0; i < (mobile ? 16 : 24); i++) {
      const [x, z] = ring(i, mobile ? 16 : 24, 3, 6.5, 0.8), top = r(4, 6);
      roots.push(tube([[x * 1.1, top + 1.5, z * 1.1], [x + r(-0.6, 0.6), top * 0.62, z + r(-0.6, 0.6)], [x + r(-0.9, 0.9), top * r(0.05, 0.4), z + r(-0.9, 0.9)]], r(0.035, 0.12), 14));
    }
    add(new THREE.Mesh(merge(roots), mat({ color: 0x8a6440 })));
    arches(3, 5.6, 1.5);
    exit(0xffdc9a, 4.05, 9, 2.3, 1.15);
    const blade = new THREE.ConeGeometry(0.02, 1, 3).translate(0, 0.5, 0);
    many(blade, mat({ color: 0xb8964e }), mobile ? 260 : 420, (m, i) => {   // ổ cỏ khô
      const [x, z] = ring(i, 260, 1.4, 3.2, 3);
      set(m, i, x, groundAt(x, z), z, r(0.9, 1.5), r(0, 6), 0, 1, r(0.25, 0.65), 1);
    });
  } else if (kind === 'termite') {
    const mound = rough(new THREE.ConeGeometry(1, 2, 18, 12).translate(0, 1, 0), 0.55, 2.6);
    const at = Array.from({ length: 8 }, (_, i) => { const [x, z] = ring(i, 8, 3.6, 5.8, 0.3); return [x, z, r(0.75, 1.25), r(0.9, 1.9)]; });
    many(mound, mat({ ...soil(), color: 0xc4744a }), 24, (m, i) => {   // gò chính + hai chóp phụ
      const [x, z, w, h] = at[i % 8], side = Math.floor(i / 8), a = r(0, 6.3), k = side ? r(0.4, 0.65) : 1;
      set(m, i, x + (side ? Math.cos(a) * w * 0.75 : 0), groundAt(x, z) - 0.08, z + (side ? Math.sin(a) * w * 0.75 : 0), 0, r(0, 6), 0, w * k, h * k, w * k);
    });
    many(new THREE.SphereGeometry(1, 6, 4), mat({ color: 0x0a0402 }, true), 96, (m, i) => {
      const [x, z, w, h] = at[i % 8], y = r(0.15, 1.1), rad = w * (1 - y / 2) * 0.86, a = r(0, 6.3), s = r(0.035, 0.09);
      set(m, i, x + Math.cos(a) * rad, y * h, z + Math.sin(a) * rad, 0, 0, 0, s, s, s);
    });
    many(new THREE.SphereGeometry(1, 6, 4), mat({ color: 0xf0d8ae, emissive: 0x33240e }), mobile ? 110 : 180, (m, i) => {   // đàn mối đi thành vệt
      const t = i / 110, a = 1.2 + t * 4.4, d = 1.5 + Math.sin(t * 17) * 0.25 + r(-0.12, 0.12), x = Math.cos(a) * d, z = Math.sin(a) * d;
      set(m, i, x, groundAt(x, z) + 0.035, z, 0, -a, 0, 0.028, 0.024, 0.065);
    });
  } else if (kind === 'field') {
    const bank = [];
    for (let i = 0; i < 11; i++) {
      const [x, z] = ring(i, 11, 4.8, 5.6, 0.15), g = rough(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0.4, 3);
      g.scale(1.9, r(0.7, 1.15), 1.1).rotateY(Math.atan2(-x, -z)).translate(x, -0.05, z);
      bank.push(g);
    }
    add(new THREE.Mesh(merge(bank), mat({ ...soil(), color: 0x7a6040 })));
    arches(2, 3.9, 0.8);
    const blade = new THREE.ConeGeometry(0.035, 1, 3, 5).translate(0, 0.5, 0), p = blade.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + p.getY(i) * p.getY(i) * 0.45);
    blade.computeVertexNormals();
    const clumps = Array.from({ length: 34 }, (_, i) => ring(i, 34, i % 3 ? 4.6 : 2.8, i % 3 ? 7.5 : 3.6, 0.6));
    const at = (i) => { const [x, z] = clumps[i % 34]; return [x + r(-0.22, 0.22), z + r(-0.22, 0.22)]; };
    many(blade, mat({ color: 0x86a84a, emissive: 0x0c1a08 }), mobile ? 480 : 720, (m, i) => {
      const [x, z] = at(i);
      set(m, i, x, groundAt(x, z) + (i % 3 ? 0.55 : 0), z, r(-0.22, 0.22), r(0, 6), r(-0.22, 0.22), 1, r(0.8, 2.1), 1);
    });
    many(new THREE.SphereGeometry(1, 5, 4), mat({ color: 0xe8c860, emissive: 0x2c2008 }), 200, (m, i) => {   // bông lúa
      const [x, z] = at(i);
      set(m, i, x + r(-0.3, 0.3), r(1.2, 2.1), z + r(-0.3, 0.3), r(-0.5, 0.5), 0, r(-0.5, 0.5), 0.035, 0.12, 0.035);
    });
    const moon = add(new THREE.Mesh(new THREE.CircleGeometry(0.9, 28), mat({ color: 0xdce8ff, fog: false }, true)));
    moon.position.set(-9, 6.4, -9); moon.lookAt(0, 1, 0);
  } else {
    cones(mobile ? 80 : 120, 2.2, 7.5, 0.7, 2.6, 0.17, 0xb8b0bc, 6.4);
    cones(mobile ? 36 : 56, 2.8, 7, 0.4, 2.0, 0.26, 0x9a929c);
    const column = rough(new THREE.CylinderGeometry(0.42, 0.62, 7, 10, 14), 0.8, 2.4);
    many(column, mat({ map: assets?.voi?.map || null, color: 0x9c949e }), 6, (m, i) => {
      const [x, z] = ring(i, 6, 5.4, 6.8, 0.25);
      set(m, i, x, 3.2, z, 0, r(0, 6), 0, r(0.7, 1.2), 1, r(0.7, 1.2));
    });
    exit(0xbcd8ff, 2.5, 9.5, 4.2, 1.2);
    many(new THREE.OctahedronGeometry(1, 0), mat({ color: 0x0c0a10 }, true), 46, (m, i) => {   // đàn dơi ngủ trên trần
      const [x, z] = ring(i, 46, 1.6, 4.5, 2);
      set(m, i, x, r(4.3, 5.2), z, 0, r(0, 6), 0, 0.09, 0.22, 0.07);
    });
  }

  // luồng sáng một phía
  const [color, power, a, y] = H.sun, sun = new THREE.PointLight(color, power, 16, 1.3);
  sun.position.set(Math.cos(a) * 4.6, y, Math.sin(a) * 4.6);
  group.add(sun);
  return {
    group, tone: H.tone, fg: H.fg, fgColor: H.fgColor,
    update(camera) { const d = Math.hypot(camera.position.x, camera.position.z) || 1; U.uCut.value.set(camera.position.x / d, camera.position.z / d); },
    dispose() {
      group.removeFromParent();
      own.forEach((x) => x.dispose());
      meshes.forEach((m) => { if (m.isInstancedMesh) m.dispose(); });
    }
  };
}
