// "Look" điện ảnh Rừng Xanh: sương sớm, bóng lá lay, tia nắng xuyên tán, phông trời, đèn (nắng/trăng + hắt) và hậu kỳ. Không phụ thuộc giao diện sáng/tối.
// createLook(...) → { patch, setHeight(p), setNight, update(dt, t), render(), uniforms, params, lights }
import { paramsAt } from './params.js';
import { makePatcher } from './patch.js';
import { createSky } from './sky.js';
import { createPost } from './post.js';

export function createLook({ THREE, R, scene, camera, quality }) {
  const col = () => ({ value: new THREE.Color() }), num = (v = 0) => ({ value: v });
  const U = {
    uRxHor: col(), uRxUp: col(), uRxDown: col(), uRxSun: col(), uRxRayDir: { value: new THREE.Vector3(0.3, 0.72, -0.62).normalize() },
    uRxGlow: num(0.5), uRxTime: num(), uRxWind: num(1), uRxDens: num(0.04), uRxMist: num(0.4), uRxDap: num(0.7), uRxRim: num(1), uRxTrans: num(0.5),
    uRxGround: num(0), uRxCut: { value: new THREE.Vector4() }, uRxCutY: num(), uRxRays: num(1), uRxSky: num(0), uRxCamY: num(3), uRxNight: num(0)
  };
  const patch = makePatcher(U), renderer = R.renderer;
  createSky(THREE, scene, U);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x223311, 1.4), key = new THREE.DirectionalLight(0xffffff, 3), fill = new THREE.DirectionalLight(0xffffff, 0.6);
  key.position.set(4, 9, 4.5); fill.position.set(-5, 2, 8); scene.add(hemi, key, fill);
  const post = createPost({ THREE, R, quality, U });
  renderer.info.autoReset = false;
  let pos = 0.1, night = false, p = paramsAt(pos, night), time = 0, still = false;
  const srgb = (c, a) => c.setRGB(a[0] / 255, a[1] / 255, a[2] / 255, THREE.SRGBColorSpace);
  function apply() {
    p = paramsAt(pos, night);
    srgb(U.uRxHor.value, p.hor); srgb(U.uRxUp.value, p.up); srgb(U.uRxDown.value, p.down); srgb(U.uRxSun.value, p.sun);
    U.uRxDens.value = p.dens; U.uRxMist.value = p.mist; U.uRxDap.value = p.dap; U.uRxGlow.value = p.glow; U.uRxRays.value = p.rays;
    U.uRxSky.value = p.sky; U.uRxNight.value = night ? 1 : 0; U.uRxTrans.value = night ? 0.12 : 0.34; U.uRxRim.value = night ? 1.5 : 1.15;
    srgb(hemi.color, p.hemiS); srgb(hemi.groundColor, p.hemiG); hemi.intensity = p.hemi;
    srgb(key.color, p.sun); key.intensity = p.key; srgb(fill.color, p.hemiS); fill.intensity = night ? 0.35 : 0.8;
  }
  const patchAll = (o) => { const m = o.material; if (m) { if (Array.isArray(m)) m.forEach(patch); else patch(m); } };
  const api = {
    patch, uniforms: U, lights: { hemi, key, fill }, get params() { return p; },
    setHeight(position, camY) { U.uRxCamY.value = camY; if (Math.abs(position - pos) > 1e-4) { pos = position; apply(); } },
    setNight(b) { night = !!b; apply(); },
    setStill(b) { still = !!b; U.uRxWind.value = still ? 0.15 : 1; },
    update(dt) { time += Math.min(dt, 0.05) * (still ? 0.15 : 1); U.uRxTime.value = time; },
    render() {
      renderer.info.reset();
      scene.traverse(patchAll);      // vật liệu mới (glb nạp sau) được vá trước khi biên dịch
      if (post && quality.degrade < 3) post.render(scene, camera, p);
      else { post?.dispose(); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = p.expo * 1.15; renderer.setRenderTarget(null); renderer.render(scene, camera); }
    }
  };
  if (!post) renderer.toneMapping = THREE.ACESFilmicToneMapping;
  apply(); R.setRender(api.render);
  return api;
}
