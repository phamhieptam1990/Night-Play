// Công trong CẢNH RỪNG: đi một lúc, dừng, quay mặt về phía máy, xoè quạt vài giây rồi khép. Giảm chuyển động: luôn xoè, đứng yên.
import { S } from '../../../kham-pha/engine/js/kp-state.js';
import { attachPeacock, smooth } from './rx-peacock.js';

const WALK = 13, TURN = 1.4, UP = 2.1, HOLD = 6, DOWN = 2;
export function forestPeacock(THREE, model) {
  const ctl = attachPeacock(THREE, model.holder.children[0].children[0]);
  let t = WALK - 5, phase = 0;   // lần xoè đầu đến sớm
  ctl.set(0);
  return {
    tris: ctl.tris,
    // trả về true khi công đang đứng để múa (đám không cho bước)
    update(dt, agent) {
      if (S.reduceMotion) { ctl.set(1, 0, true); agent.dir.set(0.15, 0, 1).normalize(); return true; }
      t = (t + dt) % (WALK + TURN + UP + HOLD + DOWN);
      const u = t - WALK - TURN, open = u < 0 ? 0 : u < UP ? smooth(u / UP) : u < UP + HOLD ? 1 : 1 - smooth((u - UP - HOLD) / DOWN);
      const busy = t > WALK;
      if (busy) {   // quay dần mặt về phía người xem
        const k = (1 - Math.exp(-dt * 2.2)) * smooth((t - WALK) / 1.2);   // bắt đầu xoay từ từ, không bật
        agent.dir.x += (0.15 - agent.dir.x) * k; agent.dir.z += (1 - agent.dir.z) * k; agent.dir.y *= 1 - k; agent.dir.normalize();
      }
      const moving = !busy && !(agent.wait > 0);
      if (moving) phase += dt * 6;
      ctl.set(open, t, false, phase, moving ? 0.3 : 0);
      return busy;
    }
  };
}
