// Mặt Trời hoạt động (mô phỏng): tai lửa (prominence) vòng cung plasma, bão Mặt Trời / CME bắn ra, vết đen. Hình dựng minh hoạ, không phải số liệu trực tiếp.
import { fx } from './vt-fx.js';
import { THREE, createStage, glowSprite, llv, NOISE3 } from './vt-fx-planet-kit.js';

const SUN_VS = 'varying vec3 vN, vP, vL; void main(){ vL = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const SUN_FS = `uniform float uT, uSpots; uniform vec4 uSp[7]; varying vec3 vN, vP, vL; ${NOISE3}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float mu = max(dot(N, V), 0.0);
  float gr = f3(vL * 26.0 + vec3(0.0, 0.0, uT * 0.25)), gr2 = f3(vL * 70.0 - vec3(uT * 0.1)); float g = gr * 0.65 + gr2 * 0.35;
  vec3 c = mix(vec3(0.85, 0.28, 0.04), vec3(1.0, 0.72, 0.3), smoothstep(0.3, 0.75, g)); c *= 0.55 + 0.75 * pow(mu, 0.55);
  float um = 0.0, pu = 0.0; for (int i = 0; i < 7; i++) { vec4 s = uSp[i]; float d = acos(clamp(dot(vL, s.xyz), -1.0, 1.0)) / s.w; float wob = 0.88 + 0.25 * f3(vL * 18.0 + float(i) * 7.0);
    um = max(um, 1.0 - smoothstep(0.42 * wob, 0.5 * wob, d)); pu = max(pu, 1.0 - smoothstep(0.9 * wob, 1.25 * wob, d)); }
  um *= uSpots; pu *= uSpots; c = mix(c, c * vec3(0.55, 0.28, 0.12), pu * 0.8); c = mix(c, vec3(0.05, 0.015, 0.0), um * 0.95);
  c *= 1.0 + 0.35 * pow(1.0 - mu, 4.0) * 0.0; gl_FragColor = vec4(c * 1.15, 1.0); }`;
const ARC_VS = `attribute vec4 aS; uniform float uT, uPx, uK; uniform vec3 uA, uB; uniform float uH; varying float vA;
void main(){ float u = aS.x; vec3 a = normalize(uA), b = normalize(uB), m = normalize(a + b); float om = acos(clamp(dot(a, b), -1.0, 1.0));
  vec3 dir = normalize(mix(a, b, u) + (m - (a + b) * 0.5) * sin(3.14159 * u) * 0.0); dir = normalize(sin((1.0 - u) * om) * a + sin(u * om) * b);
  float h = uH * pow(sin(3.14159 * u), 0.8) * (1.0 + 0.07 * sin(uT * 1.3 + u * 9.0)); float tw = (aS.y - 0.5), st = aS.z;
  vec3 side = normalize(cross(dir, b - a)); float th = 0.012 + 0.03 * h; vec3 p = dir * (1.0 + h + tw * th * 1.4) + side * (st - 0.5) * 0.07 * (0.3 + sin(3.14159 * u) * 0.9) + dir * 0.0;
  p += normalize(cross(side, dir)) * sin(uT * 0.9 + aS.w * 6.28 + u * 5.0) * 0.004;
  vA = uK * (0.45 + 0.55 * aS.w) * smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.94, 1.0, u)); float big = pow(aS.w, 5.0); gl_PointSize = uPx * (0.6 + 0.5 * aS.w + 3.2 * big); vA *= mix(1.0, 0.3, big); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const ARC_FS = 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-r * r * 3.5); gl_FragColor = vec4(vec3(1.0, 0.2, 0.1) * k * vA, k * vA * 0.7); }';
const CME_FS = `uniform float uR, uK; uniform vec3 uD; uniform float uT; varying vec3 vN, vP, vL; ${NOISE3}
void main(){ vec3 N = normalize(vN); float c = dot(normalize(vL), uD); float cone = smoothstep(0.7, 0.96, c); if (cone < 0.01) discard;
  float rim = pow(1.0 - abs(dot(N, normalize(cameraPosition - vP))), 3.2); float nz = f3(vL * 7.0 + vec3(uT * 0.2)); float a = cone * (0.25 + 0.75 * rim) * (0.35 + 0.9 * nz) * uK * 0.8;
  gl_FragColor = vec4(mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.72, 0.5), nz), clamp(a * 1.4, 0.0, 1.0)); }`;

