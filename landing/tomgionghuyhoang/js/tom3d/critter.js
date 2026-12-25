// Ấu trùng (zoea) và tôm con (PL) tôm càng xanh. Đầu hướng +x, lưng +y.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { builder } from './geo.js';
import { U, BG_GLSL } from './shared.js';

const ORANGE = [0.9, 0.38, 0.12, 0.95], GUT = [0.52, 0.2, 0.08, 0.95], EYE = [0.015, 0.02, 0.02, 1];

/** Ấu trùng: mắt to có cuống, giáp ngắn, bụng mảnh gập khúc, chân bơi dài có lông, telson tam giác. */
export function larvaGeo(hi) {
  const b = builder(), s = hi ? 14 : 6, glass = [0.78, 0.86, 0.72, 0.30], limb = [0.82, 0.88, 0.7, 0.55];
  // vẽ nội tạng trước để nhìn xuyên qua vỏ trong
  b.tube([[0.2, 0.02, 0], [0.02, 0.01, 0], [-0.23, 0.062, 0], [-0.46, -0.03, 0]], 0.014, 0.006, GUT, (t) => [3, 0, t * 0.8], 4, 10);
  b.ball([0.2, 0.02, 0], 0.045, [0.86, 0.6, 0.16, 0.8], [0, 0, 0], 1, 0.8);
  for (const [x, y] of [[0.33, -0.03], [-0.12, -0.005], [-0.46, -0.06], [0.09, -0.06]]) b.ball([x, y, 0], 0.017, ORANGE, [3, 0, 0], 1);
  b.loft([[0.02, 0.0, 0], [0.14, 0.035, 0], [0.28, 0.04, 0], [0.4, 0.02, 0]], (t) => { const k = Math.sin(Math.PI * (0.12 + t * 0.8)); return [0.095 * k, 0.078 * k]; }, () => glass, undefined, s, hi ? 14 : 5);
  b.tube([[0.37, 0.07, 0], [0.5, 0.075, 0], [0.66, 0.05, 0]], 0.014, 0.002, limb);
  for (const z of [1, -1]) {
    b.tube([[0.34, 0.02, 0.035 * z], [0.42, 0.02, 0.085 * z]], 0.022, 0.028, glass);
    b.ball([0.445, 0.022, 0.112 * z], 0.064, EYE, [0, 0, 0], hi ? 3 : 1);
    if (hi) b.ball([0.478, 0.052, 0.155 * z], 0.008, [0.85, 0.95, 0.8, 1], [0, 0, 0], 1);
    // râu: một đôi ngắn, một đôi dài
    b.tube([[0.4, -0.01, 0.03 * z], [0.55, -0.03, 0.06 * z], [0.68, -0.08, 0.09 * z]], 0.009, 0.002, limb, (t) => [2, z, t]);
    b.tube([[0.38, -0.035, 0.035 * z], [0.5, -0.11, 0.11 * z], [0.56, -0.22, 0.19 * z]], 0.008, 0.002, limb, (t) => [2, z + 2, t]);
    // 5 đôi chân ngực, mỗi chân có nhánh bơi mang lông tơ
    for (let i = 0; i < 5; i++) {
      const x = 0.31 - i * 0.062, ph = i * 0.9 + z;
      const knee = [x + 0.02, -0.16, 0.085 * z], end = [x + 0.1 - i * 0.04, -0.3 + i * 0.012, 0.1 * z];
      b.tube([[x, -0.06, 0.035 * z], knee, end], 0.012, 0.003, limb, (t) => [1, ph, t], 4, hi ? 8 : 3);
      const ex = [x - 0.09, -0.19, 0.19 * z];
      b.tube([[x, -0.085, 0.055 * z], ex], 0.007, 0.002, limb, (t) => [1, ph + 1.5, t], 3, 3);
      if (hi) for (let k = 0; k < 5; k++) {
        const u = 0.45 + k * 0.13, q = [x - 0.09 * u, -0.085 - 0.105 * u, (0.055 + 0.135 * u) * z];
        b.tube([q, [q[0] - 0.05, q[1] - 0.015 + k * 0.008, q[2] + 0.028 * z]], 0.0022, 0.0008, [0.9, 0.95, 0.8, 0.6], () => [1, ph + 1.5, u], 3, 2);
      }
    }
  }
  // bụng mảnh, gập nhẹ ở đốt ba
  const ab = [[0.05, 0.0, 0], [-0.1, 0.04, 0], [-0.23, 0.065, 0], [-0.35, 0.03, 0], [-0.46, -0.03, 0], [-0.55, -0.085, 0]];
  b.loft(ab, (t) => { const r = (0.056 - 0.032 * t) * (1 - 0.2 * Math.pow(Math.abs(Math.sin(t * Math.PI * 6)), 8)); return [r, r * 0.82]; }, () => glass, (t) => [3, 0, t], s, hi ? 36 : 10);
  for (const z of [-0.075, -0.035, 0, 0.035, 0.075]) b.leaf([-0.55, -0.085, z * 0.3], [-0.68, -0.135, z * 1.5], [0, 0.006, 0.022], limb, () => [3, 0, 1]);
  // gan tuỵ và đốm sắc tố
  return b.build();
}

