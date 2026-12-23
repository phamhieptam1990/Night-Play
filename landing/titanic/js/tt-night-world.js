// Đêm định mệnh: vật thể ngoài tàu. Tảng băng (tt-iceberg.js) trượt dọc mạn phải rồi bị bỏ lại phía sau; vài tảng băng xa ở chân trời; tàu Carpathia dựng thủ tục tới lúc rạng sáng.
// Toạ độ thế giới: tàu Titanic đứng yên ở gốc (mũi +x, mạn phải +z); tàu chạy bao nhiêu thì tảng băng lùi lại bấy nhiêu.
import * as THREE from 'three';
import { createCarpathia, carpPose, WL } from './tt-carpathia.js';
import { createCalifornian } from './tt-night-californian.js';
import { POV_POS } from './tt-carpathia-pov.js';

export const V_MIN = 678;                                    // 22 hải lý ≈ 11,3 m/s ≈ 678 m/phút (facts.json: speed-collision)
const T_HIT = 1420, TAU = 1.1, BERG = { x: 70, z: 44 };
export const shipDist = (T) => (T <= T_HIT ? V_MIN * (T - T_HIT) : V_MIN * TAU * (1 - Math.exp(-(T - T_HIT) / TAU)));   // quãng đường tàu đi so với lúc va chạm (m)
export const speedRatio = (T) => (T <= T_HIT ? 1 : Math.exp(-(T - T_HIT) / TAU));

export function createWorld(app) {
  const mobile = app.q.mobile, root = new THREE.Group(); root.name = 'tt-night-world'; app.scene.add(root);
  let berg = null, extras = [], carp = null, loading = false; const cal = createCalifornian(); root.add(cal.group);
  async function load() {
    if (loading) return; loading = true;
    const { createIceberg } = await import('./tt-iceberg.js'), d = mobile ? 9 : 14;
    berg = createIceberg(THREE, { detail: d, height: 24, width: 100, seed: 3.7 }); berg.userData.setLight?.(0.7); root.add(berg);
    [[-1100, -700, 70, 16, 5.2], [-520, 1050, 120, 24, 8.8], [900, -1500, 90, 18, 2.1], [-1800, 300, 150, 28, 6.4]].forEach(([x, z, w, h, sd]) => {
      const b = createIceberg(THREE, { detail: mobile ? 7 : 10, height: h, width: w, seed: sd }); b.position.set(x, 0, z); b.rotation.y = sd; b.userData.setLight?.(0.22); root.add(b); extras.push(b);
    });
    carp = createCarpathia({ mobile, tier: app.q.tier }); carp.visible = false; root.add(carp);
  }
  const time = { t: 0 }, pose = {}; let pov = null, shipWas = true;
  function setPov(k) {                                                                   // 'far': Carpathia đặt xa, ẩn Titanic; 'near': vị trí thật; null: tắt
    if (k === pov) return; if (pov === 'far' && k !== 'far') { app.ship.ship.visible = shipWas; app.smoke.object.visible = shipWas; } if (k === 'far' && pov !== 'far') shipWas = app.ship.ship.visible; pov = k;
  }
  return {
    load, root, carp: () => carp, setPov, pov: () => pov,
    update(T, ts, dist) {
      if (!berg) return; time.t = ts;
      const bx = BERG.x - shipDist(T), near = bx < 2600 && bx > -2600; berg.visible = near;
      if (near) { berg.position.set(bx, 0, BERG.z); berg.userData.tick?.(ts); }
      extras.forEach((e) => { e.visible = T >= 1419; e.userData.tick?.(ts); }); cal.update(T, ts);
      carpPose(T, pose); if (pov === 'far') { pose.visible = true; pose.x = POV_POS.x; pose.z = POV_POS.z; pose.ry = 0; app.ship.ship.visible = false; app.smoke.object.visible = false; } carp.visible = pose.visible;                                  // Carpathia tiến vào từ đông nam, dừng ngang mạn giữa băng lúc ~04:00
      if (carp.visible) {
        carp.position.set(pose.x, -WL + 0.12 * Math.sin(ts * 0.8), pose.z); carp.rotation.set(0.01 * Math.sin(ts * 0.7), pose.ry, 0.015 * Math.sin(ts * 0.6));
        carp.userData.pm.opacity = 0.95 - 0.5 * Math.min(1, Math.max(0, (T - 1690) / 60)); carp.userData.tick(ts, T, Math.hypot(pose.x, pose.z));
      }
    },
    reset() { setPov(null); root.visible = false; }, show() { root.visible = true; }, berg: () => berg,
    dispose() { app.scene.remove(root); root.traverse((o) => { o.geometry?.dispose?.(); }); }
  };
}
