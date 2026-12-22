// Hậu kỳ điện ảnh: cảnh vẽ vào HalfFloat RT, bloom (mờ tách trục ở 1/4 và 1/8 độ phân giải), rồi 1 pass hợp thành (ACES, tia nắng, chấm màu, vignette, hạt phim).
// Bậc: off (vẽ thẳng) | low (chỉ hợp thành) | med (bloom 1/4) | high (bloom 2 tầng + quang sai + lóa nắng). Điện thoại: tối đa 3 pass.
import * as THREE from 'three';
import { VERT, BLUR, COMP } from './tt-post-glsl.js';

const V3 = () => ({ value: new THREE.Color() });
export function createPost(renderer, q) {
  const gl2 = renderer.capabilities.isWebGL2; let tier = gl2 ? q.tier : 'off';
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const quad = new THREE.Mesh(tri, null); quad.frustumCulled = false; const ps = new THREE.Scene(), pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); ps.add(quad);
  const blurMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: BLUR, depthTest: false, depthWrite: false, uniforms: {
    tIn: { value: null }, uDir: { value: new THREE.Vector2() }, uThr: { value: 1 }, uKnee: { value: 0.6 }, uBright: { value: 1 }, uSrc: { value: new THREE.Vector2() } } });
  const u = { tS: { value: null }, tB1: { value: null }, tB2: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uSun: { value: new THREE.Vector2(-9, -9) }, uExp: { value: 1 },
    uPre: { value: 1 }, uSat: { value: 1 }, uCon: { value: 1 },
    uVig: { value: 0.3 }, uGrain: { value: 0.03 }, uBloom: { value: 0.3 }, uCA: { value: 0 }, uFlare: { value: 0 }, uTime: { value: 0 }, uMode: { value: 0 }, uAspect: { value: 1 },
      uSh: V3(), uHi: V3() };
  const comp = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMP, uniforms: u, depthTest: false, depthWrite: false });
  const T = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
  let rs, a1, b1, a2, b2, W = 1, H = 1, sun = new THREE.Vector3(), tmp = new THREE.Vector3();
  const dispose = () => [rs, a1, b1, a2, b2].forEach((r) => r && r.dispose());
  const alloc = () => {
    dispose(); const mob = q.mobile; rs = T(W, H, { depthBuffer: true, samples: tier === 'high' ? 4 : mob ? 2 : 4 });
    if (tier === 'med' || tier === 'high') { const d = mob ? 6 : 4; a1 = T(Math.ceil(W / d), Math.ceil(H / d)); b1 = T(a1.width, a1.height); }
    if (tier === 'high') { a2 = T(Math.ceil(W / 8), Math.ceil(H / 8)); b2 = T(a2.width, a2.height); }
  };
  const pass = (mat, src, dst) => { quad.material = mat; blurMat.uniforms.tIn.value = src; renderer.setRenderTarget(dst); renderer.render(ps, pc); };
  const blur = (a, b) => {                                                         // ngưỡng + mờ ngang (nguồn → a), mờ dọc (a → b)
    const bu = blurMat.uniforms; bu.uBright.value = 1; bu.uThr.value = 1.5; bu.uKnee.value = 0.5;
      bu.uSrc.value.set(1 / rs.width, 1 / rs.height).multiplyScalar(a.width < rs.width / 6 ? 2 : 1.2); bu.uDir.value.set(1 / a.width, 0); pass(blurMat, rs.texture, a);
    bu.uBright.value = 0; bu.uDir.value.set(0, 1 / a.height); pass(blurMat, a.texture, b);
  };
  const api = {
    get tier() { return tier; }, u, get active() { return tier !== 'off'; },
    setTier(t) { if (!gl2) t = 'off'; if (t === tier && rs) return; tier = t; if (tier === 'off') { dispose(); rs = null; } else if (W > 1) alloc(); },
    resize(w, h) { W = Math.max(2, w); H = Math.max(2, h); u.uRes.value.set(W, H); u.uAspect.value = W / H; if (tier !== 'off') alloc(); },
    setGrade(c, reduce, mode) {                                                    // c = trạng thái TOD hiện tại (tt-tod.js)
      const m = mode === 'int'; u.uMode.value = m ? 1 : 0; u.uExp.value = m ? 1 : c.gExp; u.uPre.value = c.gPre; u.uSat.value = c.gSat; u.uCon.value = c.gCon; u.uSh.value.copy(c.gSh);
        u.uHi.value.copy(c.gHi);
      u.uVig.value = c.gVig * (m ? 0.8 : 1); u.uGrain.value = c.gGrain * (reduce ? 0.7 : 1); u.uBloom.value = c.gBloom * (m ? 0.5 : 1) * (tier === 'low' ? 0 : 1);
      u.uCA.value = tier === 'high' && !m ? 0.005 : 0; u.uFlare.value = tier === 'high' && !m ? c.gFlare * c.sunVis : 0;
    },
    render(scene, cam, time, sunDir) {
      if (tier === 'off' || !rs) { renderer.setRenderTarget(null); renderer.render(scene, cam); return; }
      u.uTime.value = time; renderer.setRenderTarget(rs); renderer.render(scene, cam);
      if (tier === 'med' || tier === 'high') {
        blur(a1, b1); u.tB1.value = b1.texture; if (tier === 'high') { blur(a2, b2); u.tB2.value = b2.texture; } else u.tB2.value = b1.texture;
      } else { u.tB1.value = u.tB2.value = rs.texture; }
      if (sunDir && u.uFlare.value > 0) {
        tmp.copy(cam.position).addScaledVector(sunDir, 1000).project(cam); const f = tmp.z < 1 ? 1 : 0; sun.copy(tmp);
        u.uSun.value.set(f ? sun.x * 0.5 + 0.5 : -9, f ? sun.y * 0.5 + 0.5 : -9);
      } else u.uSun.value.set(-9, -9);
      u.tS.value = rs.texture; quad.material = comp; renderer.setRenderTarget(null); renderer.render(ps, pc);
    },
    dispose
  };
  return api;
}