/** Tôm con (PL): dáng tôm thu nhỏ trong suốt, giáp có sọc dọc sẫm, râu dài, đôi càng thứ hai mới nhú. */
export function plGeo(hi) {
  const b = builder(), s = hi ? 16 : 6, glass = [0.74, 0.8, 0.6, 0.27], limb = [0.78, 0.78, 0.56, 0.62];
  // vẽ nội tạng trước để nhìn xuyên qua vỏ trong
  b.tube([[0.2, 0.04, 0], [-0.02, 0.015, 0], [-0.27, 0.06, 0], [-0.52, -0.05, 0]], 0.012, 0.005, GUT, (t) => [3, 0, t * 0.6], 4, 12);
  b.ball([0.2, 0.0, 0], 0.055, [0.72, 0.38, 0.06, 0.92], [0, 0, 0], 1, 0.75);
  for (const [x, y, z] of [[0.3, 0.05, 0.05], [0.14, 0.075, 0.045], [0.08, -0.02, 0.06], [-0.1, 0.07, 0.04], [-0.24, 0.02, 0.045], [-0.42, -0.02, 0.028], [0.24, -0.04, 0.055]]) for (const s of [1, -1]) b.ball([x, y, z * s], 0.0085, [0.55, 0.2, 0.03, 0.95], [0, 0, 0], 1);
  const stripe = [0.36, 0.25, 0.09, 0.62];
  const banded = (t, a) => { const v = Math.abs(Math.sin(a)); return v > 0.985 || (v > 0.55 && v < 0.62 && Math.cos(a) > 0) ? stripe : glass; };
  b.loft([[-0.02, 0.0, 0], [0.12, 0.03, 0], [0.28, 0.035, 0], [0.42, 0.025, 0]], (t) => { const k = Math.sin(Math.PI * (0.22 + t * 0.64)); return [0.096 * k, 0.07 * k]; }, banded, undefined, hi ? 24 : 8, hi ? 16 : 5);
  // chuỳ dài cong nhẹ, có răng
  b.loft([[0.38, 0.068, 0], [0.56, 0.076, 0], [0.76, 0.118, 0]], (t) => [0.033 * (1 - t) + 0.003, 0.01 * (1 - t) + 0.001], () => [0.66, 0.4, 0.12, 0.92], undefined, 6, 8);
  if (hi) for (let i = 0; i < 8; i++) { const x = 0.43 + i * 0.034; b.tube([[x, 0.098 - i * 0.0015 + Math.max(0, i - 5) * 0.008, 0], [x + 0.022, 0.118 + Math.max(0, i - 5) * 0.008, 0]], 0.005, 0.0005, stripe, undefined, 3, 2); }
  for (const z of [1, -1]) {
    b.tube([[0.36, 0.045, 0.04 * z], [0.43, 0.05, 0.082 * z]], 0.018, 0.022, glass);
    b.ball([0.448, 0.052, 0.102 * z], 0.043, EYE, [0, 0, 0], hi ? 3 : 1);
    if (hi) b.ball([0.47, 0.072, 0.13 * z], 0.006, [0.85, 0.95, 0.8, 1], [0, 0, 0], 1);
    // râu lớn dài hơn thân, vòng ra sau; hai râu nhỏ phía trước
    b.tube([[0.41, 0.0, 0.05 * z], [0.6, -0.03, 0.16 * z], [0.45, 0.01, 0.36 * z], [0.0, 0.06, 0.4 * z], [-0.55, 0.05, 0.33 * z]], 0.0065, 0.0012, limb, (t) => [2, z, t], 3, hi ? 40 : 12);
    b.tube([[0.43, 0.035, 0.03 * z], [0.62, 0.1, 0.07 * z], [0.82, 0.19, 0.1 * z]], 0.007, 0.0012, limb, (t) => [2, z + 1, t], 3, 8);
    b.tube([[0.43, 0.025, 0.03 * z], [0.62, 0.05, 0.11 * z], [0.74, 0.05, 0.2 * z]], 0.006, 0.0012, limb, (t) => [2, z + 3, t], 3, 8);
    // chân: 5 đôi, đôi thứ hai dài hơn và có kẹp nhỏ
    for (let i = 0; i < 5; i++) {
      const x = 0.34 - i * 0.07, long = i === 1, ph = i * 1.4 + z * 2;
      const knee = [x + (long ? 0.16 : 0.07 - i * 0.02), long ? -0.13 : -0.16, (0.11 + i * 0.008) * z];
      const end = [x + (long ? 0.36 : 0.09 - i * 0.045), long ? -0.2 : -0.27, (0.14 + i * 0.01) * z];
      b.tube([[x, -0.07, 0.04 * z], knee, end], long ? 0.014 : 0.011, long ? 0.009 : 0.003, limb, (t) => [1, ph, t * 0.6], 4, hi ? 10 : 4);
      if (long) for (const dy of [0.014, -0.014]) b.tube([end, [end[0] + 0.07, end[1] + dy - 0.012, end[2]]], 0.006, 0.001, [0.55, 0.45, 0.2, 0.85], () => [1, ph, 0.6], 3, 2);
    }
    for (let i = 0; i < 5; i++) {
      const x = -0.04 - i * 0.085, y = -0.035 + (i < 3 ? i * 0.012 : 0.036 - (i - 2) * 0.03);
      b.leaf([x, y - 0.035, 0.03 * z], [x - 0.075, y - 0.15, 0.06 * z], [0.022, 0, 0], limb, (t) => [1, i * 1.1, t]);
    }
  }
  const ab = [[0.02, 0.0, 0], [-0.13, 0.045, 0], [-0.27, 0.055, 0], [-0.38, 0.015, 0], [-0.47, -0.035, 0], [-0.55, -0.055, 0]];
  b.loft(ab, (t) => { const r = (0.085 - 0.055 * t) * (1 - 0.14 * Math.pow(Math.abs(Math.sin(t * Math.PI * 6)), 6)); return [r, r * 0.76]; },
    (t, a) => (Math.abs(Math.sin(t * Math.PI * 6)) < 0.16 ? [0.6, 0.45, 0.2, 0.7] : Math.cos(a) > 0.92 ? stripe : glass), (t) => [3, 0, t * 0.7], s, hi ? 48 : 12);
  // quạt đuôi xoè
  for (const [z, w, len] of [[-0.14, 0.04, 0.17], [-0.06, 0.032, 0.18], [0, 0.018, 0.2], [0.06, 0.032, 0.18], [0.14, 0.04, 0.17]]) {
    b.leaf([-0.54, -0.055, z * 0.18], [-0.54 - len, -0.075, z], [0, 0.004, w], [0.7, 0.6, 0.3, 0.55], () => [3, 0, 0.7]);
    b.ball([-0.54 - len * 0.82, -0.072, z * 0.86], 0.012, ORANGE, [3, 0, 0.7], 1, 0.5);
  }
  return b.build();
}

