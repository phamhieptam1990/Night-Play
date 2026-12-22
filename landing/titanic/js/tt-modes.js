// Bộ điều phối chế độ: Đêm định mệnh / hải trình / xác tàu (lặn) / đi bộ trong tàu / mở màn không chạy chồng nhau.
// Vào chế độ nào thì gọi leaveModes('<tên>'): các chế độ còn lại dừng và dọn (đồng hồ, chip, thẻ tiêu đề, sự kiện).
import { stopNight, isOn } from './tt-night-app.js';

let voyage = null;
export const setVoyage = (v) => { voyage = v; };
export function leaveModes(keep) {
  if (keep !== 'night' && isOn()) stopNight();
  if (keep !== 'voyage' && voyage?.isRunning()) voyage.finish();
  if (keep !== 'night') voyage?.nightMode(false);
  dispatchEvent(new Event('tt-cine-clear'));
}
document.addEventListener('tt-wreck', () => leaveModes('wreck'));
