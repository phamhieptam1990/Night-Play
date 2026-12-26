// Ánh sáng và bầu không khí theo độ sâu: nắng + tia sáng (god-rays) tắt dần tới 1.000 m, sương mù, tuyết biển, hạt phát quang bừng lên dưới 1.000 m.
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { posOf, seaColors, rgb } from './dd-zones.js';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 1 = nắng đầy đủ (mặt biển), 0 = tối hẳn (từ 1.000 m trở xuống)
export const sunFactor = (d) => Math.pow(1 - sm(10, 1000, d), 1.5);
// 0..1: sinh vật phát quang bừng lên từ ~700 m, rõ hẳn sau 1.000 m
export const glowFactor = (d) => sm(650, 1250, d);
const dotTex = (THREE) => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
};
const RAY_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const RAY_FRAG = `varying vec2 vUv; uniform float uOp, uT, uPh;
void main(){ float edge = smoothstep(0.0, 0.45, vUv.x) * smoothstep(1.0, 0.55, vUv.x);
  float fall = smoothstep(0.0, 0.85, vUv.y); float sh = 0.75 + 0.25 * sin(uT * 0.6 + uPh + vUv.y * 4.0);
  gl_FragColor = vec4(0.75, 0.93, 1.0, edge * fall * sh * uOp); }`;

export function createLight(THREE, scene, quality) {
  const hemi = new THREE.HemisphereLight(0xbfe9ff, 0x0a2a4a, 1.1), sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(3, 8, 5); scene.add(hemi, sun);
  const tex = dotTex(THREE);
  // tuyết biển
  const N = quality.mobile ? 160 : 320, pts = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) pts.set([(Math.random() - 0.5) * 24, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 20 - 2], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  const snow = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.13, map: tex, transparent: true, opacity: 0.6, depthWrite: false }));
  snow.frustumCulled = false; scene.add(snow);
  // tia nắng: vài tấm phẳng nghiêng, cộng sáng
  const rays = new THREE.Group(), RN = quality.mobile ? 4 : 7, mats = [];
  for (let i = 0; i < RN; i++) {
    const m = new THREE.ShaderMaterial({ vertexShader: RAY_VERT, fragmentShader: RAY_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uOp: { value: 0 }, uT: { value: 0 }, uPh: { value: i * 1.7 } } });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2 + (i % 3) * 1.2, 34), m);
    p.position.set((i / (RN - 1) - 0.5) * 22, 4, -9 - (i % 3) * 2); p.rotation.z = -0.32 + (i % 2) * 0.1; p.frustumCulled = false; rays.add(p); mats.push(m);
  }
  scene.add(rays);
  // hạt phát quang: cộng sáng, nhấp nháy từng hạt
  const BN = quality.mobile ? 70 : 140, bp = new Float32Array(BN * 3), bc = new Float32Array(BN * 3), bph = new Float32Array(BN), bhue = [[0.2, 0.9, 1], [0.3, 1, 0.7], [0.5, 0.6, 1], [1, 0.4, 0.9]];
  for (let i = 0; i < BN; i++) { bp.set([(Math.random() - 0.5) * 22, (Math.random() - 0.5) * 12, -8 + Math.random() * 12], i * 3); bph[i] = Math.random() * 6.28; bc.set(bhue[i % 4], i * 3); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('color', new THREE.BufferAttribute(bc, 3));
  const bio = new THREE.Points(bg, new THREE.PointsMaterial({ size: 0.55, map: tex, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  bio.frustumCulled = false; scene.add(bio);
  const out = {
    hemi, sun, snow, rays, bio, tex,
    // dựng lại nền/đèn khi đổi độ sâu hoặc giao diện
    look(depth) {
      const p = posOf(depth), f = sunFactor(depth), bright = document.documentElement.dataset.kpTheme === 'light' ? 1 : 0.62;
      const { top, bottom } = seaColors(p, bright * (0.2 + 0.8 * f)), st = document.body.style;
      st.setProperty('--sea-top', rgb(top)); st.setProperty('--sea-bot', rgb(bottom)); st.backgroundColor = rgb(top);
      scene.fog = new THREE.FogExp2(new THREE.Color(rgb(bottom)), 0.02 + p * 0.03);
      hemi.intensity = 0.62 + f * 0.7; sun.intensity = 0.12 + f * 1.35;
      hemi.color.setRGB(top[0] / 255 + 0.3, top[1] / 255 + 0.3, top[2] / 255 + 0.3);
      rays.visible = f > 0.02; mats.forEach((m) => { m.uniforms.uOp.value = f * (S.reduceMotion ? 0.12 : 0.2); });
      bio.material.opacity = glowFactor(depth) * 0.9; bio.visible = bio.material.opacity > 0.01;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', rgb(top));
    },
    update(dt, t, vel) {
      const arr = g.attributes.position.array;
      for (let i = 0; i < N; i++) { arr[i * 3 + 1] += (-0.25 * (S.reduceMotion ? 0.2 : 1) + vel * 0.004) * dt * 3; if (arr[i * 3 + 1] < -7) arr[i * 3 + 1] += 14;
        else if (arr[i * 3 + 1] > 7) arr[i * 3 + 1] -= 14; }
      g.attributes.position.needsUpdate = true;
      if (rays.visible) mats.forEach((m) => { m.uniforms.uT.value = t; });
      if (bio.visible) {
        const c = bg.attributes.color.array, p = bg.attributes.position.array;
        for (let i = 0; i < BN; i++) {
          const k = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.3 + bph[i])), h = bhue[i % 4]; c[i * 3] = h[0] * k; c[i * 3 + 1] = h[1] * k; c[i * 3 + 2] = h[2] * k;
          p[i * 3 + 1] += 0.12 * dt; if (p[i * 3 + 1] > 6) p[i * 3 + 1] = -6;
        }
        bg.attributes.color.needsUpdate = true; bg.attributes.position.needsUpdate = true;
      }
    }
  };
  return out;
}
