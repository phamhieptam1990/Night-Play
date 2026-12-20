// Bầu trời nhìn từ mặt đất cho hiện tượng: vòm trời (ngày/đêm/hoàng hôn, đồi, mặt nước phản chiếu, cực quang tuỳ chọn) + sao thật + hành tinh.
// Dùng cho nhật thực mặt đất, mưa sao băng, cực quang đứng ở Iceland/Na Uy. Hệ cảnh: x = đông, y = thiên đỉnh, -z = bắc.
import { THREE, createView, D2R, hudOffset } from './vt-fx-view.js';
import { createStars, groundMatrix } from './vt-fx-stars.js';
import { horiz, dirAzAlt } from './vt-fx-astro.js';
import { NOISE_GLSL } from './vt-fx-shaders.js';
import { AURORA_GLSL } from './vt-fx-aurora-gl.js';

const VS = `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`;
const FS = (aur) => `uniform vec3 uSun, uGlowCol; uniform float uDay, uGlow, uSunVis, uTime, uKp; varying vec3 vD;
${NOISE_GLSL}
${aur ? AURORA_GLSL : ''}
vec3 sky(vec3 d){
  float alt = max(d.y, 0.0); vec3 zen = mix(vec3(0.006, 0.01, 0.03), vec3(0.09, 0.28, 0.62), uDay), hor = mix(vec3(0.012, 0.018, 0.04), vec3(0.58, 0.76, 0.95), uDay);
  vec3 c = mix(hor, zen, pow(alt, 0.55));
  float s = max(dot(d, uSun), 0.0); c += vec3(1.0, 0.9, 0.7) * (pow(s, 24.0) * 0.55 + pow(s, 300.0) * 1.2) * uSunVis * (0.2 + 0.8 * uDay);
  c += uGlowCol * uGlow * exp(-alt * 5.5) * 0.8;
  ${aur ? 'c += aurora(d, uTime, uKp) * (1.0 - uDay);' : ''}
  return c; }
void main(){
  vec3 d = normalize(vD); float az = atan(d.x, -d.z);
  float hill = 0.018 + 0.05 * fbm(vec2(az * 2.2 + 3.0, 1.0)) + 0.022 * fbm(vec2(az * 9.0, 4.0));
  vec3 c;
  if (d.y < hill) { ${
    aur
      ? `float w = step(d.y, 0.0); vec3 r = sky(vec3(d.x + 0.012 * sin(d.y * 220.0 + uTime), -d.y + 0.02, d.z)) * 0.55;
    vec3 g = mix(vec3(0.004, 0.006, 0.01), vec3(0.05, 0.065, 0.05), uDay) + uGlowCol * uGlow * 0.18 * exp(-(hill - d.y) * 18.0); c = mix(g, r + g * 0.3, w * 0.9);`
      : `c = mix(vec3(0.004, 0.006, 0.01), vec3(0.05, 0.065, 0.05), uDay) + uGlowCol * uGlow * 0.16 * exp(-(hill - d.y) * 14.0);`
  } }
  else c = sky(d);
  gl_FragColor = vec4(c, 1.0); }`;
