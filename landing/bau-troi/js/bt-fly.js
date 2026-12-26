// Bay như chim: người chơi lái một loài có mô hình, máy quay ngay sau lưng. Thế giới xoay/trôi theo hướng và tốc độ bay (bt-scene gọi env.move), con chim đứng trước máy.
// Mỗi kiểu bay khác: cắt lớn bổ nhào rất nhanh, chim lượn ăn luồng khí nóng, chim vỗ cánh leo bằng cách kéo lên, chim ruồi lơ lửng khi thả tay.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { modelId, displayLen, wingM } from './bt-data.js';
import { makeBird } from './bt-bird.js';
import { MAX_H } from './bt-zones.js';
import { createFlyUI } from './bt-fly-ui.js';
import { tiltVec } from './bt-tilt.js';

// v = tốc độ (đơn vị cảnh/giây), turn = rad/giây, climb/dive = mét độ cao mỗi giây ở độ nghiêng lớn nhất, boost = hệ số tăng tốc, therm = mét/giây thêm khi nghiêng vòng
const PARAM = { 'vo-canh': { v: 9, turn: 1.0, climb: 90, dive: 140, boost: 2, therm: 0 }, luon: { v: 7, turn: 0.7, climb: 40, dive: 110, boost: 1.6, therm: 120 },
  'bo-nhao': { v: 10, turn: 1.2, climb: 70, dive: 260, boost: 3.4, therm: 0 }, 'lo-lung': { v: 5, turn: 1.8, climb: 50, dive: 60, boost: 1.8, therm: 0 } };
const KMH = { 'vo-canh': 40, luon: 35, 'bo-nhao': 110, 'lo-lung': 15 };
const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
export function createFlight(sc, { onExit }) {
  const ui = createFlyUI(document.getElementById('kp-canvas'), { onExit: () => api.stop() }), cam = sc.R.camera;
  const q0 = new THREE.Quaternion().setFromAxisAngle(Y, Math.PI / 2), qp = new THREE.Quaternion(), qr = new THREE.Quaternion(), rig = new THREE.Group(); sc.R.scene.add(rig);
  let sp = null, bird = null, A = 0, psi = 0, th = 0, spd = 0, bank = 0, lastB = 0, lastT = 0;
  const api = {
    active: false, ui,
    async start(s) {
      const id = modelId(s); if (!id) return false; const model = await sc.store.ready(id); if (!model) return false;
      sc.crowd.clear(); sc.crowd.hold([id]); bird = makeBird(s, sc.store); if (!bird) return false;
      sp = s; A = Math.max(12, Math.min(MAX_H - 100, (+s.altitude.min + +s.altitude.max) / 2)); th = bank = 0; psi = sc.psi; spd = PARAM[s.flight].v * 0.6;
      bird.size(Math.max(0.8, Math.min(1.7, displayLen(wingM(s))))); rig.add(bird.obj); bird.obj.position.set(0, 0, 0);
      api.active = true; ui.show(s); lastB = A; lastT = 0; sc.snap(A); sc.rebuild(A); return true;
    },
    stop() {
      if (!api.active) return; api.active = false; ui.hide(); bird?.obj.removeFromParent(); sc.store.unpin(modelId(sp)); sc.crowd.hold([]);
      cam.fov = 55; cam.updateProjectionMatrix(); sc.setHeight(A, false); onExit?.(sp, A);
    },
    // trả { psi, speed, roll, tilt, fov } cho cảnh
    update(dt, t) {
      dt = Math.min(dt, 0.05); const k = PARAM[sp.flight], a = ui.axis(), tv = tiltVec(), sx = Math.max(-1, Math.min(1, a.x + (tv ? tv.x : 0))), sy = Math.max(-1, Math.min(1, a.y + (tv ? tv.y : 0)));
      const boost = ui.boost, stoop = sp.flight === 'bo-nhao' && boost;
      psi -= sx * k.turn * dt; const tt = stoop ? -1.05 : sy * 0.7; th += (tt - th) * (1 - Math.exp(-dt * 3));
      let want = k.v * (boost && !stoop ? k.boost : 1); if (stoop) want = k.v * k.boost; if (sp.flight === 'lo-lung') want = k.v * Math.hypot(sx, sy) * (boost ? k.boost : 1);
      if (th < 0) want *= 1 + -th * 0.9; spd += (want - spd) * (1 - Math.exp(-dt * 1.6));
      let dA = (th >= 0 ? th * k.climb : th * k.dive) + k.therm * Math.abs(sx) * 0.6; if (sp.flight === 'luon') dA -= 6;
      A = Math.max(8, Math.min(MAX_H, A + dA * dt)); if (A <= 8 && th < 0) th *= 0.5;
      bank += ((sp.flight === 'lo-lung' ? 0 : -sx * 0.85) - bank) * (1 - Math.exp(-dt * 4));
      const tall = cam.aspect < 1, d = tall ? 4.4 : 3.6, pitch = cam.userData.pitch || 0, down = (tall ? 0.16 : 0.2) * d;
      rig.position.set(sx * -0.25, -down * Math.cos(pitch) - d * Math.sin(pitch) + th * 0.35, 10 - d * Math.cos(pitch) + down * Math.sin(pitch));
      qp.setFromAxisAngle(Z, th); qr.setFromAxisAngle(X, bank); rig.quaternion.copy(q0).multiply(qp).multiply(qr); bird.update(dt, t);
      sc.snap(A); ui.info(A, spd * (KMH[sp.flight] / k.v));
      if (Math.abs(A - lastB) > 25 && t - lastT > 0.9) { lastB = A; lastT = t; sc.rebuild(A); }
      const fov = 55 + (boost ? 10 : 0) + Math.min(14, Math.max(0, (spd - k.v) * 0.6));
      return { psi, speed: spd, roll: -bank * 0.28, tilt: th * 0.3, fov };
    },
    get altitude() { return A; }
  };
  return api;
}
