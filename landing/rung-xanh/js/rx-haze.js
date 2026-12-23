// Chiều sâu khí quyển: 3 lớp tán xa (bóng cây mờ dần theo khoảng cách, đứng yên theo thế giới) + 3 dải sương trôi chậm đi theo máy quay. Màu lấy từ màu nền theo tầng/ngày-đêm.
const rnd = (a, b) => a + Math.random() * (b - a);
function ridgeTex(THREE, seed) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 110; i++) {
    const row = i >= 46 ? 1 : 0, n = row ? 64 : 46, cx = (((row ? i - 46 : i) + rnd(0, 0.8)) / n) * 1024, r = rnd(26, 56),
      cy = row ? rnd(150, 200) : 100 + Math.sin(i * 0.43 + seed) * 34 + Math.sin(i * 1.9 + seed) * 16 + rnd(-10, 10),
      g = x.createRadialGradient(cx - r * 0.2, cy - r * 0.35, r * 0.1, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.6, 'rgba(190,190,190,.85)'); g.addColorStop(1, 'rgba(150,150,150,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  }
  x.fillStyle = 'rgb(130,130,130)'; x.fillRect(0, 200, 1024, 56);
  x.globalCompositeOperation = 'destination-in'; const m = x.createLinearGradient(0, 0, 0, 256); m.addColorStop(0, 'rgba(0,0,0,1)');
  m.addColorStop(0.4, 'rgba(0,0,0,1)'); m.addColorStop(0.85, 'rgba(0,0,0,0)');
  x.fillStyle = m; x.fillRect(0, 0, 1024, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function mistTex(THREE) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 64);
  return new THREE.CanvasTexture(c);
}
export function createHaze(THREE, scene, quality) {
  const ridges = [], mists = [], follow = new THREE.Group(), world = new THREE.Group(); scene.add(world, follow);
  const mk = (map, w, hh, opts) => new THREE.Mesh(new THREE.PlaneGeometry(w, hh),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, ...opts }));
  [[-46, 0], [-33, 1], [-23, 2]].slice(quality.mobile ? 1 : 0).forEach(([z, i]) => {
    const m = mk(ridgeTex(THREE, i * 2.3), 150, 38, {}); m.position.set(rnd(-6, 6), 12 + i * 3, z); m.renderOrder = -3 + i; world.add(m); ridges.push({ m, k: 0.45 + i * 0.22 });
  });
  const mt = mistTex(THREE);
  for (let i = 0; i < 3; i++) { const m = mk(mt, 90, 9 + i * 3, { blending: THREE.NormalBlending }); m.position.set(0, -3 + i * 4, -6 - i * 7); m.renderOrder = -2;
    m.userData.s = rnd(0.12, 0.3) * (i % 2 ? -1 : 1); follow.add(m); mists.push(m); }
  const c = new THREE.Color(), d = new THREE.Color(), ink = [0x1c4a26, 0x0b1830];
  return {
    follow(y) { follow.position.y = y; },
    // top/bottom = [r,g,b] của nền; p = vị trí 0..1 trên thanh; night = ban đêm
    // tầng thấp: cây gần che hết, nên lớp tán xa mờ dần về 0 khi p < 0,4
    look(top, bottom, p, night) {
      c.setRGB(bottom[0] / 255, bottom[1] / 255, bottom[2] / 255); d.setHex(ink[night ? 1 : 0]);
      ridges.forEach(({ m, k }) => {
        m.material.color.copy(c).lerp(d, 1 - k * 0.9); m.material.opacity = (night ? 0.55 : 0.85) * (1 - 0.35 * p) * 
          Math.min(1, Math.max(0, (p - 0.12) / 0.3)); });
      mists.forEach((m, i) => {
        m.material.color.copy(c).lerp(d, night ? 0.25 : 0.05); m.material.opacity = (night ? 0.16 : 0.2) + i * 0.03; });
    },
    update(dt, t) { mists.forEach((m, i) => { m.position.x = Math.sin(t * m.userData.s + i * 2) * 8; }); }
  };
}