const PVS = `attribute float aS; attribute vec3 aC; uniform float uPx, uBright; varying vec3 vC; void main(){ vC = aC * uBright; gl_PointSize = aS * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const PFS = `varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-r * r * 5.0); if (k < 0.02) discard; gl_FragColor = vec4(vC * k, k); }`;
const PLANETS = [
  ['Venus', [1, 0.97, 0.85], 9],
  ['Jupiter', [1, 0.93, 0.8], 8],
  ['Mars', [1, 0.55, 0.4], 6],
  ['Saturn', [1, 0.9, 0.65], 6],
  ['Mercury', [0.85, 0.85, 0.85], 5]
];

export function createGround(ctx, { lat, lon, aurora = false, fov = 60 }) {
  const view = createView(ctx, fov, 0.05, 2000),
    U = {
      uSun: { value: new THREE.Vector3(0, 1, 0) },
      uGlowCol: { value: new THREE.Color(1, 0.5, 0.2) },
      uDay: { value: 1 },
      uGlow: { value: 0 },
      uSunVis: { value: 1 },
      uTime: { value: 0 },
      uKp: { value: 3 }
    };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(100, 32, 20),
    new THREE.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: FS(aurora),
      uniforms: U,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false
    })
  );
  dome.frustumCulled = false;
  dome.renderOrder = -200;
  view.scene.add(dome);
  const stars = createStars({ milky: true });
  view.scene.add(stars.group);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PLANETS.length * 3), 3));
  pg.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(PLANETS.map((p) => p[2] * 1.6)), 1));
  pg.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(PLANETS.flatMap((p) => p[1])), 3));
  const PU = { uPx: { value: Math.min(devicePixelRatio || 1, 2) }, uBright: { value: 1 } };
  const planets = new THREE.Points(
    pg,
    new THREE.ShaderMaterial({
      vertexShader: PVS,
      fragmentShader: PFS,
      uniforms: PU,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false
    })
  );
  planets.frustumCulled = false;
  planets.renderOrder = -80;
  view.scene.add(planets);
  const look = { az: 0, alt: 20, fov, user: false },
    obs = { lat, lon },
    v = new THREE.Vector3(),
    mat = new THREE.Matrix4();
  const lst = (date) => window.Astronomy.SiderealTime(date) * 15 * D2R + lon * D2R;
  let off = null;
  return {
    view,
    look,
    U,
    stars,
    dome,
    // sao thật + hành tinh theo giờ; dark = 0..1 độ tối bầu trời (hiện sao khi tối)
    setSky(date, dark) {
      mat.copy(groundMatrix(lat, lst(date)));
      stars.group.matrixAutoUpdate = false;
      stars.group.matrix.copy(mat);
      stars.group.matrixWorldNeedsUpdate = true;
      stars.setBright(Math.max(0, Math.min(1, dark)));
      PU.uBright.value = Math.max(0, Math.min(1, dark * 1.4));
      const pos = pg.attributes.position;
      PLANETS.forEach((p, i) => {
        const h = horiz(p[0], date, obs);
        dirAzAlt(h.az, h.alt, v).multiplyScalar(90);
        pos.setXYZ(i, v.x, v.y, v.z);
      });
      pos.needsUpdate = true;
    },
    pointCamera() {
      const c = view.camera;
      c.fov = look.fov;
      c.up.set(0, 1, 0);
      c.position.set(0, 0, 0);
      dirAzAlt(look.az, look.alt, v);
      c.lookAt(v);
      c.updateProjectionMatrix();
    },
    bindLook(canvas) {
      let p = null;
      const down = (e) => {
          p = [e.clientX, e.clientY];
        },
        up = () => {
          p = null;
        };
      const move = (e) => {
        if (!p) return;
        const k = look.fov / (ctx.R.size.h || 600);
        look.az -= (e.clientX - p[0]) * k;
        look.alt = Math.max(-5, Math.min(88, look.alt + (e.clientY - p[1]) * k));
        p = [e.clientX, e.clientY];
        look.user = true;
      };
      canvas.addEventListener('pointerdown', down);
      canvas.addEventListener('pointermove', move);
      canvas.addEventListener('pointerup', up);
      canvas.addEventListener('pointercancel', up);
      off = () => {
        canvas.removeEventListener('pointerdown', down);
        canvas.removeEventListener('pointermove', move);
        canvas.removeEventListener('pointerup', up);
        canvas.removeEventListener('pointercancel', up);
      };
    },
    render() {
      view.camera.aspect = ctx.R.size.w / ctx.R.size.h;
      this.pointCamera();
      hudOffset(ctx, view.camera);
      ctx.R.renderer.setRenderTarget(null);
      ctx.R.renderer.render(view.scene, view.camera);
      return true;
    },
    dispose() {
      if (off) off();
      view.dispose();
    }
  };
}
