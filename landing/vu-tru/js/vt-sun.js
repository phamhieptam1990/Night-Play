// Mặt Trời: quả cầu shader sôi + nhật hoa nhiều lớp (sprite cộng sáng) + lens flare phủ màn (che bởi hành tinh theo góc, mờ dần khi ra khỏi khung).
import * as THREE from 'three';
import { SUN_VS, SUN_FS } from './shaders/vt-sun-glsl.js';
import { cfg } from './vt-quality.js';

function radial(stops, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function streaks(n = 28) { // tia nhật hoa
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(S / 2, S / 2);
  for (let i = 0; i < n; i++) { g.save(); g.rotate(i * 2.399 + Math.sin(i * 7) * 0.3); const len = S * (0.22 + 0.26 * ((i * 0.37) % 1)), w = 4 + (i % 5) * 3;
    const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(255,200,120,0.55)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, -w); g.lineTo(len, 0); g.lineTo(0, w); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function hexGhost() { // bóng ma ống kính: đĩa mềm có viền sáng
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), gr = g.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.1)'); gr.addColorStop(0.88, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const spr = (map, color, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op, toneMapped: false }));
  return s; };

export function createSun(SIZE) {
  const group = new THREE.Group(), mat = new THREE.ShaderMaterial({ vertexShader: SUN_VS, fragmentShader: SUN_FS, uniforms: { uTime: { value: 0 } }, toneMapped: false });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(SIZE, 64, 48), mat); group.add(ball);
  const glow = radial([[0, 'rgba(255,248,225,1)'], [0.16, 'rgba(255,226,160,.62)'], [0.45, 'rgba(255,196,110,.14)'], [1, 'rgba(255,160,60,0)']]);
  const layers = [[glow, 0xfff2d8, 3.0, 0.9], [glow, 0xffc47a, 4.6, 0.13], [glow, 0xff9a50, 6.2, 0.028]].map(([m, c, k, o]) => { const s = spr(m, c, o); s.userData.k = k; group.add(s); return s; });
  const rays = spr(streaks(), 0xffe8c8, 0.07); rays.userData.k = 4.2; group.add(rays);
  const rays2 = spr(streaks(18), 0xffc890, 0); rays2.userData.k = 7.5; group.add(rays2);

  // ---- lens flare phủ màn (không dùng depth query: che bằng hình học góc)
  const fScene = new THREE.Scene(), fCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), flare = new THREE.Group(); fScene.add(flare);
  const streak = spr(radial([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,215,160,.5)'], [1, 'rgba(255,170,90,0)']]), 0xa8c8ff, 0); flare.add(streak);
  const core = spr(glow, 0xffffff, 0); flare.add(core);
  const hexT = hexGhost(), ghosts = [[0.55, 0.16, 0xffa050], [0.9, 0.1, 0x80c0ff], [-0.35, 0.22, 0xff8040], [1.35, 0.3, 0x60a0ff], [-0.8, 0.12, 0xffd080]].map(([pos, sz, col]) => { const s = spr(hexT, col, 0); s.userData = { pos, sz }; flare.add(s); return s; });
  const v = new THREE.Vector3(), tmp = new THREE.Vector3();
  let vis = 0, power = 1, disc = 1, discT = 1; const sprites = [...layers, rays, rays2];
  function setDisc(k) { discT = k; }
  function applyDisc(dt) { disc += (discT - disc) * Math.min(1, dt * 2.5); ball.scale.setScalar(disc); sprites.forEach(s => s.scale.setScalar(SIZE * disc * s.userData.k)); }
  function updateFlare(camera, occluders, aspect, dt) { // occluders: [{pos: Vector3, r}]
    let target = 0; group.getWorldPosition(v); const dist = v.distanceTo(camera.position);
    tmp.copy(v).project(camera);
    if (cfg().flare && tmp.z < 1) {
      const m = Math.max(Math.abs(tmp.x), Math.abs(tmp.y)); target = 1 - Math.min(1, Math.max(0, (m - 0.7) / 0.9));
      const angS = Math.asin(Math.min(1, SIZE * disc / dist)), dir = v.clone().sub(camera.position).normalize();
      for (const o of occluders) { const d = o.pos.clone().sub(camera.position), od = d.length(); if (od > dist) continue; const sep = Math.acos(Math.min(1, dir.dot(d.normalize()))), aR = Math.asin(Math.min(1, o.r / od));
        const f = THREE.MathUtils.smoothstep(sep, aR + angS * 0.3, aR + angS * 2.2); target *= f * f; }
      target *= Math.min(1, dist / 14); // gần Mặt Trời quá thì giảm (đã có quầng thật)
    }
    vis += (target - vis) * Math.min(1, dt * 6);
    const o = vis * power, a = 1 / aspect;
    streak.material.opacity = 0.34 * o; streak.scale.set(1.5 * a, 0.014, 1); streak.position.set(tmp.x, tmp.y, 0);
    core.material.opacity = 0.42 * o; core.scale.set(0.4 * a, 0.4, 1); core.position.set(tmp.x, tmp.y, 0);
    ghosts.forEach(g => { g.position.set(-tmp.x * g.userData.pos, -tmp.y * g.userData.pos, 0); g.scale.set(g.userData.sz * a * 1.4, g.userData.sz * 1.4, 1);
      g.material.opacity = 0.14 * o * (1 - Math.min(1, Math.hypot(tmp.x, tmp.y) * 0.4)); });
    return vis;
  }
  return { group, overlay: { scene: fScene, camera: fCam }, setDisc, get disc() { return disc; }, update(t, dt = 0.016) { applyDisc(dt); mat.uniforms.uTime.value = t; rays.material.rotation = t * 0.01; rays2.material.rotation = -t * 0.008; },
    updateFlare, setFlarePower: p => { power = p; }, size: SIZE, get flareVisible() { return vis; } };
}
