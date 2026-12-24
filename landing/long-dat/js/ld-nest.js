// Tổ cắt ngang trong cảnh (dựng 3D ở env/nest.js): bật/tắt theo loài có tổ, cho kiến/mối bò, danh sách buồng để giao diện đặt nút chạm.
import { buildNest, NZ } from './env/nest.js';
import { LAYOUT } from './env/nest-layout.js';

export { NZ };
export function createNests(THREE, scene, quality, env) {
  const cache = {};
  let cur = null;
  return {
    show(sp) {
      if (cur && (!sp || cur.sp.id !== sp.id)) {
        scene.remove(cur.group);
        cur = null;
      }
      if (sp && sp.nest && LAYOUT[sp.id] && !cur && env) {
        cur = cache[sp.id] ||= buildNest(THREE, env.assets, sp, quality.mobile);
        scene.add(cur.group);
      }
      env?.setNest(cur ? [cur.bot + 6, 9] : null);
      return cur;
    },
    update(dt) {
      cur?.ants?.userData.step(dt);
    },
    get current() {
      return cur;
    },
    get rooms() {
      return cur ? cur.rooms : [];
    }
  };
}
