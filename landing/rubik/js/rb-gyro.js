/* Nghiêng con quay: nghiêng điện thoại thì khối nghiêng theo (±0.3 rad, làm mượt). Bật tuỳ chọn; iOS xin quyền khi gọi trong lúc bấm.
 * API: RB.gyro = { set(bool) -> Promise<bool>, isOn() }. Lưu RB.set 'gyro'. Tự tắt khi Giảm chuyển động. */
import { get, set as save } from './rb-set.js';

export function createGyro(scene) {
  let on = false, off = null, base = null, tx = 0, ty = 0;
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  function onOri(e) {
    if (e.beta == null || e.gamma == null) return;
    if (!base) base = { b: e.beta, g: e.gamma };
    tx = clamp((e.beta - base.b) / 60, 1) * 0.3; ty = clamp((e.gamma - base.g) / 60, 1) * 0.3;
  }
  async function set(v) {
    v = !!v;
    if (v && !(typeof DeviceOrientationEvent !== 'undefined')) v = false;
    if (v && scene.reduce) v = false;
    if (v && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try { v = (await DeviceOrientationEvent.requestPermission()) === 'granted'; } catch (e) { v = false; }
    }
    if (v === on) { save('gyro', on); return on; }
    on = v; save('gyro', on);
    if (on) {
      base = null; addEventListener('deviceorientation', onOri);
      off = scene.addTicker((dt) => {
        if (!on) { off(); off = null; return false; }
        const k = Math.min(1, dt * 6); scene.tilt.x += (tx - scene.tilt.x) * k; scene.tilt.y += (ty - scene.tilt.y) * k; return true;
      });
    } else {
      removeEventListener('deviceorientation', onOri); tx = ty = 0; scene.tilt.x = scene.tilt.y = 0; scene.frame();
    }
    return on;
  }
  const api = { set, isOn: () => on };
  window.RB.gyro = api;
  if (get('gyro', false) && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function') set(true);
  return api;
}
