// Hoạt ảnh bằng shader đỉnh (không bộ xương): uốn thân cá khi bơi, vỗ cánh, đi bốn chân/bò (đung đưa chân theo pha), nhảy. Dùng chung cho Mesh và InstancedMesh.
// Pha mỗi con: instanced lấy từ vị trí trong instanceMatrix, Mesh lấy từ uniform uPhase. Thời gian chung: setMotionTime(t).
import * as THREE from '../lib/three.module.min.js';
import { modelGeometry } from './kp-models.js';

const TIME = { value: 0 };
// kiểu phụ: leo trèo dùng bộ đổ bóng đi bốn chân, lượn dùng bộ đổ bóng bay
const ALIAS = { climb: 'walk4', glide: 'fly' };
export const motionKind = (k) => ALIAS[k] || k;
export const setMotionTime = (t) => { TIME.value = t; };
const TAU = 6.2831853;
const BEND = {
  swim: 'float w = clamp((1.0 - position.x) * 0.5, 0.0, 1.2); transformed.z += sin(uTime * uFreq * TAU + kpPh - position.x * 2.5) * uAmp * w * w;',
  fly: 'transformed.y += aM.x * sin(uTime * uFreq * TAU + kpPh) * uAmp * abs(position.z) + (1.0 - aM.x) * sin(uTime * uFreq * TAU + kpPh) * 0.04;',
  walk4: 'float sw = aM.x * sin(uTime * uFreq * TAU + aM.y + kpPh) * uAmp; transformed.x += sw * max(0.0, aM.z - position.y); transformed.y += aM.x * abs(sw) * 0.05;',
  crawl: 'float sw = aM.x * sin(uTime * uFreq * TAU + aM.y + kpPh) * uAmp; transformed.x += sw * max(0.0, abs(position.z) - aM.z);',
  hop: 'float hp = abs(sin(uTime * uFreq * TAU * 0.5 + kpPh)); transformed.y = transformed.y * (1.0 + 0.18 * (0.5 - hp)) + hp * uAmp;'
};
BEND.school = BEND.swim;
const DEFAULTS = { swim: [1.1, 0.32], school: [2.4, 0.3], fly: [2.2, 0.55], walk4: [1.2, 0.7], crawl: [2.4, 0.35], hop: [1.0, 0.9] };

// opts: { color, freq, amp, phase }
export function makeMotionMaterial(kind0, opts = {}) {
  const kind = motionKind(kind0);
  const [f0, a0] = DEFAULTS[kind];
  const mat = new THREE.MeshLambertMaterial({ color: opts.color ?? 0xffffff, flatShading: true, side: kind === 'fly' ? THREE.DoubleSide : THREE.FrontSide,
    emissive: opts.emissive ?? 0x000000, map: opts.map || null });
  const uni = { uTime: TIME, uFreq: { value: opts.freq ?? f0 }, uAmp: { value: opts.amp ?? a0 }, uPhase: { value: opts.phase ?? 0 } };
  mat.userData.motion = uni;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'attribute vec3 aM; uniform float uTime, uFreq, uAmp, uPhase; const float TAU = ' + TAU + ';\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `vec3 transformed = vec3(position);
#ifdef USE_INSTANCING
float kpPh = float(gl_InstanceID) * 1.37;
#else
float kpPh = uPhase;
#endif
${BEND[kind]}`);
  };
  mat.customProgramCacheKey = () => 'kp-' + kind;
  return mat;
}
export function makeMesh(kind0, opts = {}) {
  const kind = motionKind(kind0);
  const m = new THREE.Mesh(modelGeometry(kind), makeMotionMaterial(kind, opts));
  m.frustumCulled = false; m.userData.kind = kind; return m;
}
export function makeInstanced(kind0, count, opts = {}) {
  const kind = motionKind(kind0);
  const m = new THREE.InstancedMesh(opts.geometry || modelGeometry(kind), makeMotionMaterial(kind, opts), count);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.userData.kind = kind; return m;
}
