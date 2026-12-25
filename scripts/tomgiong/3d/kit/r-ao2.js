// Nuôi hai giai đoạn nhìn nghiêng từ trên: ao lắng -> ao ương -> ao nuôi, nền trong suốt tan dần ở mép.
// Diện tích hai ao đúng tỷ lệ mức giữa: ương 1.250 m² (500–2.000), nuôi 3.500 m² (2.000–5.000).
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, rng, smooth } from '/tomgionghuyhoang/js/tom3d/shared.js';
import { grass } from '/tomgionghuyhoang/js/tom3d/props.js';
import { makePaddle } from '/tomgionghuyhoang/js/tom3d/paddle.js';

const K2 = (3.2 * 2.3) / 3500;   // đơn vị² trên mỗi m²
const rect = (area, ratio) => { const w = Math.sqrt(area * K2 * ratio); return [w, (area * K2) / w]; };
const LANG = rect(800, 1.1), UONG = rect(1250, 1.25), NUOI = rect(3500, 1.4);

const LAYOUT = {
  ngang: { W: 2000, H: 1100, ponds: [[-3.55, 0.25, ...LANG], [-1.45, 0.1, ...UONG], [1.95, -0.1, ...NUOI]], view: { target: [-0.05, 0, 0], hw: 5.45, pitch: 0.9 }, out: 1600, small: 800 },
  doc: { W: 1100, H: 1900, ponds: [[0, -3.35, ...LANG], [0, -1.15, ...UONG], [0, 2.1, ...NUOI]], view: { target: [0, 0, -0.45], hw: 3.2, pitch: 1.02 }, out: 800, small: 480 },
};

const box = (x, z, [cx, cz, w, h], r = 0.3) => {
  const qx = Math.abs(x - cx) - w / 2 + r, qz = Math.abs(z - cz) - h / 2 + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
};
const seg = (x, z, [ax, az], [bx, bz]) => {
  const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
  return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t);
};
const GLSL = `float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
`;

