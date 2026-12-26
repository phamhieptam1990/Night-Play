// Lái bằng cách nghiêng máy (tuỳ chọn): xin quyền cảm biến trên iOS khi bấm, đọc deviceorientation (gamma = trái/phải, beta so với tư thế lúc bật = lên/xuống).
import { S, setSetting } from '../../kham-pha/engine/js/kp-state.js';

let on = false, base = null; const v = { x: 0, y: 0 };
const handler = (e) => {
  if (e.beta == null) return; if (!base) base = e.beta;
  v.x = Math.max(-1, Math.min(1, (e.gamma || 0) / 30)); v.y = Math.max(-1, Math.min(1, -(e.beta - base) / 30));
};
export async function enableTilt(want) {
  if (!want) { on = false; removeEventListener('deviceorientation', handler); v.x = v.y = 0; await setSetting({ tilt: false }); return true; }
  try {
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function' && (await D.requestPermission()) !== 'granted') { await setSetting({ tilt: false }); return false; }
  } catch (e) { await setSetting({ tilt: false }); return false; }
  base = null; on = true; addEventListener('deviceorientation', handler); await setSetting({ tilt: true }); return true;
}
export const tiltVec = () => (on && S.tilt ? v : null);
