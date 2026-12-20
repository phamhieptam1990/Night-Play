// Cảnh "lơ lửng trong tầng mây" cho bốn khí khổng lồ: bầu trời + hai tầng mây fbm vẽ bằng một shader toàn màn hình (đáy mây cuộn, tầng trên thưa), vuốt để nhìn quanh.
// Đăng ký vào bộ cảnh: scenes.register('cloud', ...). Số octave theo bậc chất lượng.
import * as THREE from 'three';
import { getLevel } from './vt-quality.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FS = `precision highp float; varying vec2 vUv; uniform float uT, uYaw, uPitch, uAsp, uBand; uniform vec3 uDeep, uMid, uBright, uSkyT, uSkyH; uniform int uOct;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { if (i >= uOct) break; s += a * n(p); p = p * 2.03 + vec2(7.3, 1.7); a *= 0.5; } return s; }
void main(){
  vec2 q = (vUv - 0.5) * vec2(uAsp, 1.0); vec3 rd = normalize(vec3(q.x, q.y, -0.95));
  float cp = cos(uPitch), sp = sin(uPitch), cy = cos(uYaw), sy = sin(uYaw);
  rd = vec3(rd.x, rd.y * cp - rd.z * sp, rd.y * sp + rd.z * cp); rd = vec3(rd.x * cy + rd.z * sy, rd.y, -rd.x * sy + rd.z * cy);
  vec3 col; float up = rd.y;
  vec3 sky = mix(uSkyH, uSkyT, smoothstep(0.0, 0.7, up));
  // mặt trời mờ trong khí quyển dày
  float sun = pow(max(0.0, dot(rd, normalize(vec3(0.5, 0.22, -0.8)))), 60.0); sky += uBright * sun * 0.7;
  if (up < -0.004) { // tầng mây dưới chân
    vec2 uv = rd.xz / -rd.y; uv.x *= uBand; vec2 w = uv * 0.35 + vec2(uT * 0.012, 0.0);
    float f = fbm(w + fbm(w * 1.7 + uT * 0.01) * 0.9); float bands = 0.5 + 0.5 * sin(uv.y * 2.4 + f * 3.0);
    vec3 c = mix(uDeep, uMid, smoothstep(0.3, 0.62, f)); c = mix(c, uBright, smoothstep(0.5, 0.82, f * 0.8 + bands * 0.4));
    float fog = smoothstep(0.0, 0.1, -up); col = mix(mix(uSkyH, uMid, 0.55), c, fog); col *= 0.6 + 0.6 * f;
  } else { // trời + sợi mây cao
    col = sky; vec2 uv = rd.xz / (rd.y + 0.35); float f = fbm(uv * 0.5 + vec2(uT * 0.008, 3.0)); col = mix(col, uBright, smoothstep(0.52, 0.85, f) * 0.35 * smoothstep(0.0, 0.2, up));
  }
  gl_FragColor = vec4(col, 1.0);
}`;
const hex = (c) => new THREE.Color(c);
const PAL = {
  'sao-moc': { deep: '#6f4328', mid: '#c4905e', bright: '#f3dfc2', skyT: '#2a1f18', skyH: '#a98a68', band: 2.4 },
  'sao-tho': { deep: '#80622f', mid: '#d6bb7e', bright: '#f7ebc6', skyT: '#34291a', skyH: '#c4a870', band: 2.0 },
  'sao-thien-vuong': { deep: '#2f7f8c', mid: '#74cbd3', bright: '#d8f7f5', skyT: '#0a2a38', skyH: '#62b8c4', band: 1.2 },
  'sao-hai-vuong': { deep: '#12308c', mid: '#2e60d6', bright: '#94b8ff', skyT: '#030a28', skyH: '#3763c4', band: 1.6 },
};
export const hasCloud = (id) => !!PAL[id];

export function registerCloud(scenes, post, canvas) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), U = { uT: { value: 0 }, uYaw: { value: 0 }, uPitch: { value: 0.1 }, uAsp: { value: 1 }, uBand: { value: 2 }, uOct: { value: 4 },
    uDeep: { value: hex('#000') }, uMid: { value: hex('#000') }, uBright: { value: hex('#fff') }, uSkyT: { value: hex('#000') }, uSkyH: { value: hex('#000') } };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, depthTest: false, depthWrite: false }));
  quad.frustumCulled = false; scene.add(quad); let vy = 0, drag = null, active = false; const S = { yaw: 0, pitch: 0.12 };
  const down = (e) => { drag = { x: e.clientX, y: e.clientY }; };
  const move = (e) => { if (!drag || !active) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY }; S.yaw -= dx * 0.004; vy = -dx * 0.004; S.pitch = Math.max(-0.6, Math.min(1.1, S.pitch + dy * 0.004)); };
  const up = () => { drag = null; };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  let t = 0, ld = 0.016;
  scenes.register('cloud', {
    enter(ctx, d) { const p = PAL[d.id] || PAL['sao-moc']; ['deep', 'mid', 'bright', 'skyT', 'skyH'].forEach((k) => U['u' + k[0].toUpperCase() + k.slice(1)].value.copy(hex(p[k]))); U.uBand.value = p.band; U.uOct.value = [3, 4, 5, 6][getLevel()]; S.yaw = 0; S.pitch = 0.12; active = true; },
    exit() { active = false; },
    update(dt) { t += dt; ld = dt; U.uT.value = t; if (!drag) { S.yaw += vy + dt * 0.012; vy *= 0.94; } U.uYaw.value = S.yaw; U.uPitch.value = S.pitch; },
    render(ctx) { U.uAsp.value = ctx.R.size.w / ctx.R.size.h; post.render(scene, cam, null, t, ld); },
  });
}
