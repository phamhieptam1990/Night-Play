// "Look" điện ảnh Bầu Trời: khí quyển theo độ cao, mặt trời bình minh ngược sáng / trăng, sao, đèn cho con vật và hậu kỳ. Không phụ thuộc giao diện sáng/tối.
// createLook(...) → { patch, setHeight(p), setNight(b), setStill(b), setHeading(psi), update(dt), render(), uniforms, params, lights }
import { paramsAt } from './params.js';
import { makePatcher } from './patch.js';
import { createSky } from './sky.js';
import { createPost } from './post.js';

const SUN = [0.34, 0.085, -0.94], MOON = [0.29, 0.11, -0.95];   // hướng trong hệ thế giới khi máy chưa đổi hướng

export function createLook({ THREE, R, scene, camera, quality }) {
  const col = () => ({ value: new THREE.Color() }), num = (v = 0) => ({ value: v });
  const U = {
    uBtHor: col(), uBtUp: col(), uBtDown: col(), uBtSun: col(), uBtAmb: col(), uBtKey: num(3), uBtSunDir: { value: new THREE.Vector3(...SUN).normalize() },
    uBtGlow: num(1), uBtTime: num(), uBtDens: num(0.005), uBtNight: num(), uBtStars: num(), uBtCirrus: num(0.6), uBtArc: num(), uBtHead: num(), uBtRim: num(0.9), uBtMoon: num(1)
  };
  const patch = makePatcher(U), renderer = R.renderer;
  createSky(THREE, scene, U);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x445533, 1.4), key = new THREE.DirectionalLight(0xffffff, 3), fill = new THREE.DirectionalLight(0xffffff, 0.8);
  scene.add(hemi, key, fill);
  const post = createPost({ THREE, R, quality, U });
  renderer.info.autoReset = false;
  let pos = 0, night = false, p = paramsAt(0, false), still = false, head = 0, meta = '';
  const srgb = (c, a) => c.setRGB(a[0] / 255, a[1] / 255, a[2] / 255, THREE.SRGBColorSpace);
  const css = (a) => `rgb(${a.map(Math.round).join(', ')})`;
  function sunDir() {
    const d = night ? MOON : SUN, c = Math.cos(head), s = Math.sin(head);
    U.uBtSunDir.value.set(d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c).normalize();   // cùng chiều quay với đất (btToLocal)
    // đèn chính chếch trước-trên (viền cánh), đèn hắt từ phía máy để con vật luôn đọc được
    key.position.set(U.uBtSunDir.value.x * 6 + 2, 6, U.uBtSunDir.value.z * 2); fill.position.set(-3, 2.5, 8);
  }
  function apply() {
    p = paramsAt(pos, night);
    srgb(U.uBtHor.value, p.hor); srgb(U.uBtUp.value, p.up); srgb(U.uBtDown.value, p.down); srgb(U.uBtSun.value, p.sun); srgb(U.uBtAmb.value, p.amb).multiplyScalar(p.ambK);
    U.uBtKey.value = p.key; U.uBtDens.value = p.dens; U.uBtGlow.value = p.glow; U.uBtNight.value = night ? 1 : 0; U.uBtStars.value = p.stars; U.uBtCirrus.value = p.cirrus;
    U.uBtArc.value = p.arc; U.uBtRim.value = night ? 0.6 : 0.75;
    srgb(hemi.color, night ? [120, 150, 215] : [215, 232, 255]); srgb(hemi.groundColor, night ? [24, 32, 52] : [150, 126, 96]); hemi.intensity = night ? 1.2 : 1.3;
    srgb(key.color, p.sun); key.intensity = p.key * 0.72; srgb(fill.color, night ? [130, 160, 220] : [255, 236, 214]); fill.intensity = night ? 0.6 : 0.95;
    const top = css(p.up);
    if (top !== meta) { meta = top; document.body.style.setProperty('--bt-top', top); document.body.style.setProperty('--bt-bot', css(p.hor));
      document.body.style.backgroundColor = top; document.querySelector('meta[name="theme-color"]')?.setAttribute('content', top); }
  }
  const patchAll = (o) => { const m = o.material; if (m) { if (Array.isArray(m)) m.forEach(patch); else patch(m); } };
  const api = {
    patch, uniforms: U, lights: { hemi, key, fill }, get params() { return p; },
    setHeight(position) { if (Math.abs(position - pos) > 1e-4) { pos = position; apply(); sunDir(); } },
    setNight(b) { night = !!b; apply(); sunDir(); },
    setStill(b) { still = !!b; },
    setHeading(psi) { if (psi !== head) { head = psi; U.uBtHead.value = -psi; sunDir(); } },
    update(dt) { U.uBtTime.value += Math.min(dt, 0.05) * (still ? 0.1 : 1); },
    render() {
      renderer.info.reset();
      scene.traverse(patchAll);      // vật liệu mới (glb nạp sau) được vá trước khi biên dịch
      if (post && quality.degrade < 3) { renderer.toneMapping = THREE.NoToneMapping; post.render(scene, camera, p); }
      else { post?.dispose(); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = p.expo; renderer.setRenderTarget(null); renderer.render(scene, camera); }
    }
  };
  if (!post) renderer.toneMapping = THREE.ACESFilmicToneMapping;
  apply(); sunDir(); R.setRender(api.render);
  return api;
}
