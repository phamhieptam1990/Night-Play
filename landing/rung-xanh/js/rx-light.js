// Ánh sáng và không khí theo tầng + ngày/đêm: nắng, tia nắng xuyên tán (god-rays), sương mù, đom đóm (đêm), màu nền CSS (--fo-top/--fo-bot).
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { posOf, skyColors, rgb } from './rx-zones.js';
import { createHaze } from './rx-haze.js';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dotTex = (THREE) => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
};
const RAY_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const RAY_FRAG = `varying vec2 vUv; uniform float uOp, uT, uPh;
void main(){ float edge = smoothstep(0.0, 0.45, vUv.x) * smoothstep(1.0, 0.55, vUv.x);
  float fall = smoothstep(0.0, 0.8, vUv.y) * (1.0 - 0.35 * vUv.y); float sh = 0.7 + 0.3 * sin(uT * 0.5 + uPh + vUv.y * 5.0);
  gl_FragColor = vec4(1.0, 0.97, 0.78, edge * fall * sh * uOp); }`;
const FLY_COL = [[0.85, 1, 0.3], [0.7, 1, 0.4], [1, 0.95, 0.35]];

export function createLight(THREE, scene, quality) {
  const hemi = new THREE.HemisphereLight(0xdfffe0, 0x1a3a20, 1), sun = new THREE.DirectionalLight(0xfff4d6, 1.2), moon = new THREE.DirectionalLight(0x8fb0ff, 0);
  sun.position.set(-4, 14, 8); moon.position.set(5, 12, 6); scene.add(hemi, sun, moon);
  const haze = createHaze(THREE, scene, quality), tex = dotTex(THREE), follow = new THREE.Group(); scene.add(follow);   // follow = nhóm đi theo máy quay theo trục y
  // tia nắng
  const rays = new THREE.Group(), RN = quality.mobile ? 4 : 7, mats = [];
  for (let i = 0; i < RN; i++) {
    const m = new THREE.ShaderMaterial({ vertexShader: RAY_VERT, fragmentShader: RAY_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uOp: { value: 0 }, uT: { value: 0 }, uPh: { value: i * 1.9 } } });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6 + (i % 3) * 0.9, 26), m);
    p.position.set((i / (RN - 1) - 0.5) * 18, 3, -5 - (i % 3) * 2.5); p.rotation.z = -0.28 + (i % 2) * 0.1; p.frustumCulled = false; rays.add(p); mats.push(m);
  }
  follow.add(rays);
  // đom đóm: cộng sáng, nhấp nháy từng hạt, bay lượn chậm
  const N = quality.mobile ? 60 : 130, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), ph = new Float32Array(N), sp = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos.set([(Math.random() - 0.5) * 22, (Math.random() - 0.5) * 13, -9 + Math.random() * 16], i * 3); ph[i] = Math.random() * 6.28; sp[i] = 0.2 + Math.random() * 0.5; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const flies = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.42, map: tex, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  flies.frustumCulled = false; follow.add(flies);
  let night = false, p = 0;
  return {
    hemi, sun, moon, flies, tex,
    follow(y) { follow.position.y = y; haze.follow(y); },
    // dựng lại nền/đèn khi đổi độ cao, ngày/đêm hoặc giao diện
    look(h, isNight) {
      night = isNight; p = posOf(h); const st = document.body.style, { top, bottom } = skyColors(p, night), light = document.documentElement.dataset.kpTheme === 'light' ? 1 : 0.9;
      haze.look(top, bottom, p, night);
      st.setProperty('--fo-top', rgb(top)); st.setProperty('--fo-bot', rgb(bottom)); st.backgroundColor = rgb(top);
      if (!scene.fog) scene.fog = new THREE.FogExp2(0x000000, 0.04);
      scene.fog.color.set(rgb(bottom)); scene.fog.density = (0.052 - 0.044 * sm(0, 0.9, p)) * (night ? 1.1 : 1);
      const q = sm(0, 1, p);
      hemi.color.set(night ? 0x6f8fd0 : 0xdfffe0); hemi.groundColor.set(night ? 0x0a1220 : 0x1a3a20);
      hemi.intensity = night ? 1.05 : (0.95 + q * 0.4) * light; sun.intensity = night ? 0 : (0.6 + q * 0.9) * light; moon.intensity = night ? 1.2 : 0;
      const rayOp = night ? 0 : [0.13, 0.12, 0.15, 0.2, 0.07][Math.min(4, Math.floor(p * 5))] * (S.reduceMotion ? 0.6 : 1);
      rays.visible = rayOp > 0; mats.forEach((m) => { m.uniforms.uOp.value = rayOp; });
      flies.material.opacity = night ? 0.95 : 0; flies.visible = night;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', rgb(top));
    },
    update(dt, t) {
      haze.update(dt, t);
      if (rays.visible) mats.forEach((m) => { m.uniforms.uT.value = t; });
      if (!flies.visible) return;
      const c = g.attributes.color.array, a = g.attributes.position.array, k0 = S.reduceMotion ? 0.25 : 1;
      for (let i = 0; i < N; i++) {
        const k = 0.15 + 0.85 * Math.max(0, Math.sin(t * (0.9 + sp[i]) + ph[i])), h = FLY_COL[i % 3];
        c[i * 3] = h[0] * k; c[i * 3 + 1] = h[1] * k; c[i * 3 + 2] = h[2] * k;
        a[i * 3] += Math.sin(t * sp[i] + ph[i]) * 0.25 * dt * k0; a[i * 3 + 1] += Math.cos(t * sp[i] * 0.8 + ph[i]) * 0.2 * dt * k0 + 0.03 * dt;
          a[i * 3 + 2] += Math.sin(t * 0.3 + ph[i] * 2) * 0.1 * dt * k0;
        if (a[i * 3 + 1] > 7) a[i * 3 + 1] = -7;
      }
      g.attributes.color.needsUpdate = true; g.attributes.position.needsUpdate = true;
    }
  };
}
