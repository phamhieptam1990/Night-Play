// Cảnh rừng (ghép các mảnh): look (sương, nắng, hậu kỳ: js/look), env 5 tầng (js/env), đom đóm (rx-light), động vật (rx-crowd), kho .glb theo tầng (rx-models).
// Máy quay LEO dọc thân cây (đổi y theo độ cao, mượt); dừng lại thì đóng khung chủ thể chính (nhích lên/xuống, tiến/lùi).
import { createRenderer } from '../../kham-pha/engine/js/kp-renderer.js';
import { makeCamera, makeEase } from '../../kham-pha/engine/js/kp-camera.js';
import { setMotionTime } from '../../kham-pha/engine/fauna/kp-motion.js';
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { createLook } from './look/index.js';
import { createEnv } from './env/index.js';
import { createFlies } from './rx-light.js';
import { createCrowd } from './rx-crowd.js';
import { createStore, modelsFor } from './rx-models.js';
import { posOf } from './rx-zones.js';
import { aliasOf, presentAt } from './rx-alias.js';

const CAM_Z = 12, LIFT = 2.4;   // khoảng cách mặc định; máy quay cao hơn độ cao đứng 2,4 m
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export async function createScene(canvas, species, { night = false } = {}) {
  const R = createRenderer(canvas, { quality: S.quality, battery: S.battery, fov: 55 });
  const { THREE, scene, camera, quality } = R, home = [0, LIFT, CAM_Z], target = [0, LIFT, 0], cam = makeCamera(camera, { home, target, drift: 0.12 });
  const look = createLook({ THREE, R, scene, camera, quality }), store = await createStore();
  const env = await createEnv({ THREE, scene, camera, quality, patch: look.patch }).catch((e) => { console.warn('env lỗi', e); return null; });
  const flies = createFlies(THREE, scene, quality);
  // đám sinh vật nằm trong một nhóm để phim từng loài (js/cine) tạm ẩn; director != null là phim đang giữ máy quay
  const life = new THREE.Group(); scene.add(life); let director = null, filmY = 0;
  const crowd = createCrowd({ THREE, scene: life, camera, quality, store, species, glowTex: flies.tex });
  const ease = makeEase(2.4, 0);
  const beam = new THREE.PointLight(0xc4dcff, 0, 9, 1.4); scene.add(beam);   // ban đêm: khe trăng rọi đúng chủ thể (ngày để cường độ 0)
  let h = 0, isNight = night, allow = () => true, timer = 0, half = 5, tx = -3;
  let drop = 0, off = 0, dist = CAM_Z, offGoal = 0, distGoal = CAM_Z, moving = false;
  const pointer = new THREE.Vector3(0, 99, 0), _v = new THREE.Vector3();
  let pActive = false;
  function fit() {
    half = Math.tan((camera.fov * Math.PI) / 360) * CAM_Z * camera.aspect; tx = -Math.min(Math.max(half * 0.68, 2.9), 6.5);
    env?.setX(tx);
  }
  const view = () => ({ camY: h + LIFT, half, tx });
  // đóng khung chủ thể: con nhỏ thì máy lại gần; chủ thể nằm hơi thấp hơn giữa khung
  function frame() {
    const c = crowd.hero(), base = h + LIFT;
    beam.intensity = isNight && c ? 9 : 0;
    if (!c) { offGoal = 0; distGoal = CAM_Z; return; }
    beam.position.set(c.x + 1, c.y + 1.8, c.z + 2);
    const k = Math.tan((camera.fov * Math.PI) / 360), wide = c.L / (k * Math.min(camera.aspect, 1.15) * (camera.aspect < 1 ? 1.25 : 0.72));
    distGoal = Math.min(13.5, Math.max(c.L < 1 ? 4.3 : 5.2, wide)) + Math.max(0, c.z) + 2.5 * sm(34, 40, h);
    offGoal = Math.max(-3.5, Math.min(3.5, c.y + distGoal * k * 0.12 - base));
  }
  function apply(settle) {
    clearTimeout(timer); if (director) return; env?.degrade(quality.degrade); moving = settle;   // đang kéo: máy chỉ leo, chưa đóng khung
    timer = setTimeout(() => { if (director) return; fit(); moving = false; store.want(modelsFor(species, h, isNight, store, allow));
      env?.setHeight(h + LIFT); const n = crowd.rebuild(h, isNight, allow, view(), (env?.tris() || 0) + 8000); frame();
      const now = presentAt(species, h, isNight, allow), photos = now.list.filter((s) => !aliasOf(s).model && s.id !== 'dom-dom');
      const pending = now.list.some((s) => aliasOf(s).model && !store.get(aliasOf(s).model));
      window.dispatchEvent(new CustomEvent('rx:crowd', { detail: { n, photos, roost: now.roost, pending } })); }, settle ? 260 : 0);
  }
  function pointerWorld(cx, cy) { _v.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
    pointer.copy(camera.position).addScaledVector(_v, camera.position.z / -_v.z); }
  addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') { pointerWorld(e.clientX, e.clientY); pActive = true; } });
  addEventListener('pointerup', () => { pActive = false; });
  function place(dt) {
    const shown = ease.value, k = 1 - Math.exp(-Math.min(dt, 0.05) * 1.8);
    off += ((moving ? 0 : offGoal) - off) * k; dist += ((moving ? CAM_Z : distGoal) - dist) * k;
    const p = posOf(shown);
    // thẻ loài mở trên điện thoại dọc: hạ máy để chủ thể nổi lên nửa trên, không nằm sau thẻ
    const card = camera.aspect < 1 && document.documentElement.dataset.kpCard === '1' ? dist * 0.17 : 0;
    drop += (card - drop) * k;
    const y = shown + LIFT + off - drop;
    // tầng thấp nhìn chúc xuống nền rừng; tầng vượt nhìn xuống biển tán, chân trời ở nửa trên
    const tilt = 0.7 * (1 - sm(0.12, 0.34, p)) + 1.7 * sm(0.72, 0.86, p);
    home[1] = y + tilt * 0.75; home[2] = dist; target[1] = y - tilt * 0.25;
    look.setHeight(p, y); env?.setHeight(y);
  }
  R.onTick((dt, t) => {
    if (director) {
      look.setStill(S.reduceMotion); look.update(dt); director.update(dt, t); env?.update(dt, S.reduceMotion); flies.update(dt, t, filmY, S.reduceMotion); return;
    }
    setMotionTime(S.reduceMotion ? t * 0.3 : t); look.setStill(S.reduceMotion); look.update(dt);
    crowd.update(dt, t, pActive ? [pointer] : []);
    ease.update(dt); place(dt); cam.update(dt, S.reduceMotion);
    env?.update(dt, S.reduceMotion); flies.update(dt, t, camera.position.y, S.reduceMotion);
  });
  addEventListener('resize', () => { fit(); apply(false); });
  quality.listeners.push(() => apply(false));
  let reb = 0; store.onLoad(() => { clearTimeout(reb); reb = setTimeout(() => apply(false), 120); });
  const setMood = () => { look.setNight(isNight); env?.setNight(isNight); flies.setNight(isNight); };
  fit(); setMood(); place(0); apply(false);
  return {
    R, crowd, look, env, store, view,
    setDirector(d) { director = d; life.visible = !d; if (d) clearTimeout(timer); },
    // phim: bật đúng băng cây/sương của độ cao y (m), thân cổ thụ đặt ở tx
    filmStage(y, tx) { filmY = y; env?.setX(tx); env?.setHeight(y + 2); look.setHeight(posOf(Math.max(0, y)), y + 2); }, pick: (cx, cy) => crowd.pick(cx, cy),
    get height() { return h; }, get night() { return isNight; },
    setHeight(m, settle = true) { h = m; ease.to(m); apply(settle); },
    snap() { ease.snap(); off = offGoal; dist = distGoal; place(0); },   // bỏ qua chuyển mượt (kiểm bằng máy, thiết bị rất chậm)
    setNight(b) { isNight = !!b; setMood(); apply(false); },
    setAllow(fn) { allow = fn; apply(false); },
    count: () => crowd.count(), get empty() { return crowd.empty; }
  };
}
