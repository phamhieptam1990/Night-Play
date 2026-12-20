// Địa cầu cho cảnh hiện tượng: ngày/đêm theo hướng Mặt Trời thật, đèn đêm, mây, khí quyển; chèn được bóng nhật thực (hình học thật từng điểm ảnh)
// và vòng cực quang. Địa cầu quay theo giờ thiên văn Greenwich (gstRad) nên vĩ/kinh độ đúng với thời điểm.
import { THREE, loadTex, gstRad, llToLocal, SUN_R, MOON_R } from './vt-fx-view.js';
import { OVL_GLSL } from './vt-fx-shaders.js';

const VS = `varying vec2 vUv; varying vec3 vN, vP; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = `uniform sampler2D uDay, uNight, uCloud; uniform vec3 uSunDir, uSunPos, uMoonPos; uniform float uEcl, uTime, uAur, uKp, uPolar; uniform vec3 uPole;
varying vec2 vUv; varying vec3 vN, vP;
${OVL_GLSL}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float ndl = dot(N, uSunDir); float day = smoothstep(-0.06, 0.16, ndl);
  vec3 dc = texture2D(uDay, vUv).rgb; vec3 nc = texture2D(uNight, vUv).rgb; float cl = texture2D(uCloud, vUv).a;
  vec3 base = mix(dc, vec3(0.92), cl * 0.75); float lam = max(ndl, 0.0);
  float ecl = 0.0; if (uEcl > 0.5) { vec3 vs = uSunPos - vP, vm = uMoonPos - vP; vec3 a = normalize(vs), b = normalize(vm);
    float sep = atan(length(cross(a, b)), dot(a, b)); float rs = asin(${SUN_R.toFixed(4)} / length(vs)), rm = asin(${MOON_R.toFixed(4)} / length(vm)); ecl = ovl(rs, rm, sep); }
  vec3 col = base * lam * (1.0 - 0.93 * ecl) * 1.15 + nc * vec3(1.0, 0.8, 0.5) * (1.0 - day) * 1.6 * (1.0 - cl * 0.7);
  col += vec3(0.55, 0.7, 1.0) * pow(1.0 - max(dot(N, V), 0.0), 3.0) * (0.15 + 0.85 * day) * 0.9;
  if (uAur > 0.5) { float ang = acos(clamp(dot(N, uPole), -1.0, 1.0)); float ring = 0.3665 + 0.012 * uKp; // ~21° quanh cực từ, to dần theo Kp
    float azm = atan(dot(N, normalize(cross(uPole, vec3(0.0, 1.0, 0.01)))), dot(N, normalize(cross(cross(uPole, vec3(0.0, 1.0, 0.01)), uPole))));
    float band = exp(-pow((ang - ring) / (0.045 + 0.006 * uKp), 2.0)); float cur = nz(vec2(azm * 3.0 + uTime * 0.3, ang * 30.0)) * 0.6 + nz(vec2(azm * 9.0 - uTime * 0.5, ang * 60.0)) * 0.4;
    float wave = 0.55 + 0.45 * sin(azm * 4.0 + uTime * 0.7 + cur * 3.0); float vis = (1.0 - day) * band * (0.35 + 0.65 * cur) * wave;
    vec3 ac = mix(vec3(0.1, 1.0, 0.45), vec3(0.65, 0.3, 1.0), smoothstep(0.0, 0.07, ang - ring + 0.03)); col += ac * vis * (1.6 + uKp * 0.18); }
  gl_FragColor = vec4(col, 1.0); }`;
const AVS = `varying vec3 vN, vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const AFS = `uniform float uK; varying vec3 vN, vV; void main(){ float c = -dot(vN, vV); float i = pow(smoothstep(0.0, 0.36, c), 2.5) * uK * 0.6; gl_FragColor = vec4(vec3(0.3, 0.55, 1.0) * i, i); }`;

export async function createGlobe({ night = true, eclipse = false, aurora = false } = {}) {
  const [day, lights, cloud] = await Promise.all([
    loadTex('img/earth.webp'),
    loadTex('img/earth-lights.webp'),
    loadTex('img/earth-clouds.webp')
  ]);
  const U = {
    uDay: { value: day },
    uNight: { value: lights },
    uCloud: { value: cloud },
    uSunDir: { value: new THREE.Vector3(1, 0, 0) },
    uSunPos: { value: new THREE.Vector3() },
    uMoonPos: { value: new THREE.Vector3() },
    uEcl: { value: eclipse ? 1 : 0 },
    uTime: { value: 0 },
    uAur: { value: aurora ? 1 : 0 },
    uKp: { value: 3 },
    uPole: { value: new THREE.Vector3(0, 1, 0) }
  };
  const group = new THREE.Group(),
    earth = new THREE.Group();
  group.add(earth);
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 64),
    new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U })
  );
  earth.add(mesh);
  const atm = new THREE.Mesh(
    new THREE.SphereGeometry(1.07, 64, 40),
    new THREE.ShaderMaterial({
      vertexShader: AVS,
      fragmentShader: AFS,
      uniforms: { uK: { value: 1.6 } },
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  group.add(atm);
  const pole = llToLocal(80.7, -72.7); // cực từ bắc (xấp xỉ, hệ cố định theo Trái Đất)
  return {
    group,
    earth,
    mesh,
    U,
    // đặt thời điểm: xoay địa cầu theo giờ thiên văn, đặt hướng Mặt Trời / Mặt Trăng (hệ cảnh)
    setTime(date, sunV, moonV) {
      earth.rotation.y = gstRad(date);
      if (sunV) {
        U.uSunDir.value.copy(sunV).normalize();
        U.uSunPos.value.copy(sunV);
      }
      if (moonV) U.uMoonPos.value.copy(moonV);
      U.uPole.value.copy(pole).applyAxisAngle(new THREE.Vector3(0, 1, 0), earth.rotation.y);
    },
    marker(lat, lon, color = 0xffd54a, size = 0.012) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 8), new THREE.MeshBasicMaterial({ color }));
      llToLocal(lat, lon, 1.004, m.position);
      earth.add(m);
      return m;
    },
    dispose() {
      atm.geometry.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
      atm.material.dispose();
    }
  };
}
