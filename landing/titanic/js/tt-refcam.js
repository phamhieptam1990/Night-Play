// Debug chụp ảnh đối chiếu: ?walkdbg=<khu>&refcam=x,y,z,yaw,pitch,fov (toạ độ tàu, y = cao mắt, độ) đặt camera cố định; &refshot=1 ẩn HUD.
// Chỉ có tác dụng khi có walkdbg; người dùng thường không bị ảnh hưởng.
const q = new URLSearchParams(location.search), ok = q.has('walkdbg');
const parse = (str) => { const v = String(str || '').split(',').map(Number); return v.length >= 5 && v.every(Number.isFinite) ? { x: v[0], y: v[1], z: v[2], yaw: v[3] * Math.PI / 180, pitch: v[4] * Math.PI / 180, fov: v[5] || 72 } : null; };
let REFCAM = ok ? parse(q.get('refcam')) : null;
if (ok) window.__ttRef = { set: (str) => { REFCAM = parse(str); }, cam: null };   // shot-ref.js đổi góc máy không cần tải lại
if (ok && q.get('refshot') === '1') { const st = document.createElement('style'); st.textContent = '.tt-ui,.tt-narr,.tt-hud,.tt-wpad,.tt-wtop,.tt-ctx,.tt-skip,.tt-toast,.tt-hud-hint,#tt-ui *{visibility:hidden!important}'; document.head.append(st); document.documentElement.dataset.refshot = '1'; }
export function applyRefcam(cam) {
  if (ok) window.__ttRef.cam = cam;
  if (!REFCAM) return;
  if (cam.fov !== REFCAM.fov) { cam.fov = REFCAM.fov; cam.updateProjectionMatrix(); }
  cam.position.set(REFCAM.x, REFCAM.y, REFCAM.z); cam.rotation.set(REFCAM.pitch, -REFCAM.yaw - Math.PI / 2, 0);
}