/** boost: đậm thêm cho con nhỏ nhìn từ xa */
export function critterMat(fade, boost = 0, tint = [0.56, 0.25, 0.13]) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uFade: fade, uBoost: { value: boost }, uTint: { value: new THREE.Vector3(...tint) } }, side: THREE.DoubleSide, transparent: true,
    vertexShader: `attribute vec4 aCol; attribute vec3 aAnim; uniform float uTime;
      varying vec4 vC; varying vec3 vN, vV; varying float vDist;
      void main(){ vec3 p = position; float id = float(gl_InstanceID);
        float k = aAnim.x, ph = aAnim.y + id*1.7, w = aAnim.z;
        if (k > .5 && k < 1.5) { p.x += sin(uTime*11. + ph)*w*.05; p.y += cos(uTime*11. + ph)*w*.015; }
        else if (k > 1.5 && k < 2.5) { p.y += sin(uTime*2.1 + ph - w*3.)*w*.05; p.z += cos(uTime*1.6 + ph - w*2.)*w*.04; }
        else if (k > 2.5) { p.y += sin(uTime*2.6 + id - w*2.)*w*w*.035; }
        vec3 n = normal;
        #ifdef USE_INSTANCING
          p = (instanceMatrix*vec4(p,1.)).xyz; n = mat3(instanceMatrix)*n;
        #endif
        vec4 mv = modelViewMatrix*vec4(p,1.); vN = normalize(normalMatrix*n); vV = -mv.xyz; vC = aCol; vDist = -mv.z;
        gl_Position = projectionMatrix*mv; }`,
    fragmentShader: BG_GLSL + `uniform float uFade, uFogNear, uFogFar, uBoost; uniform vec3 uTint; varying vec4 vC; varying vec3 vN, vV; varying float vDist;
      void main(){ vec3 n = normalize(vN), v = normalize(vV); if (dot(n,v) < 0.) n = -n;
        float fr = pow(1. - clamp(dot(n,v),0.,1.), 2.2);
        vec3 l = normalize(vec3(-.5,.8,.35));
        float dif = max(dot(n,l),0.);
        float solid = step(.99, vC.a);
        vec3 c = vC.rgb*(.42 + .72*dif);
        c += vec3(1.,.95,.7)*pow(max(dot(n, normalize(l+v)),0.), 48.)*.85;
        c += mix(uGlassLo, uGlassHi, clamp(n.y*.5+.5,0.,1.)) * fr * mix(.75,.18,solid);
        float a = clamp(vC.a*(1.+uBoost) + fr*.55, 0., 1.);
        c = mix(c, uTint*(.75 + .55*dif) + fr*.25, min(uBoost,1.)*(1.-solid)*.82);
        vec2 suv = gl_FragCoord.xy/uRes;
        float fog = smoothstep(uFogNear, uFogFar, vDist) * step(suv.y, uLine);
        c = mix(c, backCol(suv), fog);
        gl_FragColor = vec4(c, a*uFade); }`,
  });
}
