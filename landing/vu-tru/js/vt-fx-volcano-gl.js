// Hạt phun trào (GPU): bom/tia dung nham bắn đạn đạo (cộng sáng), cột tro cuộn bốc cao + mũ nấm (thường), sét núi lửa nhẹ (đoạn gấp khúc, thưa, tắt khi Giảm chuyển động).
// Vị trí hạt tính trong shader theo thời gian; CPU chỉ đặt tham số. Số hạt theo bậc chất lượng (Thấp <= 1500 tổng). Đơn vị cảnh: 1 = 100 m (mô phỏng, tỉ lệ không thật).
const ASH_N = [700, 1100, 1700, 2400], BOMB_N = [380, 600, 900, 1300];
const SCALE = 'uniform float uT, uScale;';
const ASH_VS = `${SCALE} attribute vec4 aR; uniform vec3 uCr; uniform float uPH, uSpread, uUmb, uWindX, uPow; varying float vU, vSz, vRot;
void main(){ float life = 16.0; float u = fract(aR.x + uT / life); float h = uPH * pow(u, 0.72) * (0.55 + 0.45 * uPow);
  float rad = (0.5 + u * uSpread * (0.5 + 0.9 * aR.z)) * (0.6 + 0.4 * uPow);
  if (uUmb > 0.0) rad += max(0.0, u - 0.78) * 30.0 * uUmb * (0.6 + aR.z * 0.5); float ang = aR.y * 6.2832 + u * 5.0 * (0.4 + aR.w) + uT * 0.12;
    vec3 p = uCr + vec3(cos(ang) * rad + uWindX * u * u * 9.0, h, sin(ang) * rad);
  vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z; vU = u; vRot = aR.w * 6.28; vSz = (2.0 + u * 7.0) * (0.6 + aR.w * 0.8) * (0.4 + 0.6 * uPow);
    gl_PointSize = clamp(vSz * uScale / max(d, 1.0), 2.0, 260.0); gl_Position = projectionMatrix * mv; }`;
const ASH_FS = `uniform float uT, uGlow; varying float vU, vSz, vRot;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec2 c = gl_PointCoord - 0.5; float s = sin(vRot + uT * 0.2), co = cos(vRot + uT * 0.2); c = mat2(co, -s, s, co) * c; float r = length(c) * 2.0; if (r > 1.0) discard;
  float n = n2(c * 5.0 + vRot) * 0.6 + n2(c * 11.0 - vRot) * 0.4; float puff = smoothstep(1.0, 0.25, r + (0.5 - n) * 0.7); if (puff < 0.02) discard;
  float heat = pow(max(1.0 - vU * 0.95, 0.0), 1.8) * uGlow; vec3 ash = mix(vec3(0.12, 0.105, 0.115), vec3(0.24, 0.24, 0.29), smoothstep(0.1, 0.9, vU) * (0.55 + 0.45 * n));
    vec3 col = mix(ash, vec3(1.3, 0.42, 0.12), heat * 0.85 * (1.0 - r * 0.4));
  col += vec3(0.5, 0.18, 0.06) * uGlow * 0.25 * (1.0 - vU) * (1.0 - r); float a = puff * smoothstep(0.0, 0.05, vU) * (1.0 - smoothstep(0.72, 1.0, vU)) * 0.62; gl_FragColor = vec4(col, a);
    }`;
const BOMB_VS = `${SCALE} attribute vec4 aR; uniform vec3 uCr; uniform float uFV, uFH, uCone; varying float vA, vC;
void main(){ float life = 3.4; float rate = 1.0; float t = fract(aR.x + uT * 0.31 * (0.6 + 0.8 * aR.y)) * life; float sp = uFV * (0.45 + 0.55 * aR.y);
  float th = aR.z * aR.z * uCone, ph = aR.w * 6.2832;
  vec3 v = vec3(sin(th) * cos(ph), cos(th), sin(th) * sin(ph)) * sp; vec3 p = uCr + v * t + vec3(0.0, -0.5 * 9.0 * t * t, 0.0); float on = step(0.001, uFH);
    vA = on * (1.0 - smoothstep(0.7, 1.0, t / life)) * smoothstep(0.0, 0.08, t); vC = t / life;
  if (p.y < 0.0) vA = 0.0; vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z; gl_PointSize = clamp((0.2 + 0.5 * aR.y * aR.y) * uScale / max(d, 1.0), 1.5, 22.0);
    gl_Position = projectionMatrix * mv; }`;
