// Đêm định mệnh: vật thể ngoài tàu. Tảng băng (tt-iceberg.js) trượt dọc mạn phải rồi bị bỏ lại phía sau; vài tảng băng xa ở chân trời; tàu Carpathia dựng thủ tục tới lúc rạng sáng.
// Toạ độ thế giới: tàu Titanic đứng yên ở gốc (mũi +x, mạn phải +z); tàu chạy bao nhiêu thì tảng băng lùi lại bấy nhiêu.
import * as THREE from 'three';
import { glowTexture } from './tt-tex.js';

export const V_MIN = 678;                                    // 22 hải lý ≈ 11,3 m/s ≈ 678 m/phút (facts.json: speed-collision)
const T_HIT = 1420, TAU = 1.1, BERG = { x: 70, z: 44 };
export const shipDist = (T) => (T <= T_HIT ? V_MIN * (T - T_HIT) : V_MIN * TAU * (1 - Math.exp(-(T - T_HIT) / TAU)));   // quãng đường tàu đi so với lúc va chạm (m)
export const speedRatio = (T) => (T <= T_HIT ? 1 : Math.exp(-(T - T_HIT) / TAU));
const M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0.05, ...o });

function carpathia(mobile) {
  const g = new THREE.Group(), L = 160, W = 19, glow = glowTexture(), dark = M('#14161c'), red = M('#a02a22'), white = M('#d8d6cc', { emissive: '#ffb060', emissiveIntensity: 0.05 });
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, 0); sh.lineTo(L / 2 - 26, 0); sh.quadraticCurveTo(L / 2, 0, L / 2 + 6, 7.5); sh.lineTo(-L / 2, 7.5); sh.lineTo(-L / 2, 0);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }), dark); hull.position.z = -W / 2; hull.position.y = -3; g.add(hull);
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  box(L * 0.55, 3.2, W - 3, -8, 8.2, 0, white); box(L * 0.32, 3, W - 6, -10, 11.3, 0, white); box(L * 0.14, 3, W - 9, -10, 14.3, 0, white);
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 17, 16), red); fun.position.set(-12, 24, 0); g.add(fun);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 3.6, 16), dark); top.position.set(-12, 33, 0); g.add(top);
  [[38, 30], [-58, 26]].forEach(([x, h]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, h, 6), M('#7a6240')); m.position.set(x, 7 + h / 2, 0); g.add(m); });
  const pos = []; for (let x = -62; x <= 44; x += 4) { [-1, 1].forEach((s) => pos.push(x, 9.2, s * (W / 2 - 1.2))); pos.push(x, 12.4, (x % 8 ? 1 : -1) * (W / 2 - 3.6)); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const pm = new THREE.PointsMaterial({ map: glow, color: '#ffb35c', size: mobile ? 3.4 : 3, sizeAttenuation: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  g.add(new THREE.Points(pg, pm));
  const lamp = (x, y, z, c, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp); };
  lamp(38, 36, 0, '#fff4d8', 9); lamp(L / 2 - 20, 12, W / 2 - 2, '#3dff7a', 6); lamp(L / 2 - 20, 12, -W / 2 + 2, '#ff3b2f', 6);
  g.userData.pm = pm; return g;
}
export function createWorld(app) {
  const mobile = app.q.mobile, root = new THREE.Group(); root.name = 'tt-night-world'; app.scene.add(root);
  let berg = null, extras = [], carp = null, loading = false;
  async function load() {
    if (loading) return; loading = true;
    const { createIceberg } = await import('./tt-iceberg.js'), d = mobile ? 9 : 14;
    berg = createIceberg(THREE, { detail: d, height: 24, width: 100, seed: 3.7 }); berg.userData.setLight?.(0.7); root.add(berg);
    [[-1100, -700, 70, 16, 5.2], [-520, 1050, 120, 24, 8.8], [900, -1500, 90, 18, 2.1], [-1800, 300, 150, 28, 6.4]].forEach(([x, z, w, h, sd]) => {
      const b = createIceberg(THREE, { detail: mobile ? 7 : 10, height: h, width: w, seed: sd }); b.position.set(x, 0, z); b.rotation.y = sd; b.userData.setLight?.(0.22); root.add(b); extras.push(b);
    });
    carp = carpathia(mobile); carp.visible = false; root.add(carp);
  }
  const time = { t: 0 };
  return {
    load, root, carp: () => carp,
    update(T, ts, dist) {
      if (!berg) return; time.t = ts;
      const bx = BERG.x - shipDist(T), near = bx < 2600 && bx > -2600; berg.visible = near;
      if (near) { berg.position.set(bx, 0, BERG.z); berg.userData.tick?.(ts); }
      extras.forEach((e) => { e.visible = T >= 1419; e.userData.tick?.(ts); });
      const a = Math.min(1, Math.max(0, (T - 1640) / 40));                            // Carpathia tiến vào từ phía đông nam, tới gần lúc ~04:00
      carp.visible = T >= 1600;
      if (carp.visible) {
        const k = Math.min(1, (T - 1600) / 80), z = T < 1680 ? 420 + 1400 * (1 - k) ** 2 : 420 - 150 * Math.min(1, (T - 1680) / 150);
        carp.position.set(-80 - 120 * (1 - k), -1, z); carp.rotation.y = Math.PI / 2 + 0.15 * (1 - k); carp.userData.pm.opacity = 0.95 - 0.55 * a;
      }
    },
    reset() { root.visible = false; }, show() { root.visible = true; }, berg: () => berg,
    dispose() { app.scene.remove(root); root.traverse((o) => { o.geometry?.dispose?.(); }); }
  };
}
