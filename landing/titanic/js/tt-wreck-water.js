// Cột nước khi lặn: màu và sương theo độ sâu (ánh sáng tắt theo hàm mũ), mặt biển nhìn từ dưới, tia nắng, tuyết biển (hạt GPU trôi, sáng trong chùm đèn). Giảm chuyển động: ít hạt, không trôi.
export const SEABED_DEPTH = 3800;
const lerp = (a, b, k) => a + (b - a) * k;
export function waterAt(THREE, depth, out) {                                      // depth: m dưới mặt biển
  const k = Math.exp(-depth / 70), k2 = Math.exp(-depth / 900);
  out.col.setRGB(lerp(0.003, 0.05, k) + 0.004 * k2, lerp(0.006, 0.5, k) + 0.006 * k2, lerp(0.01, 0.66, k) + 0.009 * k2);
  out.dens = lerp(0.0105, 0.0042, k); out.amb = 0.03 + 1.0 * k; out.k = k; return out;
}
const SURF_V = 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const SURF_F = `varying vec3 vP; uniform float uTime, uVis; uniform vec3 uCol;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec2 p = vP.xz * 0.045; float w1 = n(p + vec2(uTime * 0.05, 0.0)) , w2 = n(p * 2.3 - vec2(0.0, uTime * 0.07)); float c = pow(abs(sin((w1 + w2) * 9.0)), 6.0);
  float dd = length(vP.xz - cameraPosition.xz); float r = dd * 0.0016; c *= 1.0 - smoothstep(150.0, 900.0, dd); vec3 col = uCol * (0.55 + 0.9 * c) + vec3(1.0, 0.98, 0.9) * exp(-r * r * 6.0) * 0.5;
    gl_FragColor = vec4(col, uVis); }`;
const SNOW_V = `uniform vec3 uCam, uFwd; uniform float uTime, uBox, uSize, uDrift, uPix; varying float vCone; attribute float aSeed;
void main(){ vec3 b = position * uBox; b.y += uTime * uDrift * (0.4 + aSeed); b.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.6;
  vec3 rel = mod(b - uCam + uBox * 0.5, uBox) - uBox * 0.5; vec4 mv = viewMatrix * vec4(rel + uCam, 1.0);
  float d = length(rel); vCone = smoothstep(0.82, 0.96, dot(normalize(rel), uFwd)) * (1.0 - smoothstep(10.0, 55.0, d)) + 0.25 * (1.0 - smoothstep(0.0, 18.0, d));
  gl_PointSize = clamp(uSize * uPix * (0.6 + aSeed) / max(0.5, -mv.z), 1.0, 7.0 * uPix); gl_Position = projectionMatrix * mv; }`;
const SNOW_F = `uniform float uAmb; 
varying float vCone; 
void main(){ vec2 c = gl_PointCoord - 0.5; 
float a = smoothstep(0.5, 0.15, length(c)); 
float L = uAmb * 0.5 + vCone * 0.9; 
gl_FragColor = vec4(vec3(0.75, 0.85, 0.92) * L, a * min(1.0, L)); 
}`;
export function buildWater(THREE, q, reduce) {
  const g = new THREE.Group(), N = (q.mobile ? 900 : 1800) / (reduce ? 2 : 1), pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos.set([Math.random(), Math.random(), Math.random()], i * 3); seed[i] = Math.random(); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const su = { uCam: { value: new THREE.Vector3() }, uFwd: { value: new THREE.Vector3(0, 0, -1) }, uTime: { value: 0 }, uBox: { value: 70 }, uSize: { value: 14 },
    uDrift: { value: reduce ? 0 : 0.12 }, uPix: { value: 1 }, uAmb: { value: 1 } };
  const snow = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: su, vertexShader: SNOW_V, fragmentShader: SNOW_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    snow.frustumCulled = false; g.add(snow);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000).rotateX(Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uVis: { value: 1 },
    uCol: { value: new THREE.Color(0.1, 0.6, 0.75) } }, vertexShader: SURF_V, fragmentShader: SURF_F, transparent: true, depthWrite: false, fog: false }));
  surf.frustumCulled = false; surf.position.y = SEABED_DEPTH; g.add(surf);
  const rays = new THREE.Group(), rm = new THREE.ShaderMaterial({ uniforms: { uO: { value: 0.2 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    fog: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vU; uniform float uO; void main(){ float a = pow(sin(vU.x * 3.14159), 2.0) * pow(vU.y, 1.4) * uO; gl_FragColor = vec4(vec3(0.62, 0.88, 0.93) * a, a); }' });
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(26 + (i % 3) * 14, 520), rm); p.position.set(Math.cos(i * 2.4) * 150, SEABED_DEPTH - 230, Math.sin(i * 2.4) * 150);
    p.rotation.set(0.0, i * 1.1, 0.12 * (i % 2 ? 1 : -1)); rays.add(p); } g.add(rays);
  return {
    group: g, snow, surf, rays,
    update(cam, fwd, t, depth, w, pix) {
      su.uCam.value.copy(cam.position); su.uFwd.value.copy(fwd); su.uTime.value = t; su.uPix.value = pix; su.uAmb.value = w.amb;
      surf.material.uniforms.uTime.value = t; surf.material.uniforms.uVis.value = THREE.MathUtils.clamp(1 - depth / 260, 0, 1); surf.visible = depth < 280;
      surf.material.uniforms.uCol.value.copy(w.col).multiplyScalar(1.7);
      rays.visible = depth < 240; rm.uniforms.uO.value = 0.34 * THREE.MathUtils.clamp(1 - depth / 220, 0, 1);
    }
  };
}
