// Hậu kỳ: cảnh HDR → bloom 2 tầng (độ phân giải thấp) → ghép (cảnh thời đại "Dựng lại" hiện trong quầng sáng quanh hoá thạch, ACES, quầng đèn, tối góc, hạt phim).
import { QUAD_VS, DOWN_FS, COMP_FS } from './glsl.js';

export function createPost({ THREE, R, quality }) {
  const gl = R.renderer, ext = gl.extensions;
  if (!gl.capabilities.isWebGL2 || !(ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'))) return null;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(tri), qs = new THREE.Scene();
  quad.frustumCulled = false;
  qs.add(quad);
  const mat = (fs, uniforms) => new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
  const t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() }), n = (v = 0) => ({ value: v });
  const down = mat(DOWN_FS, { tSrc: t(), uTexel: v2(), uKnee: n() });
  const comp = mat(COMP_FS, {
    tScene: t(), tB0: t(), tB1: t(), tEra: t(), uTexel: v2(), uBloom: n(0.6), uExpo: n(1), uTime: n(), uAspect: n(1),
    uLamp: { value: new THREE.Vector3(0.5, 0.5, 0.2) }, uLampCol: { value: new THREE.Color() }, uEra: { value: new THREE.Vector4(0.5, 0.5, 0, 0) }
  });
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const size = new THREE.Vector2();
  let main = null, era = null, b0 = null, b1 = null, key = '', turn = false, fresh = false;
  function free() {
    [main, era, b0, b1].forEach((x) => x?.dispose());
    main = era = b0 = b1 = null;
    key = '';
  }
  function fit() {
    gl.getDrawingBufferSize(size);
    const w = Math.max(2, size.x), h = Math.max(2, size.y), samples = quality.degrade >= 2 || quality.tier === 'low' ? 0 : 2, k = `${w}x${h}x${samples}`;
    if (k === key) return;
    free();
    key = k;
    main = rt(w, h, { depthBuffer: true, samples });
    b0 = rt(w / 4, h / 4);
    b1 = rt(w / 8, h / 8);
  }
  const pass = (m, target) => {
    quad.material = m;
    gl.setRenderTarget(target);
    gl.render(qs, cam);
  };
  return {
    uniforms: comp.uniforms,
    render(scene, camera, p, world, whole) {
      fit();
      const u = comp.uniforms, bloomOn = quality.tier !== 'low' && quality.degrade < 2;
      // đang mở/đóng quầng: hai cảnh thay nhau vẽ (mỗi khung một cảnh) để không cộng dồn tam giác; tràn màn thì chỉ còn cảnh thời đại
      const half = !!world && !whole;
      if (half) {
        if (!era) {
          era = rt(main.width * 0.8, main.height * 0.8, { depthBuffer: true });
          fresh = false;
        }
        turn = !turn;
        u.tEra.value = era.texture;
      } else if (!world && era) {
        era.dispose();
        era = null;
      }
      if (half && (turn || !fresh)) {
        gl.setRenderTarget(era);
        gl.render(world.scene, world.camera);
        fresh = true;
      } else {
        gl.setRenderTarget(main);
        if (whole) gl.render(world.scene, world.camera);
        else gl.render(scene, camera);
      }
      const eraR = u.uEra.value.z;
      if (whole) u.uEra.value.z = 0;
      if (bloomOn) {
        const d = down.uniforms;
        d.tSrc.value = main.texture;
        d.uTexel.value.set(1.4 / main.width, 1.4 / main.height);
        d.uKnee.value = 0.75;
        pass(down, b0);
        d.tSrc.value = b0.texture;
        d.uTexel.value.set(1 / b0.width, 1 / b0.height);
        d.uKnee.value = 0;
        pass(down, b1);
      }
      u.tScene.value = main.texture;
      u.tB0.value = b0.texture;
      u.tB1.value = b1.texture;
      u.uTexel.value.set(1 / b0.width, 1 / b0.height);
      u.uBloom.value = bloomOn ? p.bloom * 0.45 : 0;
      u.uExpo.value = p.expo;
      u.uAspect.value = main.width / main.height;
      u.uLampCol.value.copy(p.col);
      pass(comp, null);
      u.uEra.value.z = eraR;
    },
    dispose: free
  };
}
