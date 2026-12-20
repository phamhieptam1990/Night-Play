// Đồng bộ ranh ngày/đêm thật theo giờ UTC hiện tại: xoay vỏ Trái Đất sao cho kinh độ dưới Mặt Trời đúng (ánh sáng đã có sẵn); mây xoay theo để bóng mây khớp.
import * as THREE from 'three';
import { getLevel } from './vt-quality.js';

const D = Math.PI / 180, O = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), WP = new THREE.Vector3(), SWH = new THREE.Vector3(), PERP = new THREE.Vector3(), AX = new THREE.Vector3(),
  QW = new THREE.Quaternion(), QP = new THREE.Quaternion();
// Trục nghiêng 23,44° giữ cố định trong không gian: hướng nghiêng so với Mặt Trời đổi theo ngày để vĩ độ dưới Mặt Trời = xích vĩ thật (đông chí -23,4°, hạ chí +23,4°).
export function syncTilt(b, date = new Date()) {
  const A = window.Astronomy; if (!b.tilt || !b.holder || !A) return; b.holder.updateWorldMatrix(true, false); b.holder.getWorldPosition(WP); SWH.set(-WP.x, 0, -WP.z);
    if (SWH.lengthSq() < 1e-9) return; SWH.normalize(); PERP.crossVectors(UP, SWH);
  const v = A.GeoVector(A.Body.Sun, date, true), tau = 23.44 * D, sd = v.z / Math.hypot(v.x, v.y, v.z), cb = Math.max(-1, Math.min(1, sd / Math.sin(tau))),
    doy = (date - Date.UTC(date.getUTCFullYear(), 0, 0)) / 86400000;
  const sg = -Math.sign(Math.cos((2 * Math.PI * (doy - 80)) / 365.25)) || 1;
    AX.copy(UP).multiplyScalar(Math.cos(tau)).addScaledVector(SWH, Math.sin(tau) * cb).addScaledVector(PERP, Math.sin(tau) * Math.sqrt(1 - cb * cb) * sg).normalize();
  QW.setFromUnitVectors(UP, AX); b.tilt.parent.updateWorldMatrix(true, false); b.tilt.parent.getWorldQuaternion(QP); b.tilt.quaternion.copy(QP.invert().multiply(QW));
    // quy về hệ của nhóm cha (nhóm cha xoay theo quỹ đạo)
}
export function setCloudSpin(b, ang) {
  if (!b.clouds) return;
  if (ang == null) { b.clouds.matrixAutoUpdate = true; return; }
  b.clouds.matrixAutoUpdate = false; b.clouds.matrix.makeRotationY(ang); b.clouds.matrixWorldNeedsUpdate = true;
}
// băng tuyết theo mùa phủ lên Trái Đất (vt-fx-season-snow), chỉ từ bậc Vừa; ước lượng khí hậu (mô phỏng)
function syncSnow(b) {
  if (b._snow === undefined) { b._snow = null; if (getLevel() >= 1) import('./vt-fx-season-snow.js').then(async (m) => { b._snowMod = m;
    b._snow = await m.createSnowCover({ earth: b.mesh }, b.mesh.geometry.parameters.radius || 1); }).catch(() => {}); }
  if (!b._snow) return; b.holder.getWorldPosition(WP); SWH.set(-WP.x, -WP.y, -WP.z).normalize(); const w = b._snowMod.winterN(new Date()); b._snow.set(w, -w, SWH);
}
export function syncSun(sys, b, gain) {
  syncTilt(b); syncSnow(b); const m = b.mesh; m.updateWorldMatrix(true, false);
  const s = m.worldToLocal(O.set(0, 0, 0)).normalize(), lonNow = Math.atan2(-s.z, s.x);
  const d = new Date(), h = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600, lonReal = (12 - h) * 15 * D;
  let x = lonNow - lonReal; x = Math.atan2(Math.sin(x), Math.cos(x));
  m.rotation.y += x * (gain || 0.3); setCloudSpin(b, m.rotation.y);
}
