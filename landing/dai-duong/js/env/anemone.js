// Hải quỳ cá hề (kiểu Heteractis magnifica): thân trụ tím hồng, đĩa miệng, rất nhiều xúc tu mập đầu bo tròn, đung đưa theo sóng.
// Dựng bằng mã (chưa có bản quét CC0/CC BY nào ra dáng). Cỡ chuẩn: rộng ~1,1, cao ~0,62; màu nằm trong đỉnh.
const V = (THREE, x, y, z) => new THREE.Vector3(x, y, z);
// ống theo đường pts, bán kính radii, đầu bo tròn (cap); sway: 0 ở gốc → 1 ở ngọn
function tube(THREE, o, pts, radii, colors, sides, sway, phase, cap) {
  const base = o.pos.length / 3, a = V(THREE, 0, 0, 0), b = V(THREE, 0, 0, 0), t = V(THREE, 0, 0, 0), ref = V(THREE, 0.13, 0.05, 1).normalize();
  const ring = (p, dir, r, c, w, tilt) => {
    a.crossVectors(dir, ref).normalize(); b.crossVectors(dir, a).normalize();
    for (let s = 0; s < sides; s++) {
      const q = (s / sides) * Math.PI * 2, n = a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b, Math.sin(q));
      o.pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
      n.multiplyScalar(Math.cos(tilt)).addScaledVector(dir, Math.sin(tilt)); o.nor.push(n.x, n.y, n.z); o.col.push(...c); o.sway.push(w, phase);
    }
  };
  pts.forEach((p, i) => { t.copy(pts[Math.min(pts.length - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); ring(p, t.clone(), radii[i], colors[i], sway[i], 0); });
  const end = pts.length - 1, dir = t.clone(), R = radii[end], c = colors[end], w = sway[end];
  let rings = pts.length;
  if (cap) { for (const [along, rad, tilt] of [[0.55, 0.84, 0.58], [0.9, 0.47, 1.1]]) { ring(pts[end].clone().addScaledVector(dir, R * along), dir, R * rad, c, w, tilt); rings++; } }
  const tip = pts[end].clone().addScaledVector(dir, cap ? R * 1.02 : 0), pole = o.pos.length / 3;
  o.pos.push(tip.x, tip.y, tip.z); o.nor.push(dir.x, dir.y, dir.z); o.col.push(...c); o.sway.push(w, phase);
  for (let i = 0; i < rings - 1; i++) for (let s = 0; s < sides; s++) {
    const p = base + i * sides + s, q = base + i * sides + ((s + 1) % sides); o.idx.push(p, q, p + sides, q, q + sides, p + sides);
  }
  for (let s = 0; s < sides; s++) o.idx.push(base + (rings - 1) * sides + s, base + (rings - 1) * sides + ((s + 1) % sides), pole);
}
const lin = (THREE, hex) => new THREE.Color(hex).toArray();
// count: số xúc tu (mảnh hơn thân cá nhiều nên cần dày); sides: số cạnh; thick: hệ số bề mập (bản nhỏ ở xa mập hơn cho đỡ tốn)
export function anemoneGeometry(THREE, rnd, count = 420, sides = 6, thick = 1) {
  const o = { pos: [], nor: [], col: [], idx: [], sway: [] };
  const foot = lin(THREE, 0x2a0e20), column = lin(THREE, 0x6a2048), lip = lin(THREE, 0x6e3050), disc = lin(THREE, 0x3a2414);
  const root = lin(THREE, 0x35201c), low = lin(THREE, 0x643a1e), mid = lin(THREE, 0x94682a), high = lin(THREE, 0xae8c42);
  const tips = [0xe58a9c, 0xe89a7c, 0xdcc478, 0xbc80b4].map((h) => lin(THREE, h));
  // thân trụ loe lên đĩa miệng
  tube(THREE, o, [V(THREE, 0, -0.06, 0), V(THREE, 0, 0.07, 0), V(THREE, 0, 0.17, 0), V(THREE, 0, 0.23, 0), V(THREE, 0, 0.26, 0)],
    [0.23, 0.2, 0.29, 0.35, 0.29], [foot, column, column, lip, disc], 16, [0, 0, 0, 0, 0], 0, false);
  for (let i = 0; i < count; i++) {
    const k = Math.sqrt((i + 0.7) / count), a = i * 2.39996 + (rnd() - 0.5) * 0.3, ca = Math.cos(a), sa = Math.sin(a);
    const r = k * 0.34, L = 0.2 + rnd() * 0.15 + 0.07 * k, out = 0.1 + k * k * 0.8 + (k > 0.85 ? 0.55 : 0), y0 = 0.245 + 0.055 * (1 - k * k);
    const pts = [], rad = [], col = [], sw = [], tip = tips[Math.floor(rnd() * rnd() * tips.length)], w = (0.0125 + rnd() * 0.0035) * thick;
    const curl = (rnd() - 0.5) * 2.3, droop = rnd() * 0.8, lum = 0.82 + rnd() * 0.34;
    for (let j = 0; j <= 4; j++) {
      const u = j / 4, side = curl * Math.sin(u * 2.6) * u * L * 0.34, bend = out * (0.3 + 0.7 * u) + droop * u * u, fwd = L * u * Math.sin(bend);
      pts.push(V(THREE, ca * (r + fwd) - sa * side, y0 + L * u * Math.cos(bend), sa * (r + fwd) + ca * side));
      rad.push(w * [1.55, 1.22, 0.93, 0.74, 0.82][j]); col.push([root, low, mid, high, tip][j].map((v) => v * lum)); sw.push(u * u);
    }
    tube(THREE, o, pts, rad, col, sides, sw, rnd() * 6.28, true);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(o.sway, 2)); g.setIndex(o.idx);
  return g;
}
// time = { value: giây } do nơi dùng cập nhật
export function anemoneMaterial(THREE, time) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uAneT = time;
    // trong nhẹ: ngọn và mép nhìn xiên ánh lên chính màu của nó (ánh sáng xuyên qua)
    sh.fragmentShader = 'varying float vAneH;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      '{ float rim = 1.0 - abs(dot(normal, normalize(vViewPosition)));\noutgoingLight += diffuseColor.rgb * (0.04 + 0.12 * vAneH + 0.18 * rim * rim); }\n#include <opaque_fragment>');
    sh.vertexShader = 'attribute vec2 aSway;\nuniform float uAneT;\nvarying float vAneH;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ float ph = aSway.y; vAneH = aSway.x;
#ifdef USE_INSTANCING
ph += instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.9;
#endif
float wave = sin(uAneT * 1.25 + position.x * 3.0 + position.z * 2.0), own = sin(uAneT * 1.9 + ph);
transformed.x += aSway.x * (0.055 * wave + 0.028 * own);
transformed.z += aSway.x * (0.03 * sin(uAneT * 0.95 + position.z * 3.0) + 0.028 * cos(uAneT * 1.6 + ph));
transformed.y -= aSway.x * 0.012 * wave * wave; }`);
  };
  mat.customProgramCacheKey = () => 'dd-anemone';
  return mat;
}
