// Hậu kỳ: cảnh HDR (half float, MSAA) → bloom 2 tầng phân giải thấp → ghép. Thiếu hỗ trợ / q=low thì không tạo, vẽ thẳng.
import { QUAD_VS, DOWN_FS, COMP_FS } from './post-glsl.js';

export function createPost({ THREE, R, quality, U }) {
  const gl = R.renderer, ext = gl.extensions;
  if (quality.tier === 'low' || !gl.capabilities.isWebGL2 || !(ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'))) return null;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(tri), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
  const mat = (fs, uniforms) => new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
  const t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
  const down = mat(DOWN_FS, { tSrc: t(), uTexel: v2(), uKnee: { value: 0 } });
  const comp = mat(COMP_FS, { tScene: t(), tB0: t(), tB1: t(), uBloomTexel: v2(), uSunUv: v2(), uBloom: { value: 0.5 }, uExpo: { value: 1 }, uFlare: { value: 0 }, uFxaa: v2(), uBtTime: U.uBtTime });
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const size = new THREE.Vector2(), sun = new THREE.Vector3();
  let main = null, b0 = null, b1 = null, key = '';
  function free() { [main, b0, b1].forEach((x) => x?.dispose()); main = b0 = b1 = null; key = ''; }
  function fit() {
    gl.getDrawingBufferSize(size);
    const w = Math.max(2, size.x), h = Math.max(2, size.y);
    // màn nét (retina): MSAA trên bộ đệm HDR tốn khoảng 1/3 khung hình → khử răng cưa bằng shader lúc ghép ảnh (rẻ hơn nhiều)
    const samples = quality.degrade >= 2 || gl.getPixelRatio() >= 1.4 ? 0 : 2, k = `${w}x${h}x${samples}`;
    if (k === key) return;
    free(); key = k;
    main = rt(w, h, { depthBuffer: true, samples });
    comp.uniforms.uFxaa.value.set(samples ? 0 : 1 / w, samples ? 0 : 1 / h); b0 = rt(w / 4, h / 4); b1 = rt(w / 8, h / 8);
  }
  const pass = (m, target) => { quad.material = m; gl.setRenderTarget(target); gl.render(qs, cam); };
  return {
    render(scene, camera, p) {
      fit();
      gl.setRenderTarget(main); gl.render(scene, camera);
      const bloomOn = quality.degrade < 2;
      if (bloomOn) {
        const u = down.uniforms;
        u.tSrc.value = main.texture; u.uTexel.value.set(1.4 / main.width, 1.4 / main.height); u.uKnee.value = 1.1; pass(down, b0);
        u.tSrc.value = b0.texture; u.uTexel.value.set(1 / b0.width, 1 / b0.height); u.uKnee.value = 0; pass(down, b1);
      }
      const u = comp.uniforms;
      sun.copy(U.uBtSunDir.value).multiplyScalar(500).add(camera.position).project(camera);
      u.uSunUv.value.set(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5); u.uFlare.value = sun.z < 1 && !U.uBtNight.value ? Math.max(0, 1 - Math.hypot(sun.x, sun.y) * 0.5) : 0;
      u.tScene.value = main.texture; u.tB0.value = b0.texture; u.tB1.value = b1.texture; u.uBloomTexel.value.set(1 / b0.width, 1 / b0.height);
      u.uBloom.value = bloomOn ? p.bloom * 0.5 : 0; u.uExpo.value = p.expo;
      pass(comp, null);
    },
    dispose: free
  };
}
