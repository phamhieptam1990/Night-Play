// Vật rắn dựng bằng mã: đá lạnh, cục vôi, bao vôi.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { patch, rng } from '/tomgionghuyhoang/js/tom3d/shared.js';

const noise3 = (x, y, z) => Math.sin(x * 3.1 + Math.sin(z * 2.3)) * Math.sin(y * 3.7 + Math.sin(x * 1.9)) * Math.sin(z * 2.9 + Math.sin(y * 2.7));

function rough(g, amp, freq, seed) {
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + amp * (noise3(v.x * freq + seed, v.y * freq, v.z * freq) + 0.45 * noise3(v.x * freq * 2.7, v.y * freq * 2.7 + seed, v.z * freq * 2.7));
    // hạt nhỏ cho mặt vôi xốp
    const f = k + 0.018 * noise3(v.x * 13 + seed, v.y * 13, v.z * 13);
    p.setXYZ(i, v.x * f, v.y * f, v.z * f);
  }
  g.computeVertexNormals();
  return g;
}

/** khối lập phương bo tròn, hơi méo */
function cubeGeo(seed) {
  const g = new THREE.BoxGeometry(1, 1, 1, 14, 14, 14), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.copy(v).clampScalar(-0.32, 0.32);
    v.sub(c).setLength(0.18).add(c);
    const k = 1 + 0.07 * noise3(v.x * 2.4 + seed, v.y * 2.4, v.z * 2.4);
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  // BoxGeometry tách đỉnh theo mặt: lấy pháp tuyến theo hướng bo để cạnh liền
  const n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.copy(v).clampScalar(-0.32, 0.32); v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  return g;
}

const iceMat = () => new THREE.ShaderMaterial({
  transparent: true,
  vertexShader: 'varying vec3 vN, vV, vP; void main(){ vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }',
  fragmentShader: `varying vec3 vN, vV, vP;
    void main(){ vec3 n = normalize(vN), v = normalize(vV);
      n = normalize(n + .13*vec3(sin(vP.y*19.+vP.z*7.), sin(vP.z*17.+vP.x*11.), sin(vP.x*13.)));
      float fr = pow(1. - clamp(dot(n,v),0.,1.), 1.8);
      vec3 l = normalize(vec3(-.5,.75,.5));
      float d = max(dot(n,l),0.), s = pow(max(dot(n, normalize(l+v)),0.), 40.);
      float core = smoothstep(.45, .0, length(vP));
      vec3 c = mix(vec3(.36,.60,.60), vec3(.80,.91,.90), d*.8 + .1) + fr*vec3(.25,.22,.16) + s*.7 + core*.12;
      gl_FragColor = vec4(c, clamp(.62 + fr*.35 + s*.4 + core*.2, 0., .95)); }`,
});

/** list: [x, y, z, cạnh] */
export function iceCubes(list) {
  const group = new THREE.Group(), r = rng(91), mat = iceMat();
  list.forEach(([x, y, z, s], i) => {
    const m = new THREE.Mesh(cubeGeo(i * 1.7), mat);
    m.position.set(x, y, z); m.scale.set(s, s * (0.85 + r() * 0.2), s);
    m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5);
    m.renderOrder = 9 + z;
    group.add(m);
  });
  return group;
}

const fade = { value: 1 };
const limeMat = () => patch(new THREE.MeshStandardMaterial({ color: 0xd9d4c2, roughness: 0.95, envMapIntensity: 0.9, emissive: 0x1a1812 }), fade, { key: 'lime', rim: 0.12, caustic: 0 });

/** cục vôi: khối cầu bị vạt bởi vài mặt phẳng cho có cạnh gãy, rồi thêm hạt xốp */
function lumpGeo(seed) {
  const g = new THREE.SphereGeometry(1, 96, 64), p = g.attributes.position, v = new THREE.Vector3(), r = rng(seed);
  const planes = Array.from({ length: 16 }, () => ({ n: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), d: 0.66 + r() * 0.26 }));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    for (const { n, d } of planes) { const over = v.dot(n) - d; if (over > 0) v.addScaledVector(n, -over * 0.94); }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return rough(g, 0.055, 3.2, seed);
}

/** list: [x, y, z, bán kính] */
export function limeChunks(list) {
  const group = new THREE.Group(), r = rng(29), mat = limeMat();
  list.forEach(([x, y, z, s], i) => {
    const m = new THREE.Mesh(lumpGeo(i * 7 + 3), mat);
    m.position.set(x, y, z); m.scale.set(s * (1.08 + r() * 0.3), s * (0.85 + r() * 0.2), s * 1.05);
    m.rotation.set((r() - 0.5) * 0.6, r() * 6, (r() - 0.5) * 0.6);
    group.add(m);
  });
  return group;
}

/** bao dệt đứng, phồng giữa, miệng may dẹt; chữ VÔI in trên thân, không nhãn hiệu */
export function limeSack() {
  const W = 1.3, H = 1.75, D = 0.62;
  const g = new THREE.BoxGeometry(W, H, D, 70, 90, 30), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const u = v.x / (W / 2), t = v.y / (H / 2);
    const fill = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 6)), 0.5), side = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 4)), 0.45);
    v.z *= (0.1 + 0.9 * fill * (0.25 + 0.75 * side)) * (1 - 0.12 * Math.max(0, t));
    v.x *= 1 - 0.07 * fill * Math.abs(t) + 0.05 * Math.max(0, -t) * fill - 0.06 * (1 - fill) * Math.sign(t);
    const wr = noise3(v.x * 2.2, v.y * 2.6, v.z * 3) * 0.035 + noise3(v.x * 6, v.y * 5, 1) * 0.012;
    v.z += Math.sign(v.z) * wr; v.x += wr * 0.5 * u;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const c = document.createElement('canvas'); c.width = 520; c.height = 700;
  const x = c.getContext('2d');
  x.fillStyle = '#d6cfb6'; x.fillRect(0, 0, 520, 700);
  for (let i = 0; i < 700; i += 5) { x.fillStyle = `rgba(90,80,50,${i % 10 ? 0.1 : 0.05})`; x.fillRect(0, i, 520, 2); }
  for (let i = 0; i < 520; i += 5) { x.fillStyle = 'rgba(255,252,232,.22)'; x.fillRect(i, 0, 2, 700); }
  x.fillStyle = '#1f5a45'; x.fillRect(0, 500, 520, 26); x.fillRect(0, 540, 520, 8);
  x.fillStyle = '#8d3a22'; x.textAlign = 'center'; x.font = 'bold 150px "Helvetica Neue", Arial'; x.fillText('VÔI', 260, 390);
  x.strokeStyle = '#6d654a'; x.lineWidth = 4; x.setLineDash([14, 9]);
  for (const y of [34, 672]) { x.beginPath(); x.moveTo(0, y); x.lineTo(520, y); x.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const plain = patch(new THREE.MeshStandardMaterial({ color: 0xc4bea6, roughness: 0.8 }), fade, { key: 'sackS', rim: 0.2, caustic: 0 });
  const face = patch(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 }), fade, { key: 'sackF', rim: 0.2, caustic: 0 });
  return new THREE.Mesh(g, [plain, plain, plain, plain, face, face]);
}
