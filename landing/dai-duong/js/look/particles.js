// Tuyết biển nhiều lớp (hạt gần to nhoè, hạt xa li ti) + ít hạt phát quang chớp theo nhịp. Chuyển động tính trong shader.
import { WATER, LAMP } from './glsl.js';

const SNOW_VS = `attribute vec4 aSeed; uniform float uDdTime, uFall, uPx; varying float vA, vSoft; varying vec3 vCol;
uniform vec3 uDdSun;
${WATER}${LAMP}
void main(){
  vec3 p = position;
  p.y = mod(position.y - uFall * aSeed.y + 9., 18.) - 9.;
  p.x = mod(p.x + uDdTime * .05 * aSeed.y + 20., 40.) - 20.;   // dòng chảy ngang
  p.x += sin(uDdTime * .27 * aSeed.y + aSeed.z) * .22; p.z += cos(uDdTime * .21 + aSeed.z) * .18;
  vec4 mv = viewMatrix * vec4(p, 1.); float dist = -mv.z;
  float blur = smoothstep(9., 3., dist);                     // hạt sát ống kính: to và nhoè
  float deep = step(.01, uDdLamp), lit = clamp(ddLampAt(p) * 1.8, 0., 1.);
  float px = aSeed.x * uPx / max(dist, .5) * (1. + blur * 3. + deep * 1.5);
  gl_PointSize = clamp(px, 1.2, 48.); gl_Position = projectionMatrix * mv;
  // vùng sâu: bông tuyết nhoè; chỉ vài hạt (1/8) còn hơi sắc
  float sharp = step(.94, fract(aSeed.z * 7.31));
  vSoft = mix(blur, mix(1., .45, sharp), deep);
  vA = aSeed.w * min(px / 1.6, 1.) * (1. - blur * .9) * smoothstep(1.2, 3.5, dist) * exp(-max(dist - 14., 0.) * .09);
  // trong bóng tối chỉ thấy hạt nằm trong nón đèn, xa thì mất hẳn
  vA *= mix(1., smoothstep(.04, .7, lit) * exp(-max(dist - 9., 0.) * .22) * mix(.45, .9, sharp), uDdLamp);
  vCol = (ddWater(normalize(p - cameraPosition)) * 1.1 + uDdSun * .05) + uDdLampCol * ddLampAt(p) * .16;
}`;
const BIO_VS = `attribute vec4 aSeed; attribute vec3 aCol; uniform float uDdTime, uPx, uOp; varying float vA, vSoft; varying vec3 vCol;
void main(){
  vec3 p = position; p.y += sin(uDdTime * .23 + aSeed.z) * .5; p.x += cos(uDdTime * .17 + aSeed.z * 1.7) * .4;
  vec4 mv = viewMatrix * vec4(p, 1.); float k = pow(max(sin(uDdTime * aSeed.y - aSeed.w), 0.), 24.);   // chớp ngắn lan dọc chuỗi, nghỉ dài
  gl_PointSize = clamp(aSeed.x * (1. + k * .5) * uPx / -mv.z, 1., 9.); gl_Position = projectionMatrix * mv;
  vSoft = 1.; vA = uOp * k * .6; vCol = aCol * (1. + k * 1.6);
}`;
const FS = `varying float vA, vSoft; varying vec3 vCol;
void main(){
  float r = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., mix(.25, 0., vSoft), r) * vA;
  if (a < .003) discard;
  gl_FragColor = vec4(vCol * a, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const rnd = (a, b) => a + Math.random() * (b - a);
function cloud(THREE, n, place, seed, U, vs, extra) {
  const pos = new Float32Array(n * 3), sd = new Float32Array(n * 4), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) { pos.set(place(i), i * 3); sd.set(seed(i), i * 4); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 4));
  const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: FS, uniforms: { ...U, ...extra }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
}
export function createParticles(THREE, scene, quality, U) {
  const low = quality.tier === 'low', N = low ? 500 : quality.mobile ? 900 : 2200, BN = quality.mobile ? 28 : 49;
  const uFall = { value: 0 }, uPx = { value: 900 }, uOp = { value: 0 };
  // phần lớn li ti ở xa, ít hạt vừa, rất ít hạt sát ống kính
  const snow = cloud(THREE, N, (i) => (i % 40 === 0 ? [rnd(-6, 6), rnd(-9, 9), rnd(6, 13)] : [rnd(-20, 20), rnd(-9, 9), rnd(-14, 8)]),
    (i) => [i % 40 === 0 ? rnd(0.07, 0.12) : i % 9 === 0 ? rnd(0.06, 0.1) : rnd(0.016, 0.04), rnd(0.5, 1.5), rnd(0, 6.28), rnd(0.25, 0.8)], U, SNOW_VS, { uFall, uPx });
  // phát quang theo chuỗi 7 chấm li ti nối nhau (như sinh vật keo dài), không còn chấm to đơn lẻ
  const links = [];
  for (let c = 0; c < BN / 7; c++) {
    const x = rnd(-11, 11), y = rnd(-4, 6), z = rnd(-11, 4), ax = rnd(-0.22, 0.22), ay = rnd(-0.16, 0.16), bend = rnd(-0.03, 0.03), sp = rnd(0.45, 0.8), ph = rnd(0, 6.28);
    for (let i = 0; i < 7; i++) links.push({ p: [x + ax * i, y + ay * i + bend * i * i, z], s: [rnd(0.018, 0.034), sp, ph, i * 0.16 - ph] });
  }
  const bio = cloud(THREE, BN, (i) => links[i].p, (i) => links[i].s, U, BIO_VS, { uPx, uOp });
  const col = new Float32Array(BN * 3), hue = [[0.1, 0.55, 1], [0.15, 0.8, 0.9], [0.1, 0.45, 0.95], [0.2, 0.95, 0.7]];
  for (let i = 0; i < BN; i++) col.set(hue[i % 7 === 0 ? 3 : i % 3], i * 3);
  bio.geometry.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  scene.add(snow, bio);
  return {
    snow, bio,
    setGlow(k) { uOp.value = k; bio.visible = k > 0.01; },
    setPx(v) { uPx.value = v; },
    update(dt, vel, motion) { uFall.value += dt * (0.22 * motion - Math.max(-60, Math.min(60, vel)) * 0.012); }
  };
}