function land(L) {
  const links = [0, 1].map((i) => [L.ponds[i], L.ponds[i + 1]]);
  const g = new THREE.PlaneGeometry(16, 16, 640, 640).rotateX(-Math.PI / 2), p = g.attributes.position, data = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const d = Math.min(...L.ponds.map((q) => box(x, z, q)));
    const c = Math.min(...links.map(([a, b]) => seg(x, z, a, b))) - 0.11;
    const noise = Math.sin(x * 9 + z * 4) * 0.008 + Math.sin(x * 3 - z * 11) * 0.008;
    let y = 0.16 * smooth(0.28, 0.1, d) * smooth(-0.02, 0.06, d);          // bờ đắp
    y -= 0.42 * smooth(0.06, -0.3, d) + 0.16 * smooth(0.05, -0.04, c) * smooth(-0.05, 0.05, d);
    p.setY(i, y + noise);
    data[i * 2] = d; data[i * 2 + 1] = c;
  }
  g.setAttribute('aD', new THREE.BufferAttribute(data, 2));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: 'attribute vec2 aD; varying vec2 vD; varying vec3 vP, vN; void main(){ vD = aD; vP = position; vN = normal; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: GLSL + `varying vec2 vD; varying vec3 vP, vN;
      void main(){ vec2 q = vP.xz; vec3 n = normalize(vN), l = normalize(vec3(-.55,.7,.45));
        float a = vn(q*5.)*.6 + vn(q*17.)*.4, big = vn(q*1.4+3.);
        vec3 grass = mix(vec3(.20,.29,.07), vec3(.44,.50,.15), big*.6 + a*.4);
        vec3 earth = mix(vec3(.50,.35,.18), vec3(.66,.50,.28), a);
        vec3 c = mix(grass, earth, smoothstep(.34,.2,vD.x + (a-.5)*.12));
        c = mix(c, vec3(.19,.15,.08), smoothstep(-.02,-.14,vP.y));
        c = mix(c, earth*.8, smoothstep(.1,.02,vD.y) * (1.-smoothstep(.34,.2,vD.x)) * .7);
        c *= .62 + .6*max(dot(n,l),0.);
        gl_FragColor = vec4(c, smoothstep(1.05, .35, vD.x + (big-.5)*.55)); }`,
  }));
}

function water(L) {
  const v4 = (q) => new THREE.Vector4(...q);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2).translate(0, -0.08, 0), new THREE.ShaderMaterial({
    uniforms: { uP: { value: L.ponds.map(v4) }, uL: { value: [0, 1].map((i) => new THREE.Vector4(L.ponds[i][0], L.ponds[i][1], L.ponds[i + 1][0], L.ponds[i + 1][1])) } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: GLSL + `uniform vec4 uP[3], uL[2]; varying vec3 vP;
      void main(){ vec2 q = vP.xz; float d = 9.;
        for (int i=0;i<3;i++){ vec2 e = abs(q-uP[i].xy) - uP[i].zw*.5 + .3; d = min(d, length(max(e,0.)) + min(max(e.x,e.y),0.) - .3); }
        float n = vn(q*vec2(3.,7.)) + .5*vn(q*vec2(7.,15.)+3.);
        // ao lắng hơi đục nhạt, hai ao nuôi xanh vỏ đỗ
        float settle = 1. - smoothstep(.0,.3, length(max(abs(q-uP[0].xy)-uP[0].zw*.5,0.)));
        vec3 c = mix(vec3(.33,.45,.15), vec3(.24,.34,.11), vn(q*1.3));
        c = mix(c, vec3(.38,.46,.36), settle);
        c = mix(c, vec3(.86,.90,.70), smoothstep(.98,1.3,n)*.6);
        float al = step(d, 0.) * .96;
        for (int i=0;i<2;i++){ vec2 a = uL[i].xy, b = uL[i].zw, ab = b-a; float t = clamp(dot(q-a,ab)/dot(ab,ab),0.,1.); float s = length(q-a-ab*t);
          if (d > 0. && s < .1) { float along = t*length(ab); float dash = smoothstep(.35,.9, fract(along*3.4 + s*3.)); c = mix(vec3(.34,.50,.34), vec3(.92,.97,.88), dash*.85); al = .96; } }
        gl_FragColor = vec4(c, al); }`,
  }));
  m.renderOrder = 3;
  return m;
}

function shoot(K, huong) {
  const L = LAYOUT[huong], { scene, sun } = K.stage(L.W, L.H);
  U.uLine.value = -10;
  sun.color.setHex(0xffdfa8);
  const fade = { value: 1 }, r = rng(8), areas = [];
  for (let i = 0; i < 1400; i++) {
    const x = (r() - 0.5) * 11, z = (r() - 0.5) * 11, d = Math.min(...L.ponds.map((q) => box(x, z, q)));
    const c = Math.min(seg(x, z, L.ponds[0], L.ponds[1]), seg(x, z, L.ponds[1], L.ponds[2]));
    if (d > 0.3 && d < 0.8 && c > 0.3) areas.push([x, x + 0.02, z, z + 0.02, 0]);
  }
  const tufts = grass(areas, areas.length * 3, fade, null, 31);
  tufts.scale.y = 0.6;
  const big = L.ponds[2], pd = makePaddle(fade);
  pd.group.position.set(big[0] - big[2] * 0.14, -0.05, big[1] - big[3] * 0.16); pd.group.scale.setScalar(0.62);
  scene.add(land(L), water(L), tufts, pd.group);
  scene.updateMatrixWorld(true);
  const cam = K.camera(L.W, L.H, { ...L.view, hh: 0.5 });
  const at = ([x, z, w, h], fz = 0) => new THREE.Vector3(x, 0.05, z + h * fz);
  const points = {};
  ['lang', 'uong', 'nuoi'].forEach((ten, i) => { points[ten] = at(L.ponds[i]); points[ten + 'Tren'] = at(L.ponds[i], -0.5); points[ten + 'Duoi'] = at(L.ponds[i], 0.5); });
  return K.finish(K.grab(scene, cam), { cam, points, out: L.out, small: L.small, kb: 158, kbS: 58, pad: 0.004, moTa: 'Ao lắng, ao ương và ao nuôi nối nhau, diện tích hai ao nuôi vẽ đúng tỷ lệ (hình minh hoạ)' });
}

export const items = { 'ao-2gd': async (K) => ({ 'ao-2gd-ngang': shoot(K, 'ngang'), 'ao-2gd-doc': shoot(K, 'doc') }) };
