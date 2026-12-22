// Cổng vào chế độ Đêm định mệnh (không kéo theo three.js lúc nạp trang): tt-main.js gọi bindNight khi cảnh 3D sẵn sàng; sheet gọi startNight/stopNight.
// Bộ đạo diễn (three.js) chỉ nạp khi bắt đầu lần đầu. T7 (âm thanh) dùng onSoft/onMarker/onTick trong tt-night-clock.js.
import * as C from './tt-night-clock.js';
import { createHud } from './tt-night-hud.js';

let ctx = null, hud = null, dir = null, busy = null, ready;
const bound = new Promise((r) => { ready = r; });
export const bindNight = (c) => { ctx = c; ready(c); };
export const isOn = () => C.clock.on;
export async function startNight() {
  if (C.clock.on) return; if (busy) return busy;
  busy = (async () => {
    const c = await bound; await C.loadEvents(); document.documentElement.classList.add('tt-night-on'); hud ||= createHud(c.root, { onClose: stopNight }); hud.show(true); import('./tt-night-cine.js').then((m) => m.bindNightCine()).catch(() => 0);
    try { dir ||= await (await import('./tt-night-director.js')).createDirector(c.scene, { root: c.root, ui: hud, closeSheet: c.closeSheet }); await dir.start(); c.onChange?.(true); }
    catch (e) { console.warn('Đêm định mệnh không khởi tạo được', e); hud.show(false); }
  })();
  try { await busy; } finally { busy = null; }
}
export function stopNight() { dispatchEvent(new Event('tt-cine-clear')); dir?.stop(); hud?.show(false); document.documentElement.classList.remove('tt-night-on'); ctx?.onChange?.(false); }
export const altView = () => dir?.altView() ?? null;
export const enterZone = (id) => (dir ? dir.enterZone(id) : Promise.resolve(false));
export const floodData = () => dir?.flood || null;
