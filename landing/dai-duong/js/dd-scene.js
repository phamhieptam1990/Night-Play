// Cảnh nước (ghép các mảnh): nước/hậu kỳ (look/), đèn theo độ sâu (dd-light), đám sinh vật (dd-crowd), cá voi xanh (dd-whale), kho .glb theo vùng (dd-models).
import { createRenderer } from '../../kham-pha/engine/js/kp-renderer.js';
import { makeRig } from './life/rig.js';
import { setMotionTime } from '../../kham-pha/engine/fauna/kp-motion.js';
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { createLight } from './dd-light.js';
import { createLook } from './look/index.js';
import { createCrowd } from './dd-crowd.js';
import { createWhale } from './dd-whale.js';
import { createStore, modelsFor } from './dd-models.js';

export async function createScene(canvas, species) {
  const R = createRenderer(canvas, { quality: S.quality, battery: S.battery, fov: 55 });
  const { THREE, scene, camera, quality } = R;
  const cam = makeRig(THREE, camera);
  const look = createLook({ THREE, R, scene, camera, quality });
  const light = createLight(THREE, scene, look), store = await createStore();
  // đám sinh vật + cá voi nằm chung một nhóm để phim từng loài (js/cine) tạm ẩn; director != null là phim đang giữ máy quay
  const life = new THREE.Group(); scene.add(life); let director = null;
  const crowd = createCrowd({ THREE, scene: life, camera, quality, store, species, glowTex: light.tex, floorAt: (x, z) => env?.heightAt(x, z) ?? null });
  const whale = createWhale({ THREE, scene: life, camera, store, species });
  let depth = 12, vel = 0, timer = 0, env = null;
  // đáy biển/rạn (js/env, pha P2): chưa có tệp hoặc lỗi thì bỏ qua
  import('./env/index.js').then(({ createEnv }) => { env = createEnv({ THREE, scene, quality, patch: look.patch }); env.setDepth(depth); })
    .catch((e) => console.warn('env:', e.message));
  function apply(settle) {
    env?.setDepth(depth);
    light.look(depth); crowd.setGlow(depth); whale.setDepth(depth);
    clearTimeout(timer); if (director) return;
    timer = setTimeout(() => { store.want([...new Set([...crowd.needs(depth), ...modelsFor(species, depth, store)])]); crowd.rebuild(depth); }, settle ? 250 : 0);   // chờ ngừng kéo rồi mới đổi sinh vật
  }
  R.onTick((dt, t) => {
    if (director) { look.setFocus?.(0); director.update(dt, t); env?.update(dt, t); light.update(dt, t, 0); return; }
    setMotionTime(t); crowd.update(dt, t); whale.update(dt, t);
    env?.update(dt, t); vel *= Math.exp(-dt * 3); light.update(dt, t, vel); cam.update(dt, S.reduceMotion, crowd.view()); look.setFocus?.(cam.dist);
  });
  addEventListener('resize', () => crowd.rebuild(depth));   // đổi hướng màn hình thì bố cục lại
  window.addEventListener('kp:settings', () => light.look(depth));
  quality.listeners.push(() => crowd.rebuild(depth));
  let reb = 0; store.onLoad(() => { clearTimeout(reb); reb = setTimeout(() => crowd.rebuild(depth), 120); });
  apply(false);
  return {
    R, crowd, whale, light, look, store, get env() { return env; },
    pick: (cx, cy) => crowd.pick(cx, cy) || whale.pick(cx, cy),   // con ở gần được ưu tiên hơn cá voi hậu cảnh
    get depth() { return depth; },
    setDepth(m, settle = true) { vel = (m - depth) * 0.5 + vel; depth = m; apply(settle); },
    count: () => crowd.count(),
    setDirector(d) { director = d; life.visible = !d; }
  };
}
