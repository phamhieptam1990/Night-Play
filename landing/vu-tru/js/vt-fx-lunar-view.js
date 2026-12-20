// Nguyệt thực nhìn TỪ MẶT TRĂNG: đứng ở điểm gần Trái Đất nhất, Trái Đất là đĩa đen viền khí quyển đỏ cam che dần Mặt Trời. Góc nhìn thật (rad), shader toàn màn hình.
import { THREE, geoVec, MOON_R, SUN_R, createView } from './vt-fx-view.js';
import { NOISE_GLSL } from './vt-fx-shaders.js';

const VS = `uniform vec2 uHalf; varying vec2 vP; void main(){ vP = position.xy * uHalf; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FS = `uniform vec2 uSun; uniform float uRe, uRs, uPix, uTime; varying vec2 vP;
${NOISE_GLSL}
void main(){
  vec2 p = vP; float r = length(p), aa = uPix * 1.5; vec3 col = vec3(0.0004, 0.0006, 0.0014);
  vec2 cp = p / (uPix * 4.0); vec2 sp = floor(cp); float h = hash21(sp); if (h > 0.996) col += vec3(0.7 + 0.3 * h) * (0.4 + 0.6 * hash21(sp + 3.0)) * smoothstep(0.5, 0.0, length(fract(cp) - 0.5));
  float ds = length(p - uSun); col += vec3(1.0, 0.9, 0.7) * (exp(-ds / (uRs * 3.0)) * 0.6 + exp(-ds / (uRs * 14.0)) * 0.15);
  col = mix(col, vec3(1.0, 0.97, 0.9) * 2.5, smoothstep(uRs + aa, uRs - aa, ds));
  float e = smoothstep(uRe + aa, uRe - aa, r); vec3 earth = vec3(0.006, 0.01, 0.022) + vec3(0.02, 0.03, 0.06) * fbm(p / uRe * 5.0) * 0.5;
  col = mix(col, earth, e);
  float ang = atan(p.y, p.x), sa = atan(uSun.y, uSun.x), k = 0.4 + 0.6 * pow(max(cos(ang - sa), 0.0), 2.0);
  float ring = exp(-max(r - uRe, 0.0) / (uRe * 0.035)) * (1.0 - e * 0.0) * smoothstep(uRe * 0.96, uRe * 1.003, r);
  col += mix(vec3(1.0, 0.18, 0.04), vec3(1.0, 0.62, 0.25), exp(-max(r - uRe, 0.0) / (uRe * 0.012))) * ring * (0.35 + 1.3 * k) * 0.9;
  gl_FragColor = vec4(col, 1.0); }`;

export function createMoonEye(ctx) {
  const U = {
    uSun: { value: new THREE.Vector2() },
    uRe: { value: 0.0169 },
    uRs: { value: 0.0047 },
    uPix: { value: 0.0001 },
    uTime: { value: 0 },
    uHalf: { value: new THREE.Vector2(0.05, 0.05) }
  };
  const scene = new THREE.Scene(),
    cam = new THREE.Camera(),
    fov = 0.115,
    ex = new THREE.Vector3(),
    r = new THREE.Vector3(),
    u = new THREE.Vector3(),
    s = new THREE.Vector3();
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, depthTest: false, depthWrite: false })
  );
  quad.frustumCulled = false;
  scene.add(quad);
  return {
    update(date) {
      const A = window.Astronomy,
        M = geoVec(A.Body.Moon, date),
        S = geoVec(A.Body.Sun, date),
        po = M.clone().addScaledVector(M.clone().normalize(), -MOON_R);
      ex.copy(po).negate().normalize();
      r.crossVectors(ex, new THREE.Vector3(0, 1, 0)).normalize();
      u.crossVectors(r, ex);
      s.copy(S).sub(po).normalize();
      const sf = s.dot(ex);
      U.uSun.value.set(Math.atan2(s.dot(r), sf), Math.atan2(s.dot(u), sf));
      U.uRe.value = Math.asin(1 / po.length());
      U.uRs.value = Math.asin(SUN_R / S.distanceTo(po));
      const asp = ctx.R.size.w / ctx.R.size.h,
        th = Math.tan(fov / 2);
      U.uHalf.value.set(th * asp, th);
      U.uPix.value = fov / Math.max(1, ctx.R.size.h * (window.__vtDpr || 1));
      return { sep: U.uSun.value.length(), re: U.uRe.value, rs: U.uRs.value };
    },
    render() {
      ctx.R.renderer.setRenderTarget(null);
      ctx.R.renderer.render(scene, cam);
      return true;
    },
    dispose() {
      quad.geometry.dispose();
      quad.material.dispose();
    }
  };
}
