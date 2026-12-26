// Chuỗi hậu kỳ tự viết: cảnh HDR (half float, MSAA) -> tia thể tích (nhỏ) -> bloom (vài tầng) -> ghép. Thiếu hỗ trợ / q=low thì vẽ thẳng.
import { QUAD_VS, RAYS_FS, DOWN_FS, COMP_FS } from './post-glsl.js';
import { fullTriangle } from './backdrop.js';

export function createPost({ THREE, R, quality, U }) {
  const gl = R.renderer, ext = gl.extensions, mob = quality.mobile;
  const supported = quality.tier !== 'low' && (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'));
  if (!supported) return null;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(fullTriangle(THREE)), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
  const mat = (fs, uniforms, defines) => new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: fs, uniforms, ...(defines && { defines }), depthTest: false, depthWrite: false });
  const t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
  const rays = mat(RAYS_FS, { ...U, tDepth: t(), uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() } },
    { STEPS: mob ? 12 : 24 });
  const down = mat(DOWN_FS, { tSrc: t(), uTexel: v2(), uKnee: { value: 0 } });
  const comp = mat(COMP_FS, { tScene: t(), tRays: t(), tB0: t(), tB1: t(), tB2: t(), tB3: t(), uRayTexel: v2(), uBloomTexel: v2(), uTint: { value: new THREE.Color(1, 1, 1) },
    uBloom: { value: 0.6 }, uExpo: { value: 1 }, uTime: { value: 0 }, uRaysOn: { value: 1 } }, mob ? {} : { WIDE: 1 });
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const size = new THREE.Vector2(), levels = mob ? 2 : 4;
  let main = null, ray = null, mips = [], key = '';
  function free() { main?.depthTexture.dispose(); main?.dispose(); ray?.dispose(); mips.forEach((m) => m.dispose()); mips = []; main = ray = null; key = ''; }
  function fit() {
    gl.getDrawingBufferSize(size);
    const w = Math.max(2, size.x), h = Math.max(2, size.y), samples = quality.degrade >= 2 ? 0 : mob ? 2 : 4, k = `${w}x${h}x${samples}`;
    if (k === key) return;
    key = k; free();
    main = rt(w, h, { depthBuffer: true, samples, depthTexture: new THREE.DepthTexture(w, h) });
    const rk = mob ? 4 : 3; ray = rt(Math.max(1, Math.round(w / rk)), Math.max(1, Math.round(h / rk)));
    for (let i = 0, s = mob ? 4 : 2; i < levels; i++, s *= 2) mips.push(rt(Math.max(1, Math.round(w / s)), Math.max(1, Math.round(h / s))));
  }
  const pass = (m, target) => { quad.material = m; gl.setRenderTarget(target); gl.render(qs, cam); };
  return {
    // p: thông số theo độ sâu (params.js)
    render(scene, camera, p, time) {
      fit();
      gl.setRenderTarget(main); gl.render(scene, camera);
      const raysOn = quality.degrade < 1 && (U.uDdRays.value > 0.003 || U.uDdLamp.value > 0.003), bloomOn = quality.degrade < 2;
      if (raysOn) {
        const u = rays.uniforms; u.tDepth.value = main.depthTexture; u.uInvProj.value.copy(camera.projectionMatrixInverse); u.uCamWorld.value.copy(camera.matrixWorld);
        u.uEye.value.copy(camera.position); pass(rays, ray);
      }
      if (bloomOn) {
        let src = main;
        mips.forEach((m, i) => { const u = down.uniforms; u.tSrc.value = src.texture; u.uTexel.value.set(1 / src.width, 1 / src.height); u.uKnee.value = i ? 0 : 0.75;
          if (!i && mob) u.uTexel.value.multiplyScalar(1.5); pass(down, m); src = m; });
      }
      const u = comp.uniforms;
      u.tScene.value = main.texture; u.tRays.value = ray.texture; u.uRaysOn.value = raysOn ? 1 : 0; u.uRayTexel.value.set(1 / ray.width, 1 / ray.height);
      u.tB0.value = mips[0].texture; u.tB1.value = mips[1].texture; u.tB2.value = (mips[2] || mips[1]).texture; u.tB3.value = (mips[3] || mips[1]).texture;
      u.uBloomTexel.value.set(1 / mips[0].width, 1 / mips[0].height); u.uBloom.value = bloomOn ? p.bloom * 0.5 : 0; u.uExpo.value = p.expo; u.uTime.value = time;
      u.uTint.value.setRGB(p.tint[0] / 255, p.tint[1] / 255, p.tint[2] / 255);
      pass(comp, null);
    },
    dispose: free
  };
}
