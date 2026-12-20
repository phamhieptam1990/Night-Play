// Lớp thời tiết GPU dùng được trong mọi cảnh có THREE.Scene + camera (360°, đi bộ, cảnh hiện tượng): tuyết (bông xoay), mưa (vệt), giông (chớp NHẸ), sương mù, tuyết đọng + gợn mưa trên nền.
// Hạt ở "hộp" quanh máy quay, vị trí tính hoàn toàn trong shader (không cập nhật CPU). Số hạt theo bậc chất lượng (Thấp <= 1500). set() chuyển mượt; dispose() giải phóng.
const SNOW_N = [1500, 2800, 4500, 6500], RAIN_N = [1200, 2200, 3600, 5000], BOX = [20, 13, 20];
const COMMON = `attribute vec4 aS; uniform float uT, uScale, uAlpha; uniform vec3 uCam, uBox; uniform vec2 uWind;`;
const SNOW_VS = `${COMMON} uniform float uSize; varying float vP, vA;
void main(){ float sp = 0.3 + 0.7 * fract(aS.w * 7.31); vec3 p = aS.xyz; p.y = fract(p.y - uT * sp * 0.85 / uBox.y); p.x = fract(p.x + uT * uWind.x * 0.02 / uBox.x * 8.0);
  p.z = fract(p.z + uT * uWind.y * 0.02 / uBox.z * 8.0);
  vec3 w = (p - 0.5) * uBox; w.x += sin(uT * 1.3 + aS.w * 40.0) * 0.35; w.z += cos(uT * 1.1 + aS.w * 31.0) * 0.3; vec4 mv = viewMatrix * vec4(uCam + w, 1.0); float d = -mv.z;
  vA = uAlpha * smoothstep(0.35, 1.6, d) * (1.0 - smoothstep(7.0, 10.5, d)); vP = aS.w * 6.2832; gl_PointSize = clamp(uSize * (0.45 + aS.w) * uScale / max(d, 0.4), 2.5, 44.0);
    gl_Position = projectionMatrix * mv; }`;
const SNOW_FS = `uniform float uT, uTint; varying float vP, vA;
void main(){ vec2 c = gl_PointCoord - 0.5; float s = sin(vP + uT * 0.7), co = cos(vP + uT * 0.7); c = mat2(co, -s, s, co) * c; float r = length(c) * 2.0, a = atan(c.y, c.x);
  float arms = pow(abs(cos(a * 3.0)), 10.0) * smoothstep(1.0, 0.12, r), core = smoothstep(0.42, 0.0, r); float k = max(arms * 0.95, core * 0.95); if (k < 0.02) discard;
  gl_FragColor = vec4(vec3(0.93, 0.96, 1.0) * uTint, k * vA); }`;
const RAIN_VS = `${COMMON} attribute float aE; uniform float uLen; varying float vA;
void main(){ float sp = 11.0 + 8.0 * fract(aS.w * 5.7); vec3 p = aS.xyz; p.y = fract(p.y - uT * sp / uBox.y); p.x = fract(p.x + uT * uWind.x * 0.02 / uBox.x * 8.0);
  p.z = fract(p.z + uT * uWind.y * 0.02 / uBox.z * 8.0);
  vec3 w = (p - 0.5) * uBox, dir = normalize(vec3(uWind.x * 0.03, -1.0, uWind.y * 0.03)); w -= dir * aE * uLen * (0.6 + 0.8 * aS.w); vec4 mv = viewMatrix * vec4(uCam + w, 1.0);
    float d = -mv.z;
  vA = uAlpha * (1.0 - aE * 0.85) * smoothstep(0.4, 2.0, d) * (1.0 - smoothstep(8.0, 11.0, d)); gl_Position = projectionMatrix * mv; }`;
