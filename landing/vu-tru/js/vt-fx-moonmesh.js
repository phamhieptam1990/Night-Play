// Mặt Trăng thật cho cảnh hiện tượng: Mặt Trời chiếu theo vị trí thật (pha đúng), bóng Trái Đất tính hình học từng điểm ảnh (nửa tối, bóng tối đỏ đồng khi nguyệt thực).
// Dùng chung cho Nguyệt thực và Tuần trăng. Toạ độ cảnh địa tâm (đơn vị bán kính Trái Đất); Mặt Trăng ở vị trí thật, mặt gần hướng về Trái Đất.
import { THREE, loadTex, MOON_R, SUN_R } from './vt-fx-view.js';
import { OVL_GLSL } from './vt-fx-shaders.js';

const VS = `varying vec2 vUv; varying vec3 vN, vP; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = `uniform sampler2D uTex; uniform vec3 uSunPos; uniform float uShadow; varying vec2 vUv; varying vec3 vN, vP;
${OVL_GLSL}
void main(){
  vec3 N = normalize(vN), L = normalize(uSunPos - vP); float ndl = max(dot(N, L), 0.0); vec3 tex = texture2D(uTex, vUv).rgb;
  float lit = pow(ndl, 0.45); float ecl = 0.0, red = 0.0;
  if (uShadow > 0.5) { vec3 vs = uSunPos - vP, ve = -vP; vec3 a = normalize(vs), b = normalize(ve); float sep = atan(length(cross(a, b)), dot(a, b));
    float rs = asin(${SUN_R.toFixed(4)} / length(vs)), re = asin(1.0 / length(ve)) * 1.012; ecl = ovl(rs, re, sep);
    float inner = clamp((re - rs - sep) / max(re - rs, 1e-5), -1.0, 1.0); // >0 trong bóng tối, càng sâu càng tối đỏ
    red = smoothstep(0.0, 1.0, ecl) * (0.55 - 0.2 * smoothstep(0.0, 1.0, inner)) * (0.5 + 0.5 * smoothstep(-0.2, 0.5, inner)); }
  vec3 col = tex * (lit * (1.0 - ecl) * 1.45 + vec3(0.9, 0.28, 0.1) * red * ndl) + tex * 0.012 * vec3(0.6, 0.7, 1.0);
  gl_FragColor = vec4(col, 1.0); }`;

export async function createMoonMesh({ shadow = true } = {}) {
  const tex = await loadTex('img/moon.webp'),
    U = { uTex: { value: tex }, uSunPos: { value: new THREE.Vector3(1e4, 0, 0) }, uShadow: { value: shadow ? 1 : 0 } };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(MOON_R, 96, 64),
    new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U })
  );
  const x = new THREE.Vector3(),
    y = new THREE.Vector3(),
    z = new THREE.Vector3(),
    up = new THREE.Vector3(0, 1, 0);
  return {
    mesh,
    U,
    set(moonV, sunV) {
      mesh.position.copy(moonV);
      U.uSunPos.value.copy(sunV);
      x.copy(moonV).negate().normalize();
      y.copy(up).addScaledVector(x, -up.dot(x)).normalize();
      z.crossVectors(x, y);
      mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    },
    dispose() {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  };
}
