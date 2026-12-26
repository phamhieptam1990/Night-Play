// Bay như chim: người chơi lái một loài có .glb, máy quay đi sau lưng. Người bay đứng yên ở gốc "giàn" (rig) xoay theo hướng bay; thế giới (mặt đất, mây, loài) trượt lùi
// bằng toạ độ anchor. Mỗi kiểu bay khác: cắt lớn bổ nhào rất nhanh, kền kền lượn vòng ăn luồng khí nóng, chim vỗ cánh leo bằng cách kéo lên, chim ruồi lơ lửng khi thả tay.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { modelId, displayLen, wingM } from './bt-data.js';
import { MAX_H } from './bt-zones.js';
import { createFlyUI } from './bt-fly-ui.js';
import { tiltVec } from './bt-tilt.js';

// v = tốc độ (đơn vị cảnh/giây), turn = rad/giây, climb/dive = mét độ cao mỗi giây ở độ nghiêng lớn nhất, boost = hệ số tăng tốc, therm = mét/giây thêm khi nghiêng vòng
const PARAM = { 'vo-canh': { v: 9, turn: 1.3, climb: 90, dive: 140, boost: 2, therm: 0 }, luon: { v: 7, turn: 0.9, climb: 40, dive: 110, boost: 1.6, therm: 120 },
  'bo-nhao': { v: 10, turn: 1.6, climb: 70, dive: 260, boost: 3.4, therm: 0 }, 'lo-lung': { v: 5, turn: 2.4, climb: 50, dive: 60, boost: 1.8, therm: 0 } };
const KMH = { 'vo-canh': 40, luon: 35, 'bo-nhao': 110, 'lo-lung': 15 };
const BIRD = 1.9, Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
export function createFlight(sc, { onExit }) {
  const ui = createFlyUI(document.getElementById('kp-canvas'), { onExit: () => api.stop() }), cam = sc.R.camera, rig = sc.rig, tmp = new THREE.Vector3();
  const q0 = new THREE.Quaternion().setFromAxisAngle(Y, Math.PI / 2), qp = new THREE.Quaternion(), qr = new THREE.Quaternion(), vq = new THREE.Quaternion();
  let sp = null, model = null, A = 0, psi = 0, th = 0, spd = 0, bank = 0, lastB = 0, lastT = 0, P = sc.anchor;
  const api = {
    active: false, ui,
    async start(s) {
      const id = modelId(s); if (!id) return false; model = await sc.store.ready(id); if (!model) return false;
      sp = s; A = Math.max(12, Math.min(MAX_H - 100, (+s.altitude.min + +s.altitude.max) / 2)); psi = th = bank = 0; spd = PARAM[s.flight].v * 0.6; P.x = P.z = 0; P.yaw = 0;
      model.holder.scale.setScalar(BIRD * Math.max(0.8, Math.min(1.5, displayLen(wingM(s)) / 1.6))); rig.add(model.holder); model.holder.position.set(0, 0, 0);
      sc.crowd.hold([id]); api.active = true; sc.rig.position.set(0, 0, 0); rig.rotation.y = 0; rig.add(cam); ui.show(s); lastB = A; lastT = 0;
      sc.snap(A); sc.rebuild(A); return true;
    },
    stop() {
      if (!api.active) return; api.active = false; ui.hide(); model?.holder.removeFromParent(); sc.store.unpin(modelId(sp)); sc.crowd.hold([]); sc.R.scene.add(cam); rig.rotation.y = 0;
      cam.position.set(0, 0, 14); cam.fov = 55; cam.updateProjectionMatrix(); P.x = P.z = P.yaw = 0; sc.setHeight(A, false); onExit?.(sp, A);
    },
    update(dt, t) {
      dt = Math.min(dt, 0.05); const k = PARAM[sp.flight], a = ui.axis(), tv = tiltVec(), sx = Math.max(-1, Math.min(1, a.x + (tv ? tv.x : 0))), sy = Math.max(-1, Math.min(1, a.y + (tv ? tv.y : 0)));
      const boost = ui.boost, stoop = sp.flight === 'bo-nhao' && boost;
      psi -= sx * k.turn * dt; const tt = stoop ? -1.05 : sy * 0.7; th += (tt - th) * (1 - Math.exp(-dt * 3));
      let want = k.v * (boost && !stoop ? k.boost : 1); if (stoop) want = k.v * k.boost; if (sp.flight === 'lo-lung') want = k.v * Math.hypot(sx, sy) * (boost ? k.boost : 1);
      if (th < 0) want *= 1 + -th * 0.9; spd += (want - spd) * (1 - Math.exp(-dt * 1.6));
      let dA = (th >= 0 ? th * k.climb : th * k.dive) + k.therm * Math.abs(sx) * 0.6; if (sp.flight === 'luon') dA -= 6;
      A = Math.max(8, Math.min(MAX_H, A + dA * dt)); if (A <= 8 && th < 0) th *= 0.5;
      const fwd = spd * Math.cos(th) * dt; P.x += -Math.sin(psi) * fwd; P.z += -Math.cos(psi) * fwd; P.yaw = psi; rig.position.set(P.x, 0, P.z); rig.rotation.y = psi;
      bank += ((sp.flight === 'lo-lung' ? 0 : -sx * 0.85) - bank) * (1 - Math.exp(-dt * 4));
      qp.setFromAxisAngle(Z, th); qr.setFromAxisAngle(X, bank); model.holder.quaternion.copy(q0).multiply(qp).multiply(qr); model.update(dt, t);
      cam.position.set(Math.sin(bank) * -0.6, 1.5 + th * 0.8, 5.6 + (stoop ? 0.8 : 0)); tmp.set(0, -1.3 + th * 2.4, -7); rig.localToWorld(tmp); cam.lookAt(tmp);
      const fov = 55 + (boost ? 10 : 0) + Math.min(14, Math.max(0, (spd - k.v) * 0.6)); if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * (1 - Math.exp(-dt * 4));
        cam.updateProjectionMatrix(); }
      sc.snap(A); ui.info(A, spd * (KMH[sp.flight] / k.v));
      if (Math.abs(A - lastB) > 25 && t - lastT > 0.9) { lastB = A; lastT = t; sc.rebuild(A); }
    },
    get altitude() { return A; }
  };
  return api;
}
