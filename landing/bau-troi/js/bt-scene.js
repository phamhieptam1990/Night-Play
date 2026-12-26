// Cảnh Bầu Trời: "máy quay là một con chim". look (khí quyển, hậu kỳ: js/look), env (đất, mây, cây, làng: js/env), đàn bay cạnh máy (bt-crowd), kho .glb (bt-models).
// Máy đứng tại chỗ, thế giới trôi về phía máy theo hướng bay; thỉnh thoảng cả đàn nghiêng lượn đổi hướng. Đổi độ cao thì mặt đất/mây biến đổi dần.
import { createRenderer } from '../../kham-pha/engine/js/kp-renderer.js';
import { makeEase } from '../../kham-pha/engine/js/kp-camera.js';
import { setMotionTime } from '../../kham-pha/engine/fauna/kp-motion.js';
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { createLook } from './look/index.js';
import { createEnv } from './env/index.js';
import { createCrowd } from './bt-crowd.js';
import { createStore, modelsFor } from './bt-models.js';
import { setFlapTime } from './bt-bird.js';
import { createFrame } from './bt-frame.js';
import { posOf } from './bt-zones.js';

export async function createScene(canvas, species, { night = false } = {}) {
  const R = createRenderer(canvas, { quality: S.quality, battery: S.battery, fov: 55 });
  const { THREE, scene, camera, quality } = R; camera.far = 1600; camera.near = 0.1; camera.rotation.order = 'YXZ'; camera.position.set(0, 0, 10); camera.updateProjectionMatrix();
  const look = createLook({ THREE, R, scene, camera, quality }), store = await createStore();
  const env = createEnv({ THREE, scene, camera, quality, look }), crowd = createCrowd({ root: scene, camera, quality, store, species });
  const frame = createFrame(camera), ease = makeEase(2.0, 0), api = { flight: null };
  let director = null, filming = false;   // phim từng loài: đạo diễn giữ máy quay, cảnh chung không thả chim
  let gaze = 0, h = 0, isNight = night, allow = () => true, timer = 0, psi = 0, clock = 0, shownPos = -1, bank = 0;
  const drag = { down: null, yaw: 0, pitch: 0, y: 0, p: 0 };
  canvas.addEventListener('pointerdown', (e) => { drag.down = [e.clientX, e.clientY, drag.yaw, drag.pitch]; });
  addEventListener('pointermove', (e) => { const d = drag.down; if (!d || api.flight?.active) return; drag.yaw = Math.max(-0.45, Math.min(0.45, d[2] + ((e.clientX - d[0]) / innerWidth) * 0.9));
    drag.pitch = Math.max(-0.2, Math.min(0.2, d[3] + ((e.clientY - d[1]) / innerHeight) * 0.5)); });
  addEventListener('pointerup', () => { drag.down = null; drag.yaw *= 0.5; drag.pitch *= 0.5; });
  function applyHeight(force) {
    const p = posOf(ease.value);
    if (force || Math.abs(p - shownPos) > 2e-4) { shownPos = p; look.setHeight(p); env.setParams(look.params, isNight); }
  }
  let ready = false;
  function rebuild(at) { if (filming) return; ready = true; store.want(modelsFor(species, at, isNight, store, allow)); const n = crowd.rebuild(at, isNight, allow, !!api.flight?.active);
    window.dispatchEvent(new CustomEvent('bt:crowd', { detail: { n } })); }
  const apply = (settle) => { clearTimeout(timer); timer = setTimeout(() => rebuild(h), settle ? 260 : 0); };
  R.onTick((dt) => {
    const still = !!S.reduceMotion, step = Math.min(dt, 0.05);
    clock += step * (still ? 0.15 : 1);
    setFlapTime(clock); setMotionTime(clock); look.setStill(still); look.update(dt);
    ease.update(dt); applyHeight();
    if (director) { director.update(dt, performance.now()); env.update(step, clock, still); env.stargaze(0); return; }
    frame(step, still);
    const fly = api.flight?.active, prm = look.params;
    camera.userData.pitch = prm.pitch;
    // đêm không có loài nào: ngẩng máy lên ngắm sao
    const want = isNight && !fly && ready && !crowd.count() ? 1 : 0;
    gaze = still ? want : gaze + (want - gaze) * (1 - Math.exp(-dt * 1.3));
    const pitch = prm.pitch + (-0.19 - prm.pitch) * gaze;
    if (fly) {
      const f = api.flight.update(dt, clock);
      psi = f.psi; env.move(step, f.speed * Math.max(0.8, prm.speed / 9), psi);
      camera.position.set(0, 0, 10); camera.rotation.set(-prm.pitch + f.tilt, 0, f.roll);
      if (Math.abs(camera.fov - f.fov) > 0.1) { camera.fov += (f.fov - camera.fov) * (1 - Math.exp(-dt * 4)); camera.updateProjectionMatrix(); }
    } else {
      // cứ ~15 giây lượn một nhịp: nghiêng, đổi hướng, rồi cân bằng lại
      const c = (clock + 9) % 15, u = c < 6 ? Math.sin((c / 6) * Math.PI) : 0, dir = Math.floor((clock + 9) / 15) % 2 ? 1 : -1;
      bank = still ? 0 : u * u * 0.24 * dir;
      psi += bank * 0.22 * step; env.move(step, prm.speed * (still ? 0.03 : 1), psi);
      drag.y += (drag.yaw - drag.y) * (1 - Math.exp(-dt * 4)); drag.p += (drag.pitch - drag.p) * (1 - Math.exp(-dt * 4));
      const bob = still ? 0 : Math.sin(clock * 1.5) * 0.035 + Math.sin(clock * 0.63) * 0.05;
      camera.position.set(0, bob, 10); camera.rotation.set(-pitch - drag.p + bob * 0.06, drag.y - bank * 0.16, -bank * 0.6);
      crowd.update(step, clock, bank, still);
    }
    if (fly) crowd.update(step, clock, 0, still);
    look.setHeading(psi); env.update(step, clock, still); env.stargaze(gaze);
  });
  quality.listeners.push(() => { env.degrade(quality.degrade); apply(false); }); store.onLoad(() => { clearTimeout(timer); timer = setTimeout(() => rebuild(h), 120); });
  look.setNight(isNight); applyHeight(true); apply(false);
  // dùng descriptor (không Object.assign) để height/night/psi/shown… là getter sống, không phải giá trị chụp lúc tạo
  Object.defineProperties(api, Object.getOwnPropertyDescriptors({
    R, crowd, store, look, env, pick: (cx, cy) => crowd.pick(cx, cy), get height() { return h; }, get night() { return isNight; }, get psi() { return psi; },
    setHeight(m, settle = true) { h = m; ease.to(m); apply(settle); },
    snap(m) { if (m != null) { h = m; ease.to(m); } ease.snap(); applyHeight(); },   // bỏ qua chuyển mượt (kiểm bằng máy, chế độ bay)
    rebuild: (m) => { h = m; rebuild(m); },
    setNight(b) { isNight = !!b; look.setNight(isNight); applyHeight(true); apply(false); }, setAllow(fn) { allow = fn; apply(false); },
    setDirector(d) { director = d; },
    film(on) { filming = on; env.showFront(!on); if (on) { clearTimeout(timer); crowd.clear(); gaze = 0; } else apply(false); },
    count: () => crowd.count(), get empty() { return crowd.empty; }, get shown() { return ease.value; }
  }));
  return api;
}
