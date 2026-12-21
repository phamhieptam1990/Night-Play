// Tiết kiệm điện/nhiệt: trần FPS theo trạng thái. Đang thao tác/bay/điện ảnh = "active" (60, tiết kiệm pin: 30); đứng yên xem = 30 (tiết kiệm pin: 15).
// Công tắc "Tiết kiệm pin" ở Cài đặt (S.battery, lưu trong vt-set). iPad 120Hz không còn vẽ 120 khung/giây.
export const power = { battery: false, lastInput: 0 };
try { power.battery = !!JSON.parse(localStorage.getItem('vt-set') || '{}').battery; } catch (e) { /* riêng tư */ }
addEventListener('vt:settings', (e) => { power.battery = !!(e.detail && e.detail.battery); });
['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'].forEach((ev) => addEventListener(ev, () => { power.lastInput = performance.now(); }, { passive: true, capture: true }));
export const frameMs = (active) => 1000 / (active ? (power.battery ? 30 : 60) : (power.battery ? 15 : 30));
export const recentInput = (ms = 1500) => performance.now() - power.lastInput < ms;
