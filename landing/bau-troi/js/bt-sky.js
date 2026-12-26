// Bầu trời theo độ cao và ngày/đêm: màu nền CSS (--bt-top/--bt-bot) từ trời xanh → xanh thẫm → gần đen ở 11 km, sương mù cùng màu chân trời, ánh sáng, mặt trời/trăng, sao.
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { posOf, skyColors, rgb, sm } from './bt-zones.js';

export const dotTex = (THREE) => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
};
export function createSky(THREE, scene, quality, tex) {
  const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x4a5a40, 1), sun = new THREE.DirectionalLight(0xfff4d6, 1.3), moon = new THREE.DirectionalLight(0x9fb8ff, 0);
  sun.position.set(-6, 10, 8); moon.position.set(6, 9, 6); scene.add(hemi, sun, moon);
  const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xfff0c0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  orb.scale.setScalar(60); orb.position.set(-70, 40, -220); scene.add(orb);
  const N = quality.mobile ? 240 : 520, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, e = Math.acos(Math.random() * 0.95 + 0.04), r = 420; pos.set([r * Math.sin(e) * Math.cos(a), r * Math.cos(e) * 0.8 + 20,
    -r * Math.sin(e) * Math.sin(a) - 40], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  stars.frustumCulled = false; scene.add(stars);
  scene.fog = new THREE.Fog(0xcfe9f8, 30, 300);
  const out = { top: [0, 0, 0], bottom: [0, 0, 0], p: 0, night: false };
  return {
    out, hemi, sun,
    look(h, night) {
      const p = posOf(h), { top, bottom } = skyColors(p, night), light = document.documentElement.dataset.kpTheme === 'light' ? 1 : 0.92, st = document.body.style;
      Object.assign(out, { top, bottom, p, night });
      st.setProperty('--bt-top', rgb(top)); st.setProperty('--bt-bot', rgb(bottom)); st.backgroundColor = rgb(top);
      scene.fog.color.set(rgb(bottom)); scene.fog.near = 25 + 40 * p; scene.fog.far = 230 + 190 * p;
      hemi.color.set(night ? 0x7090c8 : 0xeaf4ff); hemi.groundColor.set(night ? 0x0a1220 : 0x5a6a48);
      hemi.intensity = night ? 0.95 : (0.95 + 0.25 * p) * light; sun.intensity = night ? 0 : (1.1 + 0.5 * p) * light; moon.intensity = night ? 1.1 : 0;
      orb.material.color.set(night ? 0xcfd8ff : 0xfff0c0); orb.material.opacity = night ? 0.7 : 0.9 - 0.3 * p; orb.scale.setScalar(night ? 36 : 60);
      stars.material.opacity = night ? 1 : 0.9 * sm(0.72, 1, p);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', rgb(top));
    },
    follow(camera) { stars.position.copy(camera.position); orb.position.set(camera.position.x - 70, camera.position.y + 40, camera.position.z - 220); },
    reduce: () => S.reduceMotion
  };
}
