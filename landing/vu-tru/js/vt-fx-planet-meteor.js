// Thiên thạch lao vào khí quyển Trái Đất (mô phỏng): cầu lửa chói + vệt khói/đuôi plasma, nổ vỡ cuối đường ở độ cao ~30 km rồi tắt. Nhìn từ quỹ đạo, phía đêm của Trái Đất. Lặp mỗi ~9 giây.
import { fx } from './vt-fx.js';
import { THREE, createView, geoVec, reduce } from './vt-fx-view.js';
import { createStars } from './vt-fx-stars.js';
import { createGlobe } from './vt-fx-globe.js';
import { glowSprite } from './vt-fx-planet-kit.js';

const TRAIL_VS = `attribute vec4 aS; uniform vec3 uHead, uDir, uP1, uP2; uniform float uLen, uK, uPx; varying float vA; varying vec3 vC;
void main(){ float s = aS.x; vec3 p = uHead - uDir * s * uLen + (uP1 * (aS.y - 0.5) + uP2 * (aS.z - 0.5)) * 0.0016 * (0.3 + s * 2.2); vA = uK * pow(1.0 - s, 1.6) * (0.4 + 0.6 * aS.w);
  vC = mix(vec3(1.0, 0.95, 0.85), mix(vec3(1.0, 0.55, 0.2), vec3(0.8, 0.25, 0.1), smoothstep(0.35, 1.0, s)), smoothstep(0.0, 0.3, s)); gl_PointSize = uPx * (1.0 + 2.0 * (1.0 - s) * aS.w); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const TRAIL_FS = 'varying float vA; varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-r * r * 3.0); gl_FragColor = vec4(vC * k * vA, k * vA); }';
const SPARK_VS = `attribute vec4 aS; uniform vec3 uHead, uDir, uP1, uP2; uniform float uT, uPx; varying float vA;
void main(){ vec3 v = uDir * (0.02 + 0.03 * aS.x) + uP1 * (aS.y - 0.5) * 0.05 + uP2 * (aS.z - 0.5) * 0.05; vec3 p = uHead + v * uT; vA = max(0.0, 1.0 - uT / (0.7 + aS.w)) * step(0.0, uT); gl_PointSize = uPx * (1.5 + 2.0 * aS.w); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const SPARK_FS = 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-r * r * 3.0); gl_FragColor = vec4(vec3(1.0, 0.75, 0.4) * k * vA, k * vA); }';
const pts = (n, vs, fs, U) => { const s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 4));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); p.frustumCulled = false; return p; };
const LOOP = 9.5; let off = null; fx.dbgMeteor = (x) => { off = x; };
let S = null;
fx.register('thien-thach-roi', {
  group: 'planet', real: false, title: { vi: 'Thiên thạch rơi vào khí quyển', en: 'Meteoroid entering the atmosphere' },
  blurb: { vi: 'Mỗi ngày hàng tấn thiên thạch lao vào khí quyển với tốc độ 11–72 km/s. Ma sát nén và nung không khí thành plasma sáng chói (cầu lửa) ở độ cao ~100 km; phần lớn cháy hết hoặc vỡ nổ ở ~30–50 km. Cảnh dựng mô phỏng, nhìn từ quỹ đạo.', en: 'Tonnes of meteoroids hit the atmosphere daily at 11–72 km/s. Compression heats the air into glowing plasma (a fireball) near 100 km; most burn up or fragment around 30–50 km. Simulated view from orbit.' },
  async enter(ctx) {
    const view = createView(ctx, 50, 0.001, 50), stars = createStars({ milky: false }); stars.setBright(1); view.scene.add(stars.group);
    const globe = await createGlobe({}), n = new THREE.Vector3(0.28, 0.5, 0.82).normalize(), date = new Date(); view.scene.add(globe.group);
    const sunV = geoVec(window.Astronomy.Body.Sun, date); globe.setTime(date, n.clone().negate().multiplyScalar(sunV.length()), null); globe.U.uSunDir.value.copy(n).negate(); globe.group.children[1].material.uniforms.uK.value = 0.5;
    const e = new THREE.Vector3(0, 1, 0).cross(n).normalize(), nn = n.clone().cross(e).normalize(), dir = e.clone().multiplyScalar(Math.cos(0.42)).addScaledVector(n, -Math.sin(0.42)).normalize();
    const start = n.clone().multiplyScalar(1.0185).addScaledVector(e, -0.045), pathLen = (0.0185 - 0.0048) / Math.sin(0.42), p1 = nn.clone(), p2 = n.clone();
    const TU = { uHead: { value: new THREE.Vector3() }, uDir: { value: dir }, uP1: { value: p1 }, uP2: { value: p2 }, uLen: { value: 0.03 }, uK: { value: 0 }, uPx: { value: 6 * Math.min(devicePixelRatio || 1, 2) } };
    const SU = { uHead: { value: new THREE.Vector3() }, uDir: { value: dir }, uP1: { value: p1 }, uP2: { value: p2 }, uT: { value: -1 }, uPx: { value: 4 * Math.min(devicePixelRatio || 1, 2) } };
    const trail = pts(900, TRAIL_VS, TRAIL_FS, TU), sparks = pts(140, SPARK_VS, SPARK_FS, SU), head = glowSprite(0xfff0d0, 0.004, 1), flash = glowSprite(0xffd9a0, 0.02, 0);
    view.scene.add(trail, sparks, head, flash); S = { view, stars, globe, n, e, nn, dir, start, pathLen, TU, SU, trail, sparks, head, flash, mid: start.clone().addScaledVector(dir, pathLen * 0.5), t0: 0 };
  },
  update(dt, t) {
    if (!S) return; const T = off != null ? off : t % LOOP, a = 1.6, b = 4.6, p = (T - a) / (b - a), cam = S.view.camera, k = Math.max(0, Math.min(1, p)); S.stars.tick(t);
    const hp = S.start.clone().addScaledVector(S.dir, S.pathLen * k), bright = p < 0 ? 0 : p < 1 ? Math.pow(k, 1.5) : Math.max(0, 1 - (T - b) / 1.8);
    S.TU.uHead.value.copy(hp); S.TU.uLen.value = 0.022 + 0.016 * k; S.TU.uK.value = bright * 1.1; S.head.position.copy(hp); S.head.scale.setScalar(0.003 + 0.011 * bright * (p < 1 ? 1 : 0.4)); S.head.material.opacity = p < 1 ? Math.min(1, bright * 1.4) : 0;
    const fl = T > b && T < b + 0.6 ? 1 - (T - b) / 0.6 : 0; S.flash.position.copy(hp); S.flash.scale.setScalar(0.012 + 0.05 * fl); S.flash.material.opacity = fl * 0.9;
    S.SU.uHead.value.copy(S.start.clone().addScaledVector(S.dir, S.pathLen * 0.9)); S.SU.uT.value = T > a + 0.9 * (b - a) ? T - (a + 0.9 * (b - a)) : -1;
    const eye = S.mid.clone().addScaledVector(S.nn, -0.05).addScaledVector(S.n, 0.006).addScaledVector(S.e, -0.004); cam.position.copy(eye); cam.up.copy(S.n); cam.lookAt(S.mid.clone().addScaledVector(S.n, -0.001));
    S.globe.U.uTime.value = t;
  },
  render() { return S ? S.view.render() : false; },
  status() { return document.documentElement.lang === 'en' ? 'Meteoroid entering (simulation) · fireball ~100 km, breaks up near 30 km' : 'Thiên thạch lao vào khí quyển (mô phỏng) · cầu lửa ~100 km, vỡ nổ ở ~30 km'; },
  exit() { if (!S) return; S.globe.dispose(); S.trail.geometry.dispose(); S.sparks.geometry.dispose(); S.view.dispose(); S = null; }
});
void reduce;
