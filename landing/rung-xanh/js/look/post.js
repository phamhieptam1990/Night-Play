// Hậu kỳ: cảnh HDR (half float, MSAA) -> tia nắng (nhỏ) -> bloom 2 tầng -> ghép. Thiếu hỗ trợ / q=low thì không tạo, vẽ thẳng.
import { QUAD_VS, RAYS_FS, DOWN_FS, COMP_FS } from './post-glsl.js';

export function createPost({ THREE, R, quality, U }) {
  const gl = R.renderer, ext = gl.extensions, mob = quality.mobile;
  if (quality.tier === 'low' || !gl.capabilities.isWebGL2 || !(ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'))) return null;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(tri), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
  const mat = (fs, uniforms, defines) => new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: fs, uniforms, ...(defines && { defines }), depthTest: false, depthWrite: false });
  const t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
  const rays = mat(RAYS_FS, { ...U, tDepth: t(), uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() } },
    { STEPS: mob ? 10 : 14 });
  const down = mat(DOWN_FS, { tSrc: t(), uTexel: v2(), uKnee: { value: 0 } });
  const comp = mat(COMP_FS, { tScene: t(), tRays: t(), tB0: t(), tB1: t(), uRayTexel: v2(), uBloomTexel: v2(), uBloom: { value: 0.6 }, uExpo: { value: 1 }, uRaysOn: { value: 1 },
    uRxTime: U.uRxTime });
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const size = new THREE.Vector2();
  let main = null, ray = null, b0 = null, b1 = null, key = '';
  function free() { main?.depthTexture.dispose(); [main, ray, b0, b1].forEach((x) => x?.dispose()); main = ray = b0 = b1 = null; key = ''; }
  function fit() {
    gl.getDrawingBufferSize(size);
    const w = Math.max(2, size.x), h = Math.max(2, size.y), samples = quality.degrade >= 2 ? 0 : 2, k = `${w}x${h}x${samples}`;
    if (k === key) return;
    free(); key = k;
    main = rt(w, h, { depthBuffer: true, samples, depthTexture: new THREE.DepthTexture(w, h) });
    const rk = mob ? 4 : 3; ray = rt(w / rk, h / rk); b0 = rt(w / 4, h / 4); b1 = rt(w / 8, h / 8);
  }
  const pass = (m, target) => { quad.material = m; gl.setRenderTarget(target); gl.render(qs, cam); };
  return {
    render(scene, camera, p) {
      fit();
      gl.setRenderTarget(main); gl.render(scene, camera);
      const raysOn = quality.degrade < 1 && p.rays > 0.02, bloomOn = quality.degrade < 2;
      if (raysOn) {
        const u = rays.uniforms; u.tDepth.value = main.depthTexture; u.uInvProj.value.copy(camera.projectionMatrixInverse); u.uCamWorld.value.copy(camera.matrixWorld);
        u.uEye.value.copy(camera.position); pass(rays, ray);
      }
      if (bloomOn) {
        const u = down.uniforms;
        u.tSrc.value = main.texture; u.uTexel.value.set(1.4 / main.width, 1.4 / main.height); u.uKnee.value = 0.8; pass(down, b0);
        u.tSrc.value = b0.texture; u.uTexel.value.set(1 / b0.width, 1 / b0.height); u.uKnee.value = 0; pass(down, b1);
      }
      const u = comp.uniforms;
      u.tScene.value = main.texture; u.tRays.value = ray.texture; u.uRaysOn.value = raysOn ? 1 : 0; u.uRayTexel.value.set(1 / ray.width, 1 / ray.height);
      u.tB0.value = b0.texture; u.tB1.value = b1.texture; u.uBloomTexel.value.set(1 / b0.width, 1 / b0.height); u.uBloom.value = bloomOn ? p.bloom * 0.5 : 0; u.uExpo.value = p.expo;
      pass(comp, null);
    },
    dispose: free
  };
}
