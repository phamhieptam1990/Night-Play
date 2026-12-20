// Chuỗi hạ cánh Trái Đất ngắn -> Mapillary: lao xuống điểm chạm, màn mây trắng mờ phủ dần, vào cảnh 360° rồi mây tan. Giảm chuyển động: chỉ mờ.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let veil = null;
function mk() {
  if (veil) return veil; veil = document.createElement('div'); veil.className = 'vt-mly-veil'; veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; document.body.append(veil); return veil;
}
export const veilOn = () => { mk().classList.add('vt-on'); };
export const veilOff = () => { if (veil) veil.classList.remove('vt-on'); };
export async function descend(vt, lon, lat, motion) {
  document.body.classList.add('vt-cine-on'); const E = window.__vtEarth, b = vt.sys.byId['trai-dat'];
  if (motion && E && E.lookAt) { // máy quay lao xuống điểm chạm, mây dày dần ở nửa sau
    const fly = vt.rig.to({ ...E.lookAt(lon, lat), r: b.size * 1.075, fx: 0, fy: 0, roll: 0 }, 1.7, 'io');
    await Promise.all([fly, sleep(950).then(veilOn)]); await sleep(250);
  } else { veilOn(); await sleep(motion ? 300 : 120); }
}
export function release() { veilOff(); document.body.classList.remove('vt-cine-on'); }
