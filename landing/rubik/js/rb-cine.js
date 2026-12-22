/* Máy quay điện ảnh khi tự giải: góc nhìn bay vòng nhẹ quanh khối (yaw chậm + nhấp nhô pitch), kết thúc êm về pitch thấp.
 * Chỉ chạy khi trình phát đang phát; tắt khi "Giảm chuyển động" hoặc RB.set 'cine' = false. API: RB.cine = { on(), off(), isOn() }. */
import { get } from './rb-set.js';

export function createCine(scene, player) {
  let running = false, off = null, t = 0, basePitch = 0;
  const allowed = () => !scene.reduce && get('cine', true) !== false;
  function on() {
    if (running || !allowed()) return; running = true; t = 0; basePitch = scene.view.pitch; scene.setSpin(false);
    off = scene.addTicker((dt) => {
      if (!running) return false;
      t += dt; scene.view.yaw += dt * 0.42;
      const want = basePitch + 0.2 + Math.sin(t * 0.7) * 0.1; scene.view.pitch += (want - scene.view.pitch) * Math.min(1, dt * 2);
      return true;
    });
  }
  function stop() { if (!running) return; running = false; if (off) { off(); off = null; } scene.setSpin(!scene.reduce); }
  player.onChange((st) => { if (st.active && st.playing) on(); else stop(); });
  const api = { on, off: stop, isOn: () => running };
  window.RB.cine = api; return api;
}
