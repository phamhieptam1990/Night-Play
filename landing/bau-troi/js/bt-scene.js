// Cảnh Bầu Trời (ghép các mảnh): bầu trời + sao (bt-sky), mây nhiều lớp (bt-clouds), mặt đất xa dần (bt-ground), đám chim/dơi/côn trùng (bt-crowd), kho .glb (bt-models).
// Máy quay đứng yên ở y = 0 và nhìn hơi chếch xuống khi lên cao; độ cao máy (m) chỉ đổi toạ độ y của mây/mặt đất/loài (nén bằng comp). Chế độ bay: cùng cảnh, máy quay đi theo người bay (bt-fly).
import { createRenderer } from '../../kham-pha/engine/js/kp-renderer.js';
import { makeCamera, makeEase } from '../../kham-pha/engine/js/kp-camera.js';
import { setMotionTime } from '../../kham-pha/engine/fauna/kp-motion.js';
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { createSky, dotTex } from './bt-sky.js';
import { createClouds } from './bt-clouds.js';
import { createGround } from './bt-ground.js';
import { createCrowd } from './bt-crowd.js';
import { createStore, modelsFor } from './bt-models.js';
import { sm } from './bt-zones.js';

const CAM_Z = 14;
export async function createScene(canvas, species, { night = false } = {}) {
  const R = createRenderer(canvas, { quality: S.quality, battery: S.battery, fov: 55 });
  const { THREE, scene, camera, quality } = R; camera.far = 900; camera.updateProjectionMatrix(); camera.position.z = CAM_Z;
  const store = await createStore(), tex = dotTex(THREE), sky = createSky(THREE, scene, quality, tex), clouds = createClouds(THREE, scene, quality);
  const ground = createGround(THREE, scene, quality, R.renderer.capabilities.getMaxAnisotropy()), crowd = createCrowd({ root: scene, camera, quality, store, species });
  const rig = new THREE.Group(); scene.add(rig);
  const home = [0, 0, CAM_Z], target = [0, 0, 0], cam = makeCamera(camera, { home, target }), ease = makeEase(2.4, 0);
  const anchor = { x: 0, z: 0, yaw: 0 }, api = { flight: null };
  let h = 0, isNight = night, allow = () => true, timer = 0;
  function rebuild(at) { store.want(modelsFor(species, at, isNight, store, allow)); const n = crowd.rebuild(at, isNight, allow, 6000); window.dispatchEvent(new CustomEvent('bt:crowd',
    { detail: { n } })); }
  const apply = (settle) => { clearTimeout(timer); timer = setTimeout(() => rebuild(h), settle ? 260 : 0); };
  const hv = new THREE.Vector3(), hd = new THREE.Vector3(); let hzLast = -1;
  // đường chân trời trên màn hình → gradient nền đặt màu chân trời đúng chỗ đó (mặt đất + sương cùng màu nên liền mạch)
  function horizon() {
    camera.getWorldDirection(hd); hd.y = 0; if (hd.lengthSq() < 1e-6) return; hd.normalize(); hv.copy(camera.position).addScaledVector(hd, 4000).project(camera);
    const pct = Math.min(96, Math.max(4, (1 - hv.y) * 50)); if (Math.abs(pct - hzLast) > 0.4) { hzLast = pct; document.body.style.setProperty('--bt-hz', pct.toFixed(1) + '%'); }
  }
  const look = () => { sky.look(ease.value, isNight); clouds.look(isNight, sky.out.p); ground.look(isNight); };
  R.onTick((dt, t) => {
    setMotionTime(t); const before = ease.value, shown = ease.update(dt);
    if (shown !== before) { sky.look(shown, isNight); clouds.look(isNight, sky.out.p); }
    const fly = api.flight?.active;
    crowd.update(dt, t, shown, fly ? anchor : null); clouds.update(dt, t, shown, anchor, fly ? anchor.yaw : 0); ground.update(shown, anchor);
    if (fly) api.flight.update(dt, t); else { target[1] = -2.6 * sm(0.12, 1, sky.out.p); cam.update(dt, S.reduceMotion); }
    sky.follow(camera); horizon();
  });
  window.addEventListener('kp:settings', look); quality.listeners.push(() => apply(false)); store.onLoad(() => { clearTimeout(timer); timer = setTimeout(() => rebuild(h), 120); });
  look(); apply(false);
  Object.assign(api, {
    R, crowd, store, sky, rig, anchor, cam, pick: (cx, cy) => crowd.pick(cx, cy), get height() { return h; }, get night() { return isNight; },
    setHeight(m, settle = true) { h = m; ease.to(m); apply(settle); },
    snap(m) { if (m != null) { h = m; ease.to(m); } ease.snap(); sky.look(ease.value, isNight); },   // bỏ qua chuyển mượt (kiểm bằng máy, chế độ bay)
    rebuild: (m) => { h = m; rebuild(m); },
    setNight(b) { isNight = !!b; look(); apply(false); }, setAllow(fn) { allow = fn; apply(false); },
    count: () => crowd.count(), get empty() { return crowd.empty; }, get shown() { return ease.value; }
  });
  return api;
}
