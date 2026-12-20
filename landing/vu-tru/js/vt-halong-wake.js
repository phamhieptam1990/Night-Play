// Vệt sóng thuyền người chơi: hai nhánh chữ V (sóng mũi + sóng đuôi) + bọt trắng ở giữa, mờ dần theo khoảng cách, mạnh yếu theo tốc độ. Một mặt phẳng nhỏ nằm sát mặt nước.
import * as THREE from 'three';

const VS = 'varying vec2 vP; void main(){ vP = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * w; }';
const FS = `uniform float uT, uSp, uClip; varying vec2 vP;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float arm(float ax, float d, float w){ return 1.0 - smoothstep(w * 0.5, w, abs(ax - d * 0.36)); }
void main(){
  if (uClip > 0.5) discard;
  float zs = vP.y - 5.5, zb = vP.y + 5.5, ax = abs(vP.x), t = uT;
  float n = vn(vec2(vP.x * 1.3, vP.y * 0.5 - t * 2.2)) * 0.6 + vn(vec2(vP.x * 3.7, vP.y * 1.6 - t * 3.0)) * 0.4;
  float a = 0.0;
  if (zs > 0.0) { float fade = 1.0 - smoothstep(4.0, 70.0, zs);
    a += arm(ax, zs, 0.45 + zs * 0.045) * fade * smoothstep(0.25, 0.75, n + 0.2) * 0.8;                       // nhánh sóng đuôi (Kelvin ~ 20 độ)
    float core = (1.0 - smoothstep(0.3 + zs * 0.015, 1.4 + zs * 0.05, ax)) * (1.0 - smoothstep(2.0, 55.0, zs)); a += core * smoothstep(0.45, 0.8, n + 0.05) * 0.7; }
  if (zb > 0.0) { float fb = 1.0 - smoothstep(2.0, 38.0, zb); a += arm(ax, zb, 0.4 + zb * 0.04) * fb * smoothstep(0.25, 0.75, n + 0.15) * 0.7 * smoothstep(0.0, 1.5, zb); }
  a *= uSp; if (a < 0.01) discard;
  gl_FragColor = vec4(mix(vec3(0.62, 0.86, 0.84), vec3(0.97, 1.0, 1.0), n), clamp(a * 0.5, 0.0, 0.65));
}`;
export function createWake(uClip) {
  const geo = new THREE.PlaneGeometry(90, 150).rotateX(-Math.PI / 2).translate(0, 0, 55), u = { uT: { value: 0 }, uSp: { value: 0 }, uClip };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: u, transparent: true, depthWrite: false }));
  mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.position.y = 0.07;
  return { mesh, update(s, t) { u.uT.value = t; u.uSp.value = Math.min(1, Math.max(0, (Math.hypot(s.vx, s.vz) - 0.4) / 3)); mesh.position.set(s.x, 0.07, s.z); mesh.rotation.y = s.hdg; mesh.visible = u.uSp.value > 0.01; },
    dispose() { geo.dispose(); mesh.material.dispose(); } };
}
