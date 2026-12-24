// Cảnh Lòng Đất "Ngọn đèn trong bóng tối" (ghép các mảnh): look (đèn, sương, hậu kỳ: js/look), giếng hang 4 tầng (js/env), tổ cắt ngang (ld-nest), con vật (ld-crowd), đèn đội đầu (ld-light),
// hoá thạch sống dậy (ld-reveal). Máy quay luồn xuống theo thanh độ sâu (p, ‰); dừng lại thì tiến gần, đóng khung chủ thể.
import { createRenderer } from '../../kham-pha/engine/js/kp-renderer.js';
import { makeEase } from '../../kham-pha/engine/js/kp-camera.js';
import { setMotionTime } from '../../kham-pha/engine/fauna/kp-motion.js';
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { createLook } from './look/index.js';
import { createEnv } from './env/index.js';
import { createNests, NZ } from './ld-nest.js';
import { createCrowd } from './ld-crowd.js';
import { createLight } from './ld-light.js';
import { createReveal } from './ld-reveal.js';
import { createStore, modelsFor } from './ld-models.js';
import { yOfP } from './ld-zones.js';

const CAM_Z = 12;
export async function createScene(canvas, species) {
  const R = createRenderer(canvas, { quality: S.quality, battery: S.battery, fov: 55 }), { THREE, scene, camera, quality } = R;
  camera.far = 120;
  camera.updateProjectionMatrix();
  camera.position.z = CAM_Z;
  const look = createLook({ THREE, R, scene, camera, quality }), store = await createStore();
  const env = await createEnv({ THREE, scene, camera, quality }).catch((e) => {
    console.warn('env lỗi', e);
    return null;
  });
  const nests = createNests(THREE, scene, quality, env), crowd = createCrowd({ root: scene, camera, quality, store, species, env }),
    light = createLight(THREE, camera), reveal = createReveal({ THREE, camera, quality, env, look });
  const home = [0, 0, CAM_Z], target = [0, 0, 0], ease = makeEase(2.2, 0);
  let p = 0, allow = () => true, timer = 0, nestSp = null, camY = -0.5, off = 0, dist = CAM_Z, offGoal = 0, distGoal = CAM_Z, hz = 0, moving = false, pan = 0;
  const baseY = () => yOfP(p) - 0.5;
  // đóng khung chủ thể: con nhỏ thì máy lại gần (cận macro)
  function frame() {
    const c = crowd.hero(), base = baseY();
    offGoal = 0;
    distGoal = CAM_Z;
    hz = 0;
    // xem tổ: màn dọc tiến gần hơn để buồng tổ to, rõ
    if (nests.current && camera.aspect < 1) distGoal = 8.4;
    if (!c || nests.current) return;
    const k = Math.tan((camera.fov * Math.PI) / 360), fill = c.sp.fossil ? (camera.aspect < 1 ? 0.76 : 0.7) : camera.aspect < 1 ? 0.56 : 0.42;
    distGoal = c.L / (2 * k * Math.min(camera.aspect, 1.15) * fill);
    if (c.sp.fossil) distGoal = Math.min(17, Math.max(c.L < 2 ? 3.4 : 5.5, distGoal));
    else distGoal = c.fly ? (camera.aspect < 1 ? 4.2 : 4.6) : Math.min(9, Math.max(c.L < 0.9 ? 1.8 : 2.4, distGoal));
    hz = c.z;
    // chủ thể hơi cao hơn giữa khung một chút so với thẻ/dock phía dưới
    // màn dọc: hạ chủ thể xuống dưới bảng số (chữ to thì bảng cao hơn)
    const lift = camera.aspect < 1 ? (c.sp.fossil ? 0.22 : S.fs > 2 ? 0.3 : 0.1) : 0.06;
    offGoal = Math.max(-7, Math.min(7, c.y + distGoal * k * lift - base));
  }
  function rebuild() {
    moving = false;
    env?.setX(camera.aspect);
    store.want(modelsFor(species, yOfP(p), store, allow));
    const rooms = nestSp && nests.current ? nests.rooms.filter((r) => r.depth > 0.05).map((r) => ({ x: r.x, y: r.y - 0.15, z: NZ - 0.35 })) : null;
    const n = crowd.rebuild(baseY(), allow, 6000, rooms && rooms.length ? rooms : null);
    frame();
    window.dispatchEvent(new CustomEvent('ld:crowd', { detail: { n } }));
  }
  const apply = (settle) => {
    clearTimeout(timer);
    moving = settle;
    timer = setTimeout(rebuild, settle ? 260 : 0);
  };
  function place(dt) {
    const shown = ease.value, k = 1 - Math.exp(-Math.min(dt, 0.05) * 1.9);
    off += ((moving ? 0 : offGoal) - off) * k;
    dist += ((moving ? CAM_Z : distGoal + hz) - dist) * k;
    const c = crowd.hero(), lookZ = c && !nests.current ? c.z : -3;
    // thẻ loài mở trên điện thoại dọc: hạ máy để chủ thể nổi lên nửa trên
    const card = camera.aspect < 1 && document.documentElement.dataset.kpCard === '1' ? Math.max(1, dist - lookZ) * 0.2 : 0;
    camY = yOfP(shown) - 0.5 + off - card;
    const want = S.reduceMotion ? 0 : (light.screen[0] / innerWidth - 0.5) * 0.5;
    pan += (want - pan) * k;
    home[0] = pan;
    home[1] = camY + (c && !moving && !c.sp.fossil && !nests.current ? (dist - lookZ) * 0.07 : 0);
    home[2] = dist;
    target[0] = pan * 0.3;
    target[1] = camY;
    target[2] = lookZ;
    // trôi rất nhẹ như người đang lần bước; đứng yên khi "Giảm chuyển động"
    const t = S.reduceMotion ? 0 : performance.now() / 1000, sway = Math.min(1, (dist - lookZ) / 10);
    camera.position.set(home[0] + Math.sin(t * 0.21) * 0.16 * sway, home[1] + Math.sin(t * 0.33) * 0.1 * sway, home[2]);
    camera.lookAt(target[0], target[1], target[2]);
  }
  R.onTick((dt, t) => {
    setMotionTime(S.reduceMotion ? t * 0.3 : t);
    ease.update(dt);
    place(dt);
    look.setHeight(camY);
    look.setStill(S.reduceMotion);
    env?.setHeight(camY);
    crowd.update(dt, t, S.reduceMotion);
    // đèn nghỉ: trên chủ thể; với hoá thạch thì lần lượt soi cạnh bên (còn là đá) rồi soi thẳng vào
    const c = crowd.hero();
    let rest = [0.5, 0.52, 0.22];
    if (c && c.world && !moving) {
      const [u, v] = reveal.fossilUv(c);
      if (c.sp.fossil) rest = !S.reduceMotion && t % 17 > 9 ? [u, v, 0.02] : [u - 0.3, v + 0.17, 0.05];
      else if (!nests.current) rest = [u, v, 0.05];
    }
    const lp = light.update(dt, t, rest);
    look.setLamp(lp);
    look.update(dt);
    env?.update(dt, lp, S.reduceMotion);
    nests.update(S.reduceMotion ? 0 : dt);
    reveal.update(dt, moving || nests.current ? null : c, light.screen, S.reduceMotion);
  });
  quality.listeners.push(() => {
    env?.degrade(quality.degrade);
    apply(false);
  });
  addEventListener('resize', () => apply(false));
  store.onLoad(() => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, 120);
  });
  place(1);
  apply(false);
  return {
    R, crowd, store, look, env, nests, light, reveal,
    pick: (cx, cy) => crowd.pick(cx, cy),
    get pos() {
      return p;
    },
    get y() {
      return camY;
    },
    get shown() {
      return ease.value;
    },
    setPos(v, settle = true) {
      p = v;
      ease.to(v);
      apply(settle);
    },
    snap(v) {
      if (v != null) {
        p = v;
        ease.to(v);
      }
      ease.snap();
      off = offGoal;
      dist = distGoal + hz;
      place(0);
    },
    rebuild: (v) => {
      if (v != null) p = v;
      rebuild();
    },
    focus(id) {
      crowd.setFocus(id);
      apply(false);
    },
    setAllow(fn) {
      allow = fn;
      apply(false);
    },
    count: () => crowd.count(),
    get empty() {
      return crowd.empty;
    },
    setNest(sp) {
      nestSp = sp && sp.nest ? sp : null;
      nests.show(nestSp);
      apply(false);
    }
  };
}
