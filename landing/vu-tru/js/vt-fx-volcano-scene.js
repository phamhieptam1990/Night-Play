// Cảnh 3D một núi lửa đang phun (MÔ PHỎNG): bầu trời đêm có sao + ánh đỏ hắt lên mây, nón núi + dung nham, cột tro, bom dung nham, sét núi lửa, đứng ở khoảng cách an toàn, xoay/zoom được.
import * as THREE from 'three';
import { createView, bindOrbit, orbitPlace, reduce } from './vt-fx-view.js';
import { shapeOf, buildTerrainGeometry, terrainMaterial, waterMaterial } from './vt-fx-volcano-terrain.js';
import { createEruption } from './vt-fx-volcano-gl.js';
import { createRumble } from './vt-fx-volcano-audio.js';
import { getLevel } from './vt-quality.js';

// kiểu phun: fount = tia dung nham (0..1), fv tốc độ, ph độ cao cột tro, plume mật độ tro, spread độ phình, umb mũ nấm, bolts sét, flows {n,len,w}, lava độ sáng dòng chảy
const STYLES = {
  fountain: { fount: 1, fv: 14, cone: 0.42, plume: 0.45, ph: 24, spread: 3.2, bolts: 0, flows: { n: 4, len: 0.55, w: 0.55 }, lava: 1 },
  effusive: { fount: 0.6, fv: 8, cone: 0.7, plume: 0.18, ph: 11, spread: 2.2, bolts: 0, flows: { n: 8, len: 0.85, w: 0.8 }, lava: 1.15 },
  plinian: { fount: 0.3, fv: 9, cone: 0.9, plume: 1, ph: 58, spread: 4.5, umb: 1, bolts: 1, flows: { n: 2, len: 0.35, w: 0.5 }, lava: 0.7 },
  ash: { fount: 0.15, fv: 7, cone: 0.9, plume: 0.9, ph: 40, spread: 4, bolts: 0.8, flows: { n: 1, len: 0.3, w: 0.4 }, lava: 0.5 },
  vulcanian: { fount: 0.55, fv: 11, cone: 0.8, plume: 0.7, ph: 32, spread: 3.6, bolts: 0.5, flows: { n: 3, len: 0.5, w: 0.5 }, lava: 0.85 }
};
const SKY_VS = `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position.z = gl_Position.w; }`;
const SKY_FS = `uniform float uT, uGlow; uniform vec3 uGdir; varying vec3 vD;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return n(p) * 0.5 + n(p * 2.1) * 0.3 + n(p * 4.3) * 0.2; }
void main(){ vec3 d = normalize(vD); float up = max(d.y, 0.0); vec3 c = mix(vec3(0.05, 0.04, 0.07), vec3(0.004, 0.007, 0.02), pow(up, 0.5)); vec2 q = d.xz / (d.y + 0.35);
  float st = step(0.9972, h(floor(d.xz / (d.y + 0.6) * 120.0))) * smoothstep(0.1, 0.4, d.y); c += vec3(0.8, 0.85, 1.0) * st * 0.8;
    float cl = smoothstep(0.42, 0.78, fbm(q * 1.3 + vec2(uT * 0.004, 0.0))) * smoothstep(0.02, 0.2, d.y);
  float ang = acos(clamp(dot(d, uGdir), -1.0, 1.0)); float lit = exp(-ang * 1.6) * uGlow; c += vec3(1.0, 0.3, 0.08) * lit * (0.07 + 0.75 * cl) * 0.8;
    c += vec3(0.05, 0.055, 0.085) * cl * (1.0 - uGlow * 0.3); gl_FragColor = vec4(c, 1.0); }`;

