// Đĩa Mặt Trời + đĩa Mặt Trăng ở toạ độ góc thật (rad): mép Mặt Trăng gồ ghề -> chuỗi hạt Baily, nhẫn kim cương, nhật hoa (chỉ khi che hết),
// vành lửa (hình khuyên), quầng chói. Quad hướng vào người xem, vẽ premultiplied alpha trên vòm trời.
import { THREE } from './vt-fx-view.js';
import { NOISE_GLSL } from './vt-fx-shaders.js';

const VS = `uniform float uHW; varying vec2 vP; void main(){ vP = position.xy * uHW; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = `uniform vec2 uMoon; uniform float uRs, uRm, uPix, uVis, uDark, uExp, uTime, uTotal, uFilter; varying vec2 vP;
${NOISE_GLSL}
void main(){
  vec2 p = vP; float r = length(p), aa = uPix * 1.4; float rr = r / uRs;
  vec2 q = p - uMoon; float rq = length(q), th = atan(q.y, q.x);
  vec2 ap = vec2(cos(th), sin(th)); float bump = (fbm(ap * 4.0 + 1.7) - 0.5) * 0.02 + (vnoise(ap * 20.0 + 5.0) - 0.5) * 0.008; // mép núi/hố mặt trăng (phóng đại để thấy hạt)
  float moonR = uRm * (1.0 + bump); float moonIn = smoothstep(moonR + aa, moonR - aa, rq);
  float sunD = smoothstep(uRs + aa, uRs - aa, r); float mu = sqrt(max(1.0 - rr * rr, 0.0)); float ld = 1.0 - 0.62 * (1.0 - mu);
  vec3 col = mix(vec3(1.0, 0.96, 0.86) * 2.6, vec3(1.0, 0.7, 0.32) * 1.5, uFilter) * ld * sunD * (1.0 - moonIn);
  vec2 gc = uVis < 0.9 ? -normalize(uMoon + 1e-9) * uRs * mix(0.0, 0.96, smoothstep(0.1, 0.9, 1.0 - uVis)) : vec2(0.0); float gd = length(p - gc);
  float halo = mix(1.0, 0.08, uFilter) * pow(uVis, 0.55) * (exp(-gd / (uRs * 1.3)) * 0.55 + exp(-gd / (uRs * 5.0)) * 0.22);
  col += vec3(1.0, 0.93, 0.8) * halo;
  float dia = smoothstep(0.045, 0.0, uVis) * smoothstep(0.0, 0.0006, uVis); // nhẫn kim cương: vài giây trước/sau che hết
  float spike = exp(-abs(p.y - gc.y) / (uRs * 0.05)) * exp(-abs(p.x - gc.x) / (uRs * 1.6)) + exp(-abs(p.x - gc.x) / (uRs * 0.05)) * exp(-abs(p.y - gc.y) / (uRs * 1.6));
  col += vec3(1.0, 0.97, 0.9) * dia * (spike * 1.6 + exp(-gd / (uRs * 0.35)) * 2.0);
  float cs = uTotal * smoothstep(0.02, 0.0, uVis);
  if (rr > 1.0 && cs > 0.0) { float st = fbm(ap * 2.4 + vec2(rr * 0.5, 1.0)), rays = 0.4 + 1.1 * pow(vnoise(ap * 4.5 + vec2(2.0 + rr * 0.15, 0.0)), 2.2);
    float eq = 1.0 + 0.7 * cos(2.0 * (th + 0.35)); float cor = (0.9 * exp(-(rr - 1.0) * 2.1) + 0.45 * exp(-(rr - 1.0) * 0.7) * st) * rays * (0.65 + 0.35 * eq);
    col += mix(vec3(1.0, 0.97, 0.92), vec3(0.62, 0.7, 1.0), smoothstep(1.0, 3.5, rr)) * cor * cs * uExp * (1.0 - moonIn);
    col += vec3(1.0, 0.25, 0.3) * smoothstep(1.035, 1.0, rr) * smoothstep(0.0, 0.01, rr - 1.0) * smoothstep(0.003, 0.0, uVis) * 0.9 * (0.4 + 0.6 * st) * (1.0 - moonIn); }
  float am = max(moonIn * uDark, moonIn * sunD), a = max(am, sunD * (1.0 - moonIn) * uFilter);
  gl_FragColor = vec4(col * (1.0 - am), a); }`;

export function createSunQuad() {
  const U = {
    uMoon: { value: new THREE.Vector2() },
    uRs: { value: 0.0047 },
    uRm: { value: 0.0047 },
    uPix: { value: 0.0001 },
    uVis: { value: 1 },
    uDark: { value: 0 },
    uExp: { value: 1 },
    uFilter: { value: 0 },
    uTime: { value: 0 },
    uTotal: { value: 0 },
    uHW: { value: 0.047 }
  };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: FS,
      uniforms: U,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor
    })
  );
  mesh.renderOrder = 10;
  mesh.frustumCulled = false;
  return { mesh, U };
}
