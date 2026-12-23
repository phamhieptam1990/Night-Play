// Cảnh nước (ghép các mảnh): ánh sáng/tuyết/tia nắng/phát quang (dd-light), đám sinh vật (dd-crowd), cá voi xanh (dd-whale), kho .glb theo vùng (dd-models).
import { createRenderer } from '../../kham-pha/engine/js/kp-renderer.js';
import { makeCamera } from '../../kham-pha/engine/js/kp-camera.js';
import { setMotionTime } from '../../kham-pha/engine/fauna/kp-motion.js';
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { createLight } from './dd-light.js';
import { createCrowd } from './dd-crowd.js';
import { createWhale } from './dd-whale.js';
import { createStore, modelsFor } from './dd-models.js';

export async function createScene(canvas, species) {
  const R = createRenderer(canvas, { quality: S.quality, battery: S.battery, fov: 55 });
  const { THREE, scene, camera, quality } = R;
  const bounds = { min: [-5, -3, -4], max: [5, 3, 3] };
  const cam = makeCamera(camera, { home: [0, 0, 16], target: [0, 0, 0] });
  const light = createLight(THREE, scene, quality), store = await createStore();
  const crowd = createCrowd({ THREE, scene, camera, quality, store, species, bounds, glowTex: light.tex });
  const whale = createWhale({ THREE, scene, camera, store, species });
  let depth = 12, vel = 0, timer = 0, pointer = new THREE.Vector3(0, 99, 0), pActive = false;
  function fitBounds() {
    const h = Math.tan((camera.fov * Math.PI) / 360) * 16 * 0.78, w = h * camera.aspect;
    bounds.min = [-Math.max(3, w * 0.9), -h, -5]; bounds.max = [Math.max(3, w * 0.9), h * 0.8, 0.5];
  }
  function apply(settle) {
    light.look(depth); crowd.setGlow(depth); whale.setDepth(depth);
    clearTimeout(timer);
    timer = setTimeout(() => { fitBounds(); store.want(modelsFor(species, depth, store)); crowd.rebuild(depth); }, settle ? 250 : 0);   // chờ ngừng kéo rồi mới đổi sinh vật
  }
  const _v = new THREE.Vector3();
  function pointerWorld(cx, cy) { _v.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
    pointer.copy(camera.position).addScaledVector(_v, camera.position.z / -_v.z); }
  addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') { pointerWorld(e.clientX, e.clientY); pActive = true; } });
  addEventListener('pointerup', () => { pActive = false; });
  R.onTick((dt, t) => {
    setMotionTime(t); crowd.update(dt, t, pActive ? [pointer] : [], whale.visible); whale.update(dt, t);
    vel *= Math.exp(-dt * 3); light.update(dt, t, vel); cam.update(dt, S.reduceMotion);
  });
  addEventListener('resize', fitBounds);
  window.addEventListener('kp:settings', () => light.look(depth));
  quality.listeners.push(() => crowd.rebuild(depth));
  let reb = 0; store.onLoad(() => { clearTimeout(reb); reb = setTimeout(() => crowd.rebuild(depth), 120); });
  fitBounds(); apply(false);
  return {
    R, crowd, whale, light, store,
    pick: (cx, cy) => whale.pick(cx, cy) || crowd.pick(cx, cy),
    get depth() { return depth; },
    setDepth(m, settle = true) { vel = (m - depth) * 0.5 + vel; depth = m; apply(settle); },
    count: () => crowd.count()
  };
}
