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
import { freeRect } from './ld-free.js';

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
  let p = 0, allow = () => true, timer = 0, nestSp = null, director = null, camY = -0.5, off = 0, dist = CAM_Z, offGoal = 0, distGoal = CAM_Z, hz = 0, moving = false, pan = 0;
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
    const F = freeRect(), wide = Math.min(1, F.w / 0.86);
    distGoal = Math.max(c.L / (2 * k * Math.min(camera.aspect, 1.15) * fill * wide), c.h / (2 * k * F.h * 0.62));
    if (c.sp.fossil) distGoal = Math.min(19, Math.max(c.L < 2 ? 3.4 : 5.5, distGoal));
    else distGoal = c.fly ? (camera.aspect < 1 ? Math.max(4.6, c.L / (2 * k * camera.aspect * F.w * 0.82)) : 4.6) : Math.min(9, Math.max(c.L < 0.9 ? 1.8 : 2.4, distGoal));
    hz = c.z;
    offGoal = Math.max(-7, Math.min(7, c.y - base));
  }
  // dời tâm ảnh vào giữa phần màn còn thấy (bảng số, chip, thẻ loài, tab bar chắn phần còn lại)
  let vx = 0.5, vy = 0.5, free = null, freeAt = 0;
  function shift(dt) {
    const now = performance.now();
    if (now - freeAt > 200) {
      free = freeRect();
      freeAt = now;
    }
    const idle = !crowd.hero() || nests.current, k = 1 - Math.exp(-Math.min(dt, 0.05) * 3);
    vx += ((idle ? 0.5 : free.cx) - vx) * k;
    vy += ((idle ? 0.5 : free.cy) - vy) * k;
    camera.setViewOffset(innerWidth, innerHeight, (0.5 - vx) * innerWidth, (0.5 - vy) * innerHeight, innerWidth, innerHeight);
  }
  function rebuild() {
    moving = false;
    env?.setX(camera.aspect);
    store.want(modelsFor(species, yOfP(p), store, allow));
    const rooms = nestSp && nests.current ? nests.rooms.filter((r) => r.depth > 0.05).map((r) => ({ x: r.x, y: r.y - 0.15, z: NZ - 0.35 })) : null;
    const n = crowd.rebuild(baseY(), allow, 6000, rooms && rooms.length ? rooms : null);
    frame();
    window.dispatchEvent(new CustomEvent('ld:crowd', { detail: { n, photos: crowd.hero() || nests.current ? [] : crowd.photos() } }));
  }
  // thẻ loài mở/đóng, đổi cỡ chữ: đóng khung lại
  new MutationObserver(() => setTimeout(frame, 350)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-kp-card', 'data-kp-fs', 'lang'] });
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
    camY = yOfP(shown) - 0.5 + off;
    shift(dt);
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
    // đang chiếu phim từng loài: bộ phim lo máy quay và cảnh
    if (director) {
      director.update(dt, performance.now());
      return;
    }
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
    // tổ chỉ vẽ khi máy quay đã tới gần (kiến, cỏ không tự loại theo khung nhìn)
    const nest = nests.current;
    if (nest) nest.group.visible = camY > nest.bot - 3;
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
    // phim: nhận/trả quyền máy quay
    setDirector(d) {
      director = d;
    },
    setNest(sp) {
      nestSp = sp && sp.nest ? sp : null;
      nests.show(nestSp);
      apply(false);
    }
  };
}
