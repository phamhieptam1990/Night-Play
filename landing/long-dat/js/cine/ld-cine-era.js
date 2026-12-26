// "Từ xương trong đá tới con vật sống": cảnh thời đại (env/era.js) mở ra từ chỗ hoá thạch, máy quay lượn quanh con vật dựng lại.
import { createEra } from '../env/era.js';
import { S } from '../../../kham-pha/engine/js/kp-state.js';

export function createRecon(THREE, assets, mobile) {
  let era = null, loaded = false, mix = 0, t = 0;
  const dir = new THREE.Vector3(), aim = new THREE.Vector3();
  return {
    get era() { return era; },
    get loaded() { return loaded; },
    get mix() { return mix; },
    load(kind, id) {
      this.drop();
      const mine = (era = createEra(THREE, kind, id, assets, mobile));
      mine.ready.then(() => { if (era === mine) loaded = true; });
    },
    // on: đang muốn xem bản dựng lại; aspect: tỉ lệ màn; free: { cy, h } phần màn còn trống (gốc dưới trái)
    update(dt, on, aspect, free) {
      if (!era) return 0;
      const still = S.reduceMotion, want = on && loaded ? 1 : 0;
      mix = still ? want : Math.max(0, Math.min(1, mix + (want ? dt / 2.4 : -dt / 0.9)));
      if (mix <= 0) return 0;
      t += dt * (still ? 0 : 1);
      era.frame(aspect, 0.5, free.cy, [0.9, free.h]);
      // lượn quanh và nhích dần lại gần
      const cam = era.camera;
      cam.getWorldDirection(dir);
      aim.copy(cam.position).addScaledVector(dir, dir.z < -0.05 ? cam.position.z / -dir.z : era.dist);
      const yaw = still ? 0.12 : 0.5 * Math.sin(t * 0.14 + 0.35), dolly = still ? 1 : 1.12 - 0.2 * (0.5 - 0.5 * Math.cos(t * 0.11));
      cam.position.sub(aim);
      // cận đáy biển (bọ ba thuỳ): lùi thêm để con vật nằm trọn khung khi lượn
      cam.position.applyAxisAngle(cam.up, yaw).multiplyScalar(dolly * (era.focus === 'bo-ba-thuy' ? 1.55 : 1)).add(aim);
      cam.lookAt(aim);
      era.update(dt, still);
      return mix;
    },
    drop() { era?.dispose(); era = null; loaded = false; mix = 0; t = 0; }
  };
}