const BOMB_FS = `varying float vA, vC; void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0; float k = exp(-r * r * 3.5); if (k < 0.02 || vA < 0.01) discard; vec3 col = mix(vec3(1.7, 0.75, 0.25), vec3(0.9, 0.12, 0.02), vC); gl_FragColor = vec4(col * k, k * vA); }`;
const LINE_VS = `varying float vK; attribute float aK; void main(){ vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LINE_FS = `uniform float uOp; varying float vK; void main(){ gl_FragColor = vec4(vec3(0.7, 0.62, 1.0) * (0.7 + 0.5 * vK), uOp); }`;

export function createEruption(THREE, { style, tier = 1, crater, windX = 0.4 }) {
  const group = new THREE.Group(), cr = new THREE.Vector3().copy(crater), rnd = (n) => { const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); return a;
    };
  const U = { uT: { value: 0 }, uScale: { value: 800 } }, aU = { ...U, uCr: { value: cr }, uPH: { value: style.ph }, uSpread: { value: style.spread }, uUmb: { value: style.umb || 0 },
    uWindX: { value: windX }, uPow: { value: 1 }, uGlow: { value: 1 } };
  const bU = { ...U, uCr: { value: cr }, uFV: { value: style.fv }, uFH: { value: style.fount }, uCone: { value: style.cone || 0.5 } };
  const mkPts = (n, vs, fs, uni, add) => { const g = new THREE.BufferGeometry(); g.setAttribute('aR', new THREE.BufferAttribute(rnd(n), 4));
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: uni, transparent: true, depthWrite: false,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.frustumCulled = false; group.add(m); return m; };
  const ashN = Math.round(ASH_N[tier] * (0.5 + 0.5 * style.plume)), bombN = Math.round(BOMB_N[tier] * (0.35 + 0.65 * style.fount));
  const ash = mkPts(ashN, ASH_VS, ASH_FS, aU, false); ash.renderOrder = 20; const bombs = mkPts(bombN, BOMB_VS, BOMB_FS, bU, true); bombs.renderOrder = 21;
  // sét: 4 đường gấp khúc dùng lại
  const NB = 4, SEG = 14, lg = new THREE.BufferGeometry(), lpos = new Float32Array(NB * SEG * 6), lk = new Float32Array(NB * SEG * 2);
    lg.setAttribute('position', new THREE.BufferAttribute(lpos, 3)); lg.setAttribute('aK', new THREE.BufferAttribute(lk, 1));
  const lu = { uOp: { value: 0 } }, lines = new THREE.LineSegments(lg, new THREE.ShaderMaterial({ vertexShader: LINE_VS, fragmentShader: LINE_FS, uniforms: lu, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending })); lines.frustumCulled = false; lines.renderOrder = 22; group.add(lines);
  let bolt = -1, nextBolt = 2 + Math.random() * 3, bi = 0;
  function spawn() { const b = bi++ % NB, h0 = cr.y + style.ph * (0.25 + Math.random() * 0.4), ang = Math.random() * 6.28, r0 = 1 + Math.random() * 3;
    let x = cr.x + Math.cos(ang) * r0, y = h0, z = cr.z + Math.sin(ang) * r0; const dir = [Math.cos(ang + 0.5), -0.15 - Math.random() * 0.5, Math.sin(ang + 0.5)];
    for (let s = 0; s < SEG; s++) { const o = (b * SEG + s) * 6, nx = x + dir[0] * 0.9 + (Math.random() - 0.5) * 1.1, ny = y + dir[1] * 0.9 + (Math.random() - 0.5) * 0.9,
      nz = z + dir[2] * 0.9 + (Math.random() - 0.5) * 1.1;
      lpos.set([x, y, z, nx, ny, nz], o); lk[(b * SEG + s) * 2] = 1 - s / SEG; lk[(b * SEG + s) * 2 + 1] = 1 - (s + 1) / SEG; x = nx; y = ny; z = nz;
        } lg.attributes.position.needsUpdate = true; lg.attributes.aK.needsUpdate = true; lg.setDrawRange(b * SEG * 2, SEG * 2); }
  return {
    group, bombs, ash,
    update(dt, camera, size, reduce, power) {
      U.uT.value += reduce ? dt * 0.4 : dt; ash.material.uniforms.uT.value = bombs.material.uniforms.uT.value = U.uT.value;
        const sc = size.h * Math.min(devicePixelRatio || 1, 2) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      aU.uScale.value = bU.uScale.value = sc; aU.uPow.value = power; bU.uFH.value = style.fount * power; bU.uFV.value = style.fv * (0.7 + 0.3 * power); aU.uGlow.value = 0.5 + 0.7 * power;
      if (style.bolts > 0 && !reduce) { nextBolt -= dt; if (nextBolt < 0) { spawn(); bolt = 0; nextBolt = (2.5 + Math.random() * 4) / style.bolts; } if (bolt >= 0) { bolt += dt;
        lu.uOp.value = bolt < 0.12 ? 0.8 * (1 - bolt / 0.12) : 0; if (bolt > 0.14) { bolt = -1; lu.uOp.value = 0; } } } else lu.uOp.value = 0;
      return lu.uOp.value;
    },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); group.removeFromParent(); }
  };
}
