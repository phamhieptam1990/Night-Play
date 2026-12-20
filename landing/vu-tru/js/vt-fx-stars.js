// Sao thật (HYG, stars.json) + Ngân Hà cho cảnh hiện tượng. Toạ độ cục bộ là hệ cảnh thiên cầu (eq2s). groundMatrix() xoay sang chân trời địa phương.
import { THREE, eq2s, loadTex, D2R } from './vt-fx-view.js';
const VS = `attribute float aMag; attribute vec3 aCol; uniform float uPx, uBright, uTime; varying vec3 vC; varying float vA;
void main(){ float br = clamp((6.2 - aMag) / 7.6, 0.0, 1.0); float tw = 1.0 + 0.2 * sin(uTime * 1.7 + position.x * 40.0) * (1.0 - br * 0.5);
  vC = aCol * (0.55 + 3.0 * pow(br, 1.8)) * tw * uBright; vA = (0.4 + 0.6 * br) * uBright; gl_PointSize = (1.4 + 5.0 * pow(br, 1.7)) * uPx;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = `varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; float k = exp(-r * r * 4.5);
  if (k < 0.01) discard; gl_FragColor = vec4(vC * k, k * vA); }`;
const bv2rgb = (bv) => {
  bv = Math.max(-0.4, Math.min(2, bv));
  const t = (4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62))) / 100,
    c = (v) => Math.max(0, Math.min(255, v)) / 255;
  return [
    c(t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332)),
    c(t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * Math.pow(t - 60, -0.0755)),
    c(t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305)
  ];
};
export function createStars({ milky = true } = {}) {
  const group = new THREE.Group(),
    U = { uPx: { value: Math.min(devicePixelRatio || 1, 2) }, uBright: { value: 1 }, uTime: { value: 0 } };
  const pts = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: FS,
      uniforms: U,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false
    })
  );
  pts.frustumCulled = false;
  pts.renderOrder = -90;
  group.add(pts);
  fetch('data/stars.json')
    .then((r) => r.json())
    .then((j) => {
      const n = j.stars.length,
        pos = new Float32Array(n * 3),
        mag = new Float32Array(n),
        col = new Float32Array(n * 3),
        v = new THREE.Vector3();
      j.stars.forEach((s, i) => {
        eq2s(s[0] / 100, s[1] / 100, v).multiplyScalar(480);
        pos.set([v.x, v.y, v.z], i * 3);
        mag[i] = s[2] / 100;
        col.set(bv2rgb(s[3] / 100), i * 3);
      });
      const g = pts.geometry;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
      g.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
    })
    .catch(() => {});
  let mw = null;
  if (milky) {
    const MU = { uMap: { value: null }, uK: { value: 0 } };
    mw = new THREE.Mesh(
      new THREE.SphereGeometry(500, 40, 20).scale(-1, 1, 1),
      new THREE.ShaderMaterial({
        uniforms: MU,
        side: THREE.DoubleSide,
        depthWrite: false,
        depthTest: false,
        transparent: true,
        blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader:
          'uniform sampler2D uMap; uniform float uK; varying vec2 vUv; void main(){ vec3 c = min(texture2D(uMap, vUv, 4.5).rgb, vec3(0.26)); gl_FragColor = vec4(c * uK, 1.0); }'
      })
    );
    mw.userData.U = MU;
    mw.renderOrder = -100;
    mw.frustumCulled = false;
    mw.matrixAutoUpdate = false;
    const gc = eq2s(266.405, -28.936),
      ngp = eq2s(192.859, 27.128),
      ax = gc.clone().negate();
    mw.matrix.makeBasis(ax, ngp, ax.clone().cross(ngp));
    loadTex('img/milkyway.webp')
      .then((t) => {
        MU.uMap.value = t;
      })
      .catch(() => {});
    group.add(mw);
  }
  return {
    group,
    setBright(v) {
      U.uBright.value = v;
      if (mw) {
        mw.userData.U.uK.value = 3.8 * v;
        mw.visible = v > 0.02;
      }
      group.visible = v > 0.01;
    },
    tick(t) {
      U.uTime.value = t;
    }
  };
}
// ma trận hệ cảnh thiên cầu -> hệ chân trời địa phương (x = đông, y = thiên đỉnh, z = -bắc) tại vĩ độ lat, thời gian thiên văn địa phương lstRad
export function groundMatrix(lat, lstRad, out = new THREE.Matrix4()) {
  const sp = Math.sin(lat * D2R),
    cp = Math.cos(lat * D2R),
    st = Math.sin(lstRad),
    ct = Math.cos(lstRad);
  // hàng: đông, thiên đỉnh, -bắc theo (X,Y,Z) xích đạo; hệ cảnh cục bộ (x,y,z) = (X, Z, -Y)
  const E = [-st, ct, 0],
    U = [cp * ct, cp * st, sp],
    N = [sp * ct, sp * st, -cp];
  return out.set(E[0], E[2], -E[1], 0, U[0], U[2], -U[1], 0, N[0], N[2], -N[1], 0, 0, 0, 0, 1);
}
