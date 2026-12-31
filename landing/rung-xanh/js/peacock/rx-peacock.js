// Đuôi công: mô hình gốc (đuôi KHÉP kéo dài sau) giữ nguyên thân; khi mở, vùng đuôi dài được shader thu lại thành đuôi ngắn nâu
// và một quạt lông bao đuôi (InstancedMesh) dựng lên từ lưng dưới. Không tạo vật thể mới mỗi khung hình.
// Mọi số đo theo hệ của mô hình: +z = đầu, y = 0 là mặt đất, cao ~0,72.
import { featherTexture, featherGeometry } from './rx-peacock-feather.js';

export const ROOT = [0, 0.37, 0.045];
const SPAN = (103 * Math.PI) / 180;
// [chiều dài lông, số lông, độ sáng]: hàng trong sẫm dần cho quạt có chiều sâu
const RINGS = [[0.81, 31, 1], [0.7, 28, 0.92], [0.58, 24, 0.84], [0.45, 20, 0.72], [0.32, 17, 0.55]];
const clamp = (v) => Math.min(1, Math.max(0, v));
export const smooth = (u) => { const k = clamp(u); return k * k * (3 - 2 * k); };
const openDir = (a) => [Math.sin(a), Math.cos(a), -0.13 + 0.3 * Math.sin(a) ** 2];

// điểm bất kỳ trên mô hình khi quạt mở hết (cùng phép thu như shader), và các điểm viền quạt — để máy quay lấy khung
export function foldPoint(p) {
  const w = smooth((0.11 - p.z) / 0.17);
  p.set(p.x + (p.x - ROOT[0]) * -0.5 * w, p.y + (p.y - ROOT[1]) * -0.6 * w, p.z + (p.z - ROOT[2]) * -0.78 * w);
}
export function fanOutline(THREE, n = 25) {
  const out = [], r = RINGS[0][0] * 1.02;
  for (let i = 0; i < n; i++) {
    const a = -SPAN + (2 * SPAN * i) / (n - 1), d = new THREE.Vector3(...openDir(a)).normalize();
    for (const k of [1, 0.6]) out.push(new THREE.Vector3(...ROOT).addScaledVector(d, r * k));
  }
  return out;
}

const BODY_VS = `
  vec3 pm = (uPM * vec4(transformed, 1.)).xyz;
  vPTail = smoothstep(.11, -.06, pm.z) * uPOpen;
  pm = mix(pm, vec3(${ROOT}) + (pm - vec3(${ROOT})) * vec3(.5, .4, .22), vPTail);
  // bước chân: hai chân đánh ngược nhau quanh khớp háng
  float leg = smoothstep(.25, .13, pm.y) * step(.09, pm.z) * step(abs(pm.x), .12);
  if (leg > 0.) {
    float side = pm.x < 0. ? -1. : 1., ang = sin(uPStep.x) * side * uPStep.y * leg;
    vec2 d = pm.zy - vec2(.19, .25);
    pm.z = .19 + d.x * cos(ang) - d.y * sin(ang); pm.y = .25 + d.x * sin(ang) + d.y * cos(ang) + max(cos(uPStep.x) * side, 0.) * uPStep.y * .07 * leg;
  }
  transformed = (uPMi * vec4(pm, 1.)).xyz;`;

function dressBody(mesh, rel, U) {
  for (const m of [].concat(mesh.material)) {
    const prev = m.onBeforeCompile;
    m.userData.noCut = true;   // không để hiệu ứng tan lá khoét vào thân công
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      Object.assign(sh.uniforms, { uPM: { value: rel }, uPMi: { value: rel.clone().invert() }, uPOpen: U.open, uPStep: U.step });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uPM, uPMi;\nuniform float uPOpen;\nuniform vec2 uPStep;\nvarying float vPTail;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>' + BODY_VS);
      // đuôi thật dưới quạt có màu nâu
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPTail;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .06, .03) + diffuseColor.rgb * .6, vPTail);');
    };
    m.customProgramCacheKey = () => 'peacock-body';
    m.needsUpdate = true;
  }
}

