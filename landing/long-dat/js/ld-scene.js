// Cảnh Lòng Đất (ghép các mảnh): tấm nền mặt cắt (ld-strata), tổ cắt ngang (ld-nest), sinh vật (ld-crowd), đèn pin (ld-light).
// Máy quay đi xuống theo vị trí thanh độ sâu (p, ‰), nhìn thẳng vào mặt cắt.
import { createRenderer } from '../../kham-pha/engine/js/kp-renderer.js';
import { makeCamera, makeEase } from '../../kham-pha/engine/js/kp-camera.js';
import { setMotionTime } from '../../kham-pha/engine/fauna/kp-motion.js';
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { createStrata } from './ld-strata.js';
import { createNests } from './ld-nest.js';
import { createCrowd } from './ld-crowd.js';
import { createLight } from './ld-light.js';
import { createStore, modelsFor } from './ld-models.js';
import { yOfP, darkAt } from './ld-zones.js';

const CAM_Z = 14;
export async function createScene(canvas, species) {
  const R = createRenderer(canvas, { quality: S.quality, battery: S.battery, fov: 55 }),
    { THREE, scene, camera, quality } = R;
  camera.far = 200;
  camera.updateProjectionMatrix();
  camera.position.z = CAM_Z;
  const hemi = new THREE.HemisphereLight(0xe4ecff, 0x4a3a2c, 1.25),
    key = new THREE.DirectionalLight(0xfff0d8, 1.2);
  key.position.set(-5, 8, 12);
  scene.add(hemi, key);
  const dot = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.5, 'rgba(255,255,255,.6)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  })();
  const store = await createStore(),
    strata = createStrata(THREE, scene, quality, dot),
    nests = createNests(THREE, scene, quality, dot);
  const crowd = createCrowd({ root: scene, camera, quality, store, species }),
    light = createLight(crowd);
  const home = [0, 0, CAM_Z],
    target = [0, 0, 0],
    cam = makeCamera(camera, { home, target }),
    ease = makeEase(2.2, 0);
  let p = 0,
    allow = () => true,
    timer = 0,
    nestSp = null,
    camY = 0;
  function rebuild() {
    store.want(modelsFor(species, yOfP(p), store, allow));
    const rooms = nestSp && nests.current ? nests.rooms.filter((r) => r.depth > 0.05).map((r) => ({ x: r.x, y: r.y - 0.15 })) : null;
    const n = crowd.rebuild(yOfP(p), allow, 6000, rooms && rooms.length ? rooms : null);
    window.dispatchEvent(new CustomEvent('ld:crowd', { detail: { n } }));
  }
  const apply = (settle) => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, settle ? 260 : 0);
  };
  R.onTick((dt, t) => {
    setMotionTime(t);
    const shown = ease.update(dt);
    camY = yOfP(shown) - 0.5;
    cam.setHeight(camY);
    cam.update(dt, S.reduceMotion);
    crowd.update(dt, t, camY);
    nests.update(dt);
    strata.update(dt);
    light.dark = darkAt(camY);
    light.update(dt, t);
  });
  quality.listeners.push(() => apply(false));
  store.onLoad(() => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, 120);
  });
  apply(false);
  return {
    R,
    crowd,
    store,
    strata,
    nests,
    light,
    cam,
    pick: (cx, cy) => crowd.pick(cx, cy, light.allows),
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
    },
    rebuild: (v) => {
      if (v != null) p = v;
      rebuild();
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
    },
    setCave(id) {
      strata.setCave(id);
      light.boost = id === 'son-doong' ? 0.8 : 1;
    }
  };
}