export function createVolcanoScene(ctx, v) {
  const s = shapeOf(v), st = STYLES[v.style] || STYLES.vulcanian, tier = Math.max(0, Math.min(3, getLevel())), seed = (v.gvp % 97) + 1, view = createView(ctx, 55, 0.2, 2000),
    scene = view.scene;
  const { geometry, craterY, hf } = buildTerrainGeometry(THREE, s, st.flows, seed), crater = new THREE.Vector3(0, craterY, 0);
  const U = { uT: { value: 0 }, uGlow: { value: 1 }, uLava: { value: st.lava }, uSnow: { value: s.snow ? 1 : 0 }, uH: { value: s.H }, uFog: { value: 0.0095 }, uCr: { value: crater },
    uCam: { value: new THREE.Vector3() }, uFogCol: { value: new THREE.Color(0.035, 0.03, 0.05) } };
  const terrain = new THREE.Mesh(geometry, terrainMaterial(THREE, U)); terrain.frustumCulled = false; scene.add(terrain);
  let water = null; if (s.sea) { water = new THREE.Mesh(new THREE.CircleGeometry(400, 64).rotateX(-Math.PI / 2), waterMaterial(THREE, U)); water.frustumCulled = false; scene.add(water); }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, uniforms: { uT: U.uT, uGlow: U.uGlow,
    uGdir: { value: new THREE.Vector3(0, 0.4, -1) } }, side: THREE.BackSide, depthWrite: false, depthTest: false }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  const lake = new THREE.Mesh(new THREE.CircleGeometry(s.cr * (v.style === 'effusive' ? 0.95 : 0.8), 32).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uP: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uT, uP; varying vec2 vU; void main(){ float r = length(vU) * 0.35; float f = 0.75 + 0.25 * sin(vU.x * 3.0 + uT * 2.0) * sin(vU.y * 2.6 - uT * 1.7); gl_FragColor = vec4(vec3(1.9, 0.65, 0.12) * f * uP, 1.0); }' }));
  lake.position.copy(crater).setY(craterY + 0.04); scene.add(lake);
  const er = createEruption(THREE, { style: { ...st, ph: st.ph }, tier, crater: new THREE.Vector3(0, craterY + 0.3, 0), windX: 0.45 }); scene.add(er.group);
  const aud = createRumble(), top = craterY + st.ph * 0.3, orb = { yaw: 0.35, pitch: s.shield || s.cal ? 0.2 : 0.08, dist: 0, minD: 14, maxD: 160, user: false }, tgt = new THREE.Vector3(0,
    (craterY + st.ph * 0.3) * 0.62, 0), off = bindOrbit(ctx.canvas, orb), glowDir = new THREE.Vector3();
  const portrait = () => ctx.R.size.w / ctx.R.size.h < 0.85, baseD = () => (22 + st.ph * (s.shield || s.cal ? 0.3 : 0.5) + s.H * 0.9) * (portrait() ? 1.3 : 1); orb.dist = baseD();
    let t = 0, flash = 0;
  return {
    view, shape: s, style: st,
    update(dt) {
      const red = reduce(); t += dt; U.uT.value = t;
        const power = v.style === 'effusive' || v.style === 'plinian' ? 0.88 + 0.12 * Math.sin(t * 0.5) : 0.62 + 0.38 * Math.sin(t * 0.36 + 1.2) * Math.abs(Math.sin(t * 0.13));
      const p = Math.max(0.15, power); view.camera.fov = portrait() ? 66 : 52; if (!orb.user && !red) orb.yaw += dt * 0.018;
      orbitPlace(view.camera, orb, tgt); U.uCam.value.copy(view.camera.position); view.camera.aspect = ctx.R.size.w / ctx.R.size.h; view.camera.updateProjectionMatrix();
      flash = er.update(dt, view.camera, ctx.R.size, red, p); U.uGlow.value = (0.55 + 0.6 * p) * (1 + flash * 0.6); lake.material.uniforms.uP.value = 0.7 + 0.3 * p;
      glowDir.copy(crater).sub(view.camera.position).normalize(); glowDir.y += 0.15; sky.material.uniforms.uGdir.value.copy(glowDir).normalize(); sky.position.copy(view.camera.position);
        aud.update(dt, p);
    },
    render: () => view.render(), craterPos: crater, groundAt: hf,
    dispose() { off(); aud.dispose(); er.dispose(); view.dispose(); }
  };
}
export const eruptionStyles = STYLES;