function fanMaterial(THREE, U) {
  const map = featherTexture(THREE);
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.14, roughness: 0.5, metalness: 0.1, alphaTest: 0.42,
    side: THREE.DoubleSide });
  m.userData.noCut = true;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uPTime: U.time, uPShake: U.shake, uPRaised: U.open });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPh;\nuniform float uPTime, uPShake;\nvarying float vPh;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vPh = aPh;
  transformed.z += sin(uPTime * 21. + aPh * 6.3) * uv.y * uv.y * .016 * uPShake;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPTime, uPRaised;\nvarying float vPh;')
      // mặt sau quạt: nâu xỉn; mặt trước: ánh kim lướt qua từng lông
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  if (gl_FrontFacing) {
    #ifdef USE_INSTANCING_COLOR
    totalEmissiveRadiance *= vColor.rgb;
    #endif
    float glint = pow(max(sin(uPTime * 2.2 + vPh * 17. + vMapUv.y * 5.), 0.), 14.);
    totalEmissiveRadiance *= 1. + glint * 3.5 * smoothstep(.68, .8, vMapUv.y);
  } else {
    float raised = smoothstep(.75, 1., uPRaised);   // lúc còn nằm trên lưng thì hai mặt như nhau
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .1, .05) * (.5 + diffuseColor.g * 1.6), raised);
    totalEmissiveRadiance = diffuseColor.rgb * .14;
  }`);
  };
  m.customProgramCacheKey = () => 'peacock-fan';
  return m;
}

function feathers(THREE, U) {
  const n = RINGS.reduce((s, r) => s + r[1], 0), geo = featherGeometry(THREE), ph = new Float32Array(n), list = [];
  const Z = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), M = new THREE.Matrix4();
  const basis = (dir, up) => {
    Y.set(...dir).normalize(); Z.set(...up).addScaledVector(Y, -Y.dot(Z.set(...up))).normalize(); X.crossVectors(Y, Z);
    return new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(X, Y, Z));
  };
  RINGS.forEach(([len, count, lit], ring) => {
    for (let i = 0; i < count; i++) {
      const a = -SPAN + (2 * SPAN * (i + 0.5)) / count, j = Math.sin(list.length * 12.9898) * 0.5, j2 = Math.sin(list.length * 78.233) * 0.5;
      ph[list.length] = (list.length * 0.618) % 1;
      list.push({
        lit: lit * (1 + j2 * 0.22), open: basis(openDir(a + j2 * 0.055), [0, 0, 1]), shut: basis([Math.sin(a) * 0.07, -0.46 - ring * 0.02, -0.89], [0, 1, 0]),
        len: len * (1 + j * 0.13), shutLen: Math.min(0.56, len), delay: (Math.abs(a) / SPAN) * 0.22 + ring * 0.015,
        z: ring * 0.011 + (i % 2) * 0.004, side: Math.sin(a) * 0.035
      });
    }
  });
  geo.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1));
  const mesh = new THREE.InstancedMesh(geo, fanMaterial(THREE, U), n);
  mesh.frustumCulled = false; mesh.visible = false; mesh.name = 'duoi-cong';
  geo.addEventListener('dispose', () => mesh.dispose());
  const tone = new THREE.Color();
  list.forEach((f, i) => mesh.setColorAt(i, tone.setScalar(f.lit)));
  const q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const place = (open, sway) => {
    for (let i = 0; i < n; i++) {
      const f = list[i], k = smooth(open * 1.25 - f.delay), grow = smooth((open - 0.07) * 3.5);
      q.slerpQuaternions(f.shut, f.open, k);
      const len = (f.shutLen + (f.len - f.shutLen) * k) * (0.6 + 0.4 * grow), w = (0.3 + 0.7 * k) * grow;
      p.set(ROOT[0] + f.side * k + sway * k * f.z, ROOT[1], ROOT[2] + f.z * k - (1 - k) * 0.03);
      mesh.setMatrixAt(i, M.compose(p, q, s.set(len * w * 1.12, len, len)));
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { mesh, place, tris: (n * geo.index.count) / 3 };
}

// scene: gltf.scene của một bản mô hình công. Trả về bộ điều khiển dùng lại được (gắn một lần).
export function attachPeacock(THREE, scene) {
  if (scene.userData.peacockCtl) return scene.userData.peacockCtl;
  const U = { open: { value: 0 }, step: { value: new THREE.Vector2() }, time: { value: 0 }, shake: { value: 0 } };
  let body = null; scene.traverse((o) => { if (o.isMesh && !body) body = o; });
  scene.updateMatrixWorld(true);
  dressBody(body, scene.matrixWorld.clone().invert().multiply(body.matrixWorld), U);
  const fan = feathers(THREE, U); scene.add(fan.mesh);
  let shown = -1;
  return (scene.userData.peacockCtl = {
    scene, mesh: fan.mesh, tris: fan.tris,
    get open() { return U.open.value; },
    // open 0..1; time: giây; calm = đứng yên tuyệt đối; walk = [pha bước, biên độ góc]
    set(open, time = 0, calm = false, phase = 0, swing = 0) {
      U.open.value = smooth(open * 1.3); U.time.value = calm ? 0 : time; U.step.value.set(phase, swing);
      // rung lông từng đợt ngắn khi quạt đã mở, giữa các đợt đứng yên
      U.shake.value = calm || open < 0.98 ? 0 : smooth(Math.sin(time * 1.15) * 3 - 1.8);
      fan.mesh.visible = open > 0.075;
      if (open !== shown) { shown = open; fan.place(open, 0); }
    }
  });
}
