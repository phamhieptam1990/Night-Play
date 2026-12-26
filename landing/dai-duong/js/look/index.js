// "Look" điện ảnh của Đại Dương: nước, mặt biển, hạt, đèn tàu, vân sáng và hậu kỳ. Không phụ thuộc giao diện sáng/tối.
import { S } from '../../../kham-pha/engine/js/kp-state.js';
import { makeUniforms } from './uniforms.js';
import { paramsAt } from './params.js';
import { makePatcher } from './patch.js';
import { createBackdrop } from './backdrop.js';
import { createParticles } from './particles.js';
import { createPost } from './post.js';

// hệ số màu nước/nắng và chỉnh màu cuối theo sinh cảnh lạnh
const COLD = {
  polar: { water: [0.5, 0.7, 0.9], tint: [0.93, 0.97, 1], caus: 0.2 },
  temperate: { water: [0.7, 0.9, 0.86], tint: [0.97, 1, 0.98], caus: 0.7 }
};

export function createLook({ THREE, R, scene, camera, quality }) {
  const U = makeUniforms(THREE), patch = makePatcher(U, THREE), renderer = R.renderer;
  createBackdrop(THREE, scene, U);
  const particles = createParticles(THREE, scene, quality, U), post = createPost({ THREE, R, quality, U });
  if (!post) { renderer.toneMapping = THREE.ACESFilmicToneMapping; }
  renderer.info.autoReset = false;
  let p = paramsAt(12), time = 0;
  const lin = (c, a) => c.setRGB(a[0] / 255, a[1] / 255, a[2] / 255, THREE.SRGBColorSpace);
  const off = new THREE.Vector3(), aim = new THREE.Vector3(), size = new THREE.Vector2();
  const rimCold = new THREE.Color(0.11, 0.3, 0.55);
  let cold = null, depthNow = 12;
  let focus = 0;   // khoảng cách chủ thể: đèn tàu chúi vào đó (0 = mặc định)
  const sm = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const patchAll = (o) => { if (o.material) { if (Array.isArray(o.material)) o.material.forEach(patch); else patch(o.material); } };
  const api = {
    patch, uniforms: U, particles, post,
    setFocus(d) { focus = d || 0; },
    // sinh cảnh phim: biển lạnh ngả xanh thép, ít vân sáng; cực có băng trên mặt
    setBiome(name) { cold = COLD[name] || null; U.uDdIce.value = name === 'polar' ? 1 : 0; api.setDepth(depthNow); },
    setDepth(m) {
      p = paramsAt(m); depthNow = m;
      if (cold) {
        for (const k of ['up', 'hor', 'down', 'sun']) p[k] = p[k].map((v, i) => Math.round(v * cold.water[i]));
        p.caus *= cold.caus; p.tint = p.tint.map((v, i) => Math.round(v * cold.tint[i]));
      }
      lin(U.uDdUp.value, p.up); lin(U.uDdHor.value, p.hor); lin(U.uDdDown.value, p.down); lin(U.uDdSun.value, p.sun);
      U.uDdDens.value = p.dens; U.uDdEmis.value = p.emis; U.uDdCaus.value = p.caus * 1.1; U.uDdSurf.value = p.surf;
      U.uDdSurfY.value = Math.min(60, Math.max(6.5, m)); U.uDdRays.value = p.rays * (S.reduceMotion ? 0.7 : 1); U.uDdLamp.value = p.lamp;
      lin(U.uDdRim.value, p.up).lerp(rimCold, sm(150, 600, m)).multiplyScalar(p.rim);   // vùng tối: viền xanh lạnh để còn đọc được hình khối
      particles.setGlow(Math.min(1, Math.max(0, (m - 650) / 600)));
    },
    update(dt, t, vel = 0) {
      const motion = S.reduceMotion ? 0.15 : 1;
      time += dt * motion; U.uDdTime.value = time;
      particles.update(dt, vel, motion);
    },
    render() {
      renderer.info.reset();
      scene.traverse(patchAll);       // vật liệu mới (glb nạp sau, đàn mới) được vá trước khi biên dịch
      // đèn tàu gắn theo máy quay: lệch dưới-phải, chiếu hơi chúi xuống đáy
      camera.updateMatrixWorld();
      const f = focus || 20, near = Math.min(1, Math.max(0.12, f / 12));
      off.set(0.5 * near, -1.7 * near, -0.5 * near).applyQuaternion(camera.quaternion); U.uDdLampPos.value.copy(camera.position).add(off);
      aim.set(0, -0.06 * f, -f).applyQuaternion(camera.quaternion).add(camera.position); U.uDdLampDir.value.copy(aim).sub(U.uDdLampPos.value).normalize();
      renderer.getDrawingBufferSize(size); particles.setPx(size.y / (2 * Math.tan((camera.fov * Math.PI) / 360)));
      if (post && quality.degrade < 3) post.render(scene, camera, p, time);
      else { post?.dispose(); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = p.expo * 1.3; renderer.setRenderTarget(null); renderer.render(scene, camera); }
    }
  };
  R.setRender(api.render);
  return api;
}
