// Mảng mây mỏng mềm lướt qua quanh con vật: bay từ phía trước ra sau, né giữa khung nên không bao giờ đâm vào chủ thể.
import * as THREE from '../../../kham-pha/engine/lib/three.module.min.js';

function puff() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  for (let i = 0; i < 46; i++) {
    const px = 50 + Math.random() * 156, py = 46 + Math.random() * 36, r = 18 + Math.random() * 34, g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function createWisps(scene, camera) {
  const maps = [puff(), puff()], group = new THREE.Group(), items = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.SpriteMaterial({ map: maps[i % 2], transparent: true, depthWrite: false, fog: false, opacity: 0 }), s = new THREE.Sprite(m);
    s.renderOrder = 5; group.add(s); items.push({ s, u: i / 6, side: i % 2 ? 1 : -1, v: (i % 3) - 1, k: 1 + (i % 3) * 0.3 });
  }
  group.visible = false; scene.add(group);
  return {
    show(on, night, high) {
      group.visible = on;
      for (const it of items) { it.s.material.color.set(night ? 0x5a6a96 : high ? 0xffffff : 0xffe9d2); it.alpha = night ? 0.3 : high ? 0.55 : 0.34; }
    },
    // d = khoảng cách máy → con vật; speed = vòng mây mỗi giây
    update(dt, d, speed) {
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      group.position.copy(camera.position); group.quaternion.copy(camera.quaternion);
      for (const it of items) {
        it.u = (it.u + dt * speed * it.k) % 1;
        // phần lớn lướt phía sau con vật; chỉ một mảng nhỏ đi qua trước, sát mép dưới
        const front = it === items[0], z = d * (front ? 1.1 - 0.7 * it.u : 3.6 - 2.2 * it.u), hh = tan * z, hw = hh * camera.aspect;
        it.s.position.set(it.side * hw * (0.35 + 1.1 * it.u), hh * (front ? -0.85 : it.v * 0.55 - 0.35 - it.u * 0.3), -z);
        it.s.scale.set(d * (front ? 0.9 : 1.7), d * (front ? 0.36 : 0.66), 1);
        it.s.material.opacity = it.alpha * Math.min(1, it.u * 5) * Math.min(1, (1 - it.u) * 4) * (front ? 0.5 : 0.8);
      }
    }
  };
}