const RAIN_FS = `uniform float uTint; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.72, 0.8, 0.95) * uTint, vA); }`;
const VEIL_VS = `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const VEIL_FS = `uniform vec3 uCol; uniform float uFog, uFlash; varying vec3 vD;
void main(){ float hz = 1.0 - abs(vD.y); float a = uFog * (0.3 + 0.7 * hz * hz); vec3 c = mix(uCol, vec3(0.85, 0.9, 1.0), uFlash); a = clamp(a + uFlash * 0.2, 0.0, 0.88);
  gl_FragColor = vec4(c, a); }`;
const GROUND_VS = `varying vec2 vXZ; void main(){ vXZ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const GROUND_FS = `uniform float uCover, uRain, uT, uTint; varying vec2 vXZ;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float r = length(vXZ); float edge = 1.0 - smoothstep(16.0, 48.0, r); float cv = uCover * (0.7 + 0.3 * n(vXZ * 0.9)) * edge; vec3 col = vec3(0.9, 0.94, 1.0) * uTint;
  float a = cv * 0.95;
  if (uRain > 0.01) { vec2 g = vXZ * 1.6; vec2 id = floor(g); float ph = h(id), t = fract(uT * 0.9 + ph), rad = t * 0.45;
    float d = length(fract(g) - 0.5 - (vec2(h(id + 3.1), h(id + 7.7)) - 0.5) * 0.4);
    float ring = smoothstep(0.045, 0.0, abs(d - rad)) * (1.0 - t) * step(ph, uRain * 0.8); col = mix(col, vec3(0.75, 0.82, 0.95) * uTint, 0.0);
      a = max(a, ring * 0.35 * edge * (1.0 - smoothstep(6.0, 16.0, r) * 0.7)); if (cv < 0.1) col = vec3(0.7, 0.78, 0.9) * uTint; }
  gl_FragColor = vec4(col, a); }`;

export function createWeather(THREE, { tier = 1, ground = false, camH = 1.7 } = {}) {
  const group = new THREE.Group(), U = { uT: { value: 0 }, uScale: { value: 800 }, uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(...BOX) },
    uWind: { value: new THREE.Vector2(0.3, 0.1) } };
  const mk = (extra) => ({ ...U, ...extra }), uSnow = mk({ uAlpha: { value: 0 }, uSize: { value: 0.1 }, uTint: { value: 1 } }), uRain = mk({ uAlpha: { value: 0 }, uLen: { value: 0.6 },
    uTint: { value: 1 } });
  const veilU = { uCol: { value: new THREE.Color(0.7, 0.75, 0.8) }, uFog: { value: 0 }, uFlash: { value: 0 } }, gU = { uCover: { value: 0 }, uRain: { value: 0 }, uT: U.uT,
    uTint: { value: 1 } };
  let snow = null, rain = null, snowN = 0, rainN = 0, cur = { kind: 'clear', k: 0, day: true, wind: 0 }, s = { snow: 0, rain: 0, fog: 0, flash: 0 }, cover = 0,
    nextBolt = 5 + Math.random() * 5, bolt = -1;
  const rnd = (n) => { const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); return a; };
  const build = (t) => {
    if (snow) { snow.geometry.dispose(); snow.material.dispose(); group.remove(snow); } if (rain) { rain.geometry.dispose(); rain.material.dispose(); group.remove(rain); }
    snowN = SNOW_N[t]; rainN = RAIN_N[t]; let g = new THREE.BufferGeometry(); g.setAttribute('aS', new THREE.BufferAttribute(rnd(snowN), 4));
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(snowN * 3), 3));
    snow = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: SNOW_VS, fragmentShader: SNOW_FS, uniforms: uSnow, transparent: true, depthWrite: false }));
      snow.frustumCulled = false; snow.renderOrder = 900; group.add(snow);
    const base = rnd(rainN), a = new Float32Array(rainN * 2 * 4), e = new Float32Array(rainN * 2); for (let i = 0; i < rainN; i++) for (let v = 0; v < 2;
      v++) { a.set(base.subarray(i * 4, i * 4 + 4), (i * 2 + v) * 4); e[i * 2 + v] = v; }
    g = new THREE.BufferGeometry(); g.setAttribute('aS', new THREE.BufferAttribute(a, 4)); g.setAttribute('aE', new THREE.BufferAttribute(e, 1));
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rainN * 6), 3));
    rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ vertexShader: RAIN_VS, fragmentShader: RAIN_FS, uniforms: uRain, transparent: true, depthWrite: false }));
      rain.frustumCulled = false; rain.renderOrder = 900; group.add(rain);
  };
  build(Math.max(0, Math.min(3, tier)));
  const veil = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.ShaderMaterial({ vertexShader: VEIL_VS, fragmentShader: VEIL_FS, uniforms: veilU, side: THREE.BackSide,
    transparent: true, depthTest: false, depthWrite: false }));
  veil.renderOrder = 1000; veil.frustumCulled = false; group.add(veil);
  let gm = null; if (ground) { gm = new THREE.Mesh(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: GROUND_VS.replace('position.xy',
    'position.xz'), fragmentShader: GROUND_FS, uniforms: gU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
    gm.position.y = -camH; gm.renderOrder = -50; gm.frustumCulled = false; group.add(gm); }
  const lerp = (a, b, k) => a + (b - a) * k;
  return {
    group, get cover() { return cover; }, get kind() { return cur.kind; },
    set(o) { cur = { ...cur, ...o }; },
    setTier(t) { build(Math.max(0, Math.min(3, t))); },
    update(dt, camera, size, reduce) {
      const k = Math.min(1, dt * 2.2), tg = { snow: cur.kind === 'snow' ? cur.k : 0, rain: cur.kind === 'rain' || cur.kind === 'storm' ? cur.k : 0,
        fog: cur.kind === 'fog' ? cur.k * 0.6 : cur.kind === 'snow' ? 0.14 + cur.k * 0.2 : cur.kind === 'storm' ? 0.34 : cur.kind === 'rain' ? 0.12 + cur.k * 0.12 : 0 };
      s.snow = lerp(s.snow, tg.snow, k); s.rain = lerp(s.rain, tg.rain, k); s.fog = lerp(s.fog, tg.fog, k); const day = cur.day ? 1 : 0, tint = cur.day ? 1 : 0.45;
      U.uT.value += reduce ? dt * 0.35 : dt; U.uCam.value.copy(camera.position); U.uWind.value.set(Math.min(1, (cur.wind || 0) / 25) * 6 + 0.4, 0.25); veil.position.copy(camera.position);
      U.uScale.value = size.h * Math.min(devicePixelRatio || 1, 2) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      uSnow.uAlpha.value = s.snow > 0.01 ? 0.92 : 0; uRain.uAlpha.value = s.rain > 0.01 ? 0.6 : 0; uSnow.uTint.value = uRain.uTint.value = gU.uTint.value = tint;
      snow.visible = s.snow > 0.02; rain.visible = s.rain > 0.02; if (snow.visible) snow.geometry.setDrawRange(0, Math.floor(snowN * (0.25 + 0.75 * s.snow)));
        if (rain.visible) rain.geometry.setDrawRange(0, Math.floor(rainN * (0.25 + 0.75 * s.rain)) * 2);
      uRain.uLen.value = 0.55 + 0.4 * s.rain;
      veilU.uFog.value = s.fog; veilU.uCol.value.setRGB(lerp(0.04, 0.7, day) , lerp(0.05, 0.75, day), lerp(0.09, 0.82, day));
        if (cur.kind === 'storm' || cur.kind === 'rain') veilU.uCol.value.multiplyScalar(0.72 + 0.28 * (1 - s.rain));
      cover = Math.max(0, Math.min(0.9, cover + dt * (s.snow > 0.05 ? 0.03 * s.snow + 0.006 : -0.05))); gU.uCover.value = cover; gU.uRain.value = s.rain;
      // chớp: tối đa ~2 xung nhẹ mỗi 4-11 giây (<3 lần/giây), biên độ nhỏ; tắt hẳn khi Giảm chuyển động
      let fl = 0; if (cur.kind === 'storm' && !reduce) { nextBolt -= dt; if (nextBolt < 0) { bolt = 0; nextBolt = 4.5 + Math.random() * 6.5; }
        if (bolt >= 0) { bolt += dt; const t = bolt; fl = (t < 0.1 ? t / 0.1 : Math.exp(-(t - 0.1) * 5)) * 0.55 + (t > 0.32 && t < 0.5 ? 0.25 : 0); if (t > 1.3) bolt = -1; } }
      s.flash = lerp(s.flash, fl, Math.min(1, dt * 14)); veilU.uFlash.value = Math.min(0.5, s.flash);
    },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); group.removeFromParent(); }
  };
}
