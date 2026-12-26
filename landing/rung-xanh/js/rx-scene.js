// Cảnh rừng (ghép các mảnh): thân cổ thụ + cành (rx-trunk), cây thật .glb (rx-plants), ánh sáng/sương/đom đóm (rx-light), động vật (rx-crowd), kho .glb theo tầng (rx-models).
// Máy quay LEO: chỉ đổi y theo độ cao (mượt), camera.z cố định. Mỗi lần dừng kéo, dựng lại loài theo độ cao/giờ/khu.
import { createRenderer } from '../../kham-pha/engine/js/kp-renderer.js';
import { makeCamera, makeEase } from '../../kham-pha/engine/js/kp-camera.js';
import { setMotionTime } from '../../kham-pha/engine/fauna/kp-motion.js';
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { createLight } from './rx-light.js';
import { createCrowd } from './rx-crowd.js';
import { createTrunk } from './rx-trunk.js';
import { createPlants } from './rx-plants.js';
import { createStore, modelsFor } from './rx-models.js';

const CAM_Z = 14, LIFT = 3;   // máy quay cách cảnh 14 m, nhìn cao hơn độ cao đứng 3 m (thấy cả nền rừng ở tầng thấp)
export async function createScene(canvas, species, { night = false } = {}) {
  const R = createRenderer(canvas, { quality: S.quality, battery: S.battery, fov: 55 });
  const { THREE, scene, camera, quality } = R, home = [0, LIFT, CAM_Z], target = [0, LIFT, 0], cam = makeCamera(camera, { home, target });
  const light = createLight(THREE, scene, quality), store = await createStore(), trunk = createTrunk(THREE, scene, quality), crowd = createCrowd({ THREE, scene, camera, quality, store,
    species, glowTex: light.tex });
  const ease = makeEase(3, 0);
  let h = 0, camY = LIFT, isNight = night, allow = () => true, timer = 0, half = 5, tx = -3, plantTris = 0, pActive = false, plants = null;
  const pointer = new THREE.Vector3(0, 99, 0), _v = new THREE.Vector3();
  createPlants(scene, store.meta, quality).then((p) => { plants = p; plantTris = p.tris; p.fit(half); apply(false); }).catch((e) => console.warn('cây lỗi', e));
  function fit() {
    half = Math.tan((camera.fov * Math.PI) / 360) * CAM_Z * camera.aspect; tx = -Math.min(half * 0.62, 7.5);
    trunk.setX(tx); plants?.fit(half);
  }
  const view = () => ({ camY: h + LIFT, half, tx });
  function apply(settle) {
    clearTimeout(timer); plants?.degrade(quality.degrade);   // thiết bị chậm: bớt cây nền
    timer = setTimeout(() => { fit(); store.want(modelsFor(species, h, isNight, store, allow)); const n = crowd.rebuild(h, isNight, allow, view(), plantTris + 14000);
      window.dispatchEvent(new CustomEvent('rx:crowd', { detail: { n } })); }, settle ? 260 : 0);
  }
  function pointerWorld(cx, cy) { _v.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
    pointer.copy(camera.position).addScaledVector(_v, camera.position.z / -_v.z); }
  addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') { pointerWorld(e.clientX, e.clientY); pActive = true; } });
  addEventListener('pointerup', () => { pActive = false; });
  R.onTick((dt, t) => {
    setMotionTime(t); crowd.update(dt, t, pActive ? [pointer] : []);
    const before = ease.value, shown = ease.update(dt);
    if (shown !== before) light.look(shown, isNight);
    camY = shown + LIFT; cam.setHeight(camY); light.follow(camY); light.update(dt, t); cam.update(dt, S.reduceMotion);
  });
  addEventListener('resize', fit);
  window.addEventListener('kp:settings', () => light.look(ease.value, isNight));
  quality.listeners.push(() => apply(false));
  let reb = 0; store.onLoad(() => { clearTimeout(reb); reb = setTimeout(() => apply(false), 120); });
  fit(); light.look(0, isNight); apply(false);
  return {
    R, crowd, light, store, view, pick: (cx, cy) => crowd.pick(cx, cy),
    get height() { return h; }, get night() { return isNight; },
    setHeight(m, settle = true) { h = m; ease.to(m); apply(settle); },
    snap() { ease.snap(); light.look(ease.value, isNight); },   // bỏ qua chuyển mượt (kiểm bằng máy, thiết bị rất chậm)
    setNight(b) { isNight = !!b; light.look(ease.value, isNight); apply(false); },
    setAllow(fn) { allow = fn; apply(false); },
    count: () => crowd.count(), get empty() { return crowd.empty; }
  };
}