function arcs(parent, count, tier) {
  const out = [], PX = 5 * Math.min(devicePixelRatio || 1, 2), per = tier >= 2 ? 1300 : 600, defs = [[10, 12, 14, 40, 0.34], [-22, 22, -26, 52, 0.2], [28, -178, 24, -150, 0.3], [-5, -162, -8, -130, 0.26], [40, 4, 44, 30, 0.16], [0, 30, 4, 62, 0.38]];
  for (const d of defs.slice(0, count)) {
    const seed = new Float32Array(per * 4); for (let i = 0; i < per; i++) seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(per * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(seed, 4));
    const U = { uT: { value: 0 }, uPx: { value: PX }, uK: { value: 0.35 }, uA: { value: llv(d[0], d[1]) }, uB: { value: llv(d[2], d[3]) }, uH: { value: d[4] * 1.25 } };
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: ARC_VS, fragmentShader: ARC_FS, uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); p.frustumCulled = false; parent.add(p); out.push({ p, U });
  }
  return out;
}
const MODES = {
  'mat-troi-tai-lua': { title: { vi: 'Tai lửa Mặt Trời', en: 'Solar prominences' }, blurb: { vi: 'Vòng cung plasma khổng lồ bốc lên từ bề mặt Mặt Trời, cao hàng chục nghìn đến hàng trăm nghìn km, neo theo từ trường. Hình dựng minh hoạ.', en: 'Huge arcs of plasma lifting off the Sun, tens to hundreds of thousands of km tall, anchored by magnetic field. Illustration.' }, dist: 5.4, pitch: 0.12, arcs: 6, spots: 0.3, cme: 0 },
  'mat-troi-bao': { title: { vi: 'Bão Mặt Trời (CME)', en: 'Solar storm (CME)' }, blurb: { vi: 'Sự phóng khối vành nhật hoa (CME): hàng tỉ tấn plasma bắn ra không gian với tốc độ hàng trăm đến hàng nghìn km/s. Nếu hướng về Trái Đất có thể gây cực quang đẹp. Hình dựng minh hoạ.', en: 'A coronal mass ejection (CME): billions of tonnes of plasma flung into space at hundreds to thousands of km/s. Aimed at Earth it can trigger auroras. Illustration.' }, dist: 13, pitch: 0.12, arcs: 2, spots: 0.5, cme: 1 },
  'mat-troi-vet-den': { title: { vi: 'Vết đen Mặt Trời', en: 'Sunspots' }, blurb: { vi: 'Những vùng lạnh hơn (~3.700 °C so với ~5.500 °C xung quanh) nên trông tối, nơi từ trường mạnh xuyên qua bề mặt. Số vết đen tăng giảm theo chu kỳ ~11 năm. Hình dựng minh hoạ.', en: 'Cooler regions (~3,700 °C vs ~5,500 °C around) that look dark, where strong magnetic fields pierce the surface. Counts rise and fall on an ~11-year cycle. Illustration.' }, dist: 3.0, pitch: 0.2, arcs: 0, spots: 1, cme: 0 },
};
function reg(id, M) {
  let S = null;
  fx.register(id, {
    group: 'planet', real: false, title: M.title, blurb: M.blurb,
    async enter(ctx) {
      const tier = 2, stage = createStage(ctx, { fov: 36, dist: M.dist, minD: 1.5, maxD: 14, pitch: M.pitch, yaw: 0.4, spin: 0.012, milky: false, far: 4e4 });
      const sp = [[15, 30, 0.2], [-12, 55, 0.13], [20, -10, 0.11], [8, 110, 0.16], [-18, 8, 0.1], [24, 80, 0.09], [-6, -40, 0.14]].map(([la, lo, r]) => { const v = llv(la, lo); return new THREE.Vector4(v.x, v.y, v.z, r); });
      const U = { uT: { value: 0 }, uSpots: { value: M.spots }, uSp: { value: sp } };
      const sun = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.ShaderMaterial({ vertexShader: SUN_VS, fragmentShader: SUN_FS, uniforms: U })); stage.scene.add(sun);
      const glow = glowSprite(0xff9a3a, 5.2, 0.8); stage.scene.add(glow), glow.material.depthTest = false; glow.renderOrder = -1;
      const ar = arcs(sun, M.arcs, tier); let cme = null;
      if (M.cme) { const cU = { uR: { value: 1 }, uK: { value: 1 }, uD: { value: llv(14, 24) }, uT: { value: 0 } };
        const mk = (s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ vertexShader: SUN_VS, fragmentShader: CME_FS, uniforms: { ...cU, uK: { value: s } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); stage.scene.add(m); return m; };
        cme = { a: mk(1), b: mk(0.5), U: cU }; }
      S = { stage, U, sun, ar, cme, glow, M, t: 0 };
    },
    update(dt, t) {
      if (!S) return; S.t = t; S.U.uT.value = t; S.sun.rotation.y = t * 0.03; S.stage.place(dt, t); const ang = Math.atan2(S.stage.camera.position.x, S.stage.camera.position.z);
      for (const a of S.ar) { a.U.uT.value = t; a.U.uK.value = 0.42; } S.glow.position.set(0, 0, 0);
      if (S.cme) { const ph = ((t + 5) % 16) / 16, R = 1 + ph * 6.5, k = Math.min(1, ph * 6) * (1 - Math.pow(ph, 2.2)); S.cme.U.uT.value = t;
        for (const [m, s, kk] of [[S.cme.a, 1, 1.5], [S.cme.b, 0.8, 0.6]]) { m.scale.setScalar(1 + (R - 1) * s); m.material.uniforms.uK.value = k * kk; m.material.uniforms.uT.value = t; } void ang; }
    },
    render() { return S ? S.stage.render() : false; },
    status() { return L2(S ? S.M : M); },
    exit() { if (!S) return; S.stage.dispose(); S = null; }
  });
}
const L2 = (M) => document.documentElement.lang === 'en' ? 'Simulation (illustration) · drag to rotate · pinch to zoom' + (M.cme ? ' · CME can trigger aurora: see Aurora in Phenomena' : '') : 'Mô phỏng (hình minh hoạ) · kéo để xoay · chụm để phóng' + (M.cme ? ' · CME có thể gây cực quang: xem mục Cực quang' : '');
Object.entries(MODES).forEach(([id, M]) => reg(id, M));
