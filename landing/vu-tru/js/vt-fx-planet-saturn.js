// Sao Thổ: bão lục giác cực Bắc (thật, Cassini): dòng xiết hình lục giác rộng ~29.000 km, quay ~10 giờ 39 phút, mắt bão xoáy ở tâm. Hình dựng minh hoạ trên bản đồ Sao Thổ.
import { fx } from './vt-fx.js';
import { THREE, createStage, litSphere, loadTex } from './vt-fx-planet-kit.js';
import { makeRing } from './vt-planet.js';

const HEX = `float colat = acos(clamp(vL.y, -1.0, 1.0)), ph = atan(vL.x, vL.z) + uT * 0.12, seg = 1.0471976, a = mod(ph, seg) - seg * 0.5; float hex = 0.26 * 0.8660254 / cos(a);
  float d = colat - hex, polar = 1.0 - smoothstep(hex - 0.006, hex + 0.016, colat); float jet = exp(-pow(d / 0.012, 2.0)); float eye = exp(-pow(colat / 0.035, 2.0));
  float sp = f3(vec3(colat * 20.0 + ph * 1.0 - uT * 0.5, ph * 4.0, uT * 0.1)); vec3 pc = mix(vec3(0.16, 0.34, 0.42), vec3(0.28, 0.5, 0.56), sp); pc = mix(pc, vec3(0.05, 0.1, 0.14), eye);
  col = mix(col, pc * (0.8 + 0.3 * f3(vL * 30.0)), polar * 0.9 * uHex); col += vec3(0.85, 0.8, 0.6) * jet * 0.55 * uHex;`;
let S = null;
fx.register('sao-tho-luc-giac', {
  group: 'planet', real: true, title: { vi: 'Bão lục giác Sao Thổ', en: 'Saturn\'s hexagon' },
  blurb: { vi: 'Ở cực Bắc Sao Thổ, một dòng xiết khổng lồ uốn thành hình lục giác đều, mỗi cạnh dài hơn 14.000 km, tồn tại ít nhất từ thập niên 1980 (Voyager) và được Cassini chụp rõ. Bên trong là một cơn bão xoáy có mắt. Hình dựng minh hoạ.', en: 'At Saturn\'s north pole a giant jet stream bends into a near-perfect hexagon, each side over 14,000 km, present since at least the 1980s (Voyager) and imaged in detail by Cassini. Inside sits a hurricane with an eye. Illustration.' },
  async enter(ctx) {
    const tex = await loadTex('img/saturn.webp'), stage = createStage(ctx, { fov: 38, dist: 3.6, minD: 1.5, maxD: 14, yaw: 0.35, pitch: 1.42, spin: 0.015, sun: [1, 0.35, 0], center: [0, 0, 0] });
    const g = new THREE.Group(); g.position.set(-400, -140, 0); stage.scene.add(g); stage.center.copy(g.position);
    const sat = litSphere(1, tex, { rim: [1, 0.9, 0.6], rimK: 0.4, amb: 0.03, decl: 'uniform float uHex;', uniforms: { uHex: { value: 1 } }, extra: HEX }); sat.U.uSun.value.set(400, 140, 0).normalize(); g.add(sat.mesh);
    const ring = makeRing(1.24, 2.27, 1, g); ring.rotation.x = Math.PI / 2; g.add(ring); S = { stage, sat, ring };
  },
  update(dt, t) { if (!S) return; S.sat.U.uT.value = t; S.stage.place(dt, t); },
  render() { return S ? S.stage.render() : false; },
  status() { return document.documentElement.lang === 'en' ? 'North pole hexagon (real, Cassini) · drag to look from other angles' : 'Lục giác cực Bắc (thật, Cassini) · kéo để nhìn từ góc khác'; },
  exit() { if (!S) return; S.sat.dispose(); S.ring.geometry.dispose(); S.ring.material.dispose(); S.stage.dispose(); S = null; }
});
