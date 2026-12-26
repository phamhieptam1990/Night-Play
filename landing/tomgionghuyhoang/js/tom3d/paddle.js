// Quạt nước: hai phao, trục, ba guồng cánh quay hất nước.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, patch, rng } from './shared.js';

export function makePaddle(fade) {
  const group = new THREE.Group(), rotors = [], r = rng(97);
  const std = (color, rough, metal, key) => patch(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), fade, { key, rim: 0.25, caustic: 0.2 });
  const floatM = std(0x2a2d2a, 0.6, 0.1, 'float'), steel = std(0x8c938e, 0.4, 0.8, 'steel'), blade = std(0xc9b23e, 0.45, 0.1, 'blade'), motor = std(0x9a3a1e, 0.45, 0.4, 'motor');
  const add = (geo, mat, x, y, z, parent = group) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  for (const z of [0.34, -0.34]) add(new THREE.CapsuleGeometry(0.11, 1.7, 6, 16).rotateZ(Math.PI / 2), floatM, 0, 0, z);
  add(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 10).rotateZ(Math.PI / 2), steel, 0, 0.27, 0);
  for (const x of [-0.55, 0.55]) for (const z of [0.3, -0.3]) add(new THREE.BoxGeometry(0.05, 0.3, 0.05), steel, x, 0.15, z);
  add(new THREE.BoxGeometry(0.3, 0.22, 0.34), motor, 0, 0.3, 0);
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 16).rotateZ(Math.PI / 2), steel, 0.24, 0.3, 0);
  for (const x of [-0.95, -0.36, 0.95]) {
    const w = new THREE.Group();
    w.position.set(x, 0.27, 0);
    for (let i = 0; i < 8; i++) {
      const arm = new THREE.Group();
      arm.rotation.x = (i / 8) * 6.283;
      add(new THREE.BoxGeometry(0.025, 0.36, 0.022), steel, 0, 0.18, 0, arm);
      add(new THREE.BoxGeometry(0.2, 0.13, 0.025), blade, 0, 0.36, 0.015, arm);
      w.add(arm);
    }
    group.add(w); rotors.push(w);
  }
  // nước văng
  const N = 260, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos.set([[-0.95, -0.36, 0.95][i % 3] + (r() - 0.5) * 0.22, 0, 0], i * 3); seed[i] = r(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const spray = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uFade: fade }, transparent: true, depthWrite: false,
    vertexShader: `attribute float seed; uniform float uTime; uniform vec2 uRes; varying float vA;
      void main(){ float t = fract(uTime*(1.1+seed*.5) + seed*7.);
        vec3 p = position; p.z += .25 + t*(.3+seed*.6); p.y += .04 + t*(1.1+fract(seed*13.)*1.2) - t*t*1.9; p.y = max(p.y, 0.);
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((.015+seed*.035)*uRes.y/-mv.z, 1., 18.); vA = 1.-t; }`,
    fragmentShader: `uniform float uFade; varying float vA; void main(){ float d = length(gl_PointCoord-.5)*2.; gl_FragColor = vec4(.93,.95,.84, (1.-smoothstep(.3,1.,d))*vA*.85*uFade); }`,
  }));
  spray.frustumCulled = false; spray.renderOrder = 6;
  group.add(spray);
  return { group, update(dt) { for (const [i, w] of rotors.entries()) w.rotation.x += dt * (3.6 + i * 0.01); } };
}
