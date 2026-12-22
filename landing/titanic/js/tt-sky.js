// Vòm trời: gradient khí quyển, quầng + đĩa mặt trời, mây fbm, Ngân Hà (ảnh dùng lại của Vũ Trụ), sao (hạt) và trăng.
import * as THREE from 'three';
import { NOISE } from './tt-glsl.js';

const MW = '../vu-tru/img/milkyway.webp';                                        // Solar System Scope, CC BY 4.0 (ghi ở img/NGUON.md)
export function buildSky(scene, q) {
  const mw = new THREE.TextureLoader().load(MW); mw.colorSpace = THREE.SRGBColorSpace; mw.wrapS = THREE.RepeatWrapping;
  const u = {
    top: { value: new THREE.Color('#02030a') }, mid: { value: new THREE.Color('#0a1630') }, hor: { value: new THREE.Color('#0e1c3a') }, sunDir: { value: new THREE.Vector3(0, 1, 0) },
      sunCol: { value: new THREE.Color('#fff') },
    sunVis: { value: 0 }, cloud: { value: 0.4 }, cloudCol: { value: new THREE.Color('#fff') }, mwK: { value: 1 }, time: { value: 0 }, mw: { value: mw }
  };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, defines: { OCT: q.oct },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, mid, hor, sunDir, sunCol, cloudCol; uniform float sunVis, cloud, mwK, time; uniform sampler2D mw; varying vec3 vD;
${NOISE}
void main(){
  vec3 d = normalize(vD); float y = max(d.y, 0.0);
  vec3 col = mix(hor, mid, smoothstep(0.0, 0.3, pow(y, 0.7))); col = mix(col, top, smoothstep(0.12, 0.95, pow(y, 0.62)));   // chân trời → giữa → thiên đỉnh
  col = mix(col, hor * 1.08, exp(-y * 16.0) * 0.55);                                                                       // dải sương sáng sát chân trời
  float sd = max(dot(d, sunDir), 0.0), az = pow(max(sd, 0.0), 3.0) * exp(-y * 4.0);
  col += sunCol * (pow(sd, 6.0) * 0.18 + pow(sd, 60.0) * 0.35 + az * 0.22 + smoothstep(0.9993, 0.9997, sd) * 4.0) * sunVis;
  if (mwK > 0.01 && d.y > 0.0) {
    vec3 r = vec3(d.x * 0.82 + d.y * 0.57, -d.x * 0.57 + d.y * 0.82, d.z);
    vec3 t = texture2D(mw, vec2(atan(r.z, r.x) / 6.2832 + 0.5, asin(clamp(r.y, -1.0, 1.0)) / 3.1416 + 0.5)).rgb;
    col += max(t - 0.03, 0.0) * vec3(1.0, 0.95, 0.9) * 24.0 * mwK * smoothstep(0.0, 0.2, d.y);
  }
  if (d.y > 0.01) {
    vec2 p = d.xz / (d.y + 0.14) * 1.4 + vec2(time * 0.006, time * 0.002);
    float n = fbm(p), n2 = fbm(p + sunDir.xz * 0.12), lit = clamp(n - n2 + 0.5, 0.0, 1.0);
    float c = smoothstep(1.0 - cloud, 1.0 - cloud + 0.3, n) * smoothstep(0.01, 0.14, d.y);
    float rim = pow(sd, 3.0) * sunVis;
    vec3 cc = cloudCol * (0.5 + 0.7 * lit) + sunCol * rim * 0.35 * (1.0 - lit * 0.5) * (1.0 - c * 0.3);        // mặt tối xám lạnh, rìa hướng nắng sáng
    cc = mix(cc, cc * mid * 1.6, 0.25 * (1.0 - lit));
    col = mix(col, cc, c * 0.93);
    vec2 pc = vec2(p.x * 0.35 + p.y * 0.1, p.y * 2.6); float ci = smoothstep(0.52, 0.85, fbm(pc + 4.0)) * smoothstep(0.1, 0.5, d.y) * cloud;   // mây ti mỏng
    col += (cloudCol * 0.35 + sunCol * rim * 0.3) * ci * 0.35;
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`
  }));
  dome.renderOrder = -2; scene.add(dome);
  const n = 1600, pos = new Float32Array(n * 3), mag = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, y = 0.04 + Math.random() * 0.96, r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(a) * r * 2800, y * 2800, Math.sin(a) * r * 2800], i * 3); mag[i] = Math.pow(Math.random(), 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uOp: { value: 1 }, uT: u.time, uPx: { value: q.mobile ? 1.3 : 1 } },
    vertexShader: 'attribute float aMag; uniform float uT, uPx; varying float vB;\n void main(){ vB = 0.25 + 1.2 * aMag; vB *= 0.8 + 0.2 * sin(uT * (1.5 + aMag * 4.0) + position.x); \n gl_PointSize = (1.4 + 2.6 * aMag) * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uOp; varying float vB; \n void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a *= a; \n gl_FragColor = vec4(vec3(0.85, 0.92, 1.0) * vB * 1.8 * uOp * a, 1.0); }'
  }));
  Object.defineProperty(stars.material, 'opacity', { get() { return this.uniforms.uOp.value; }, set(v) { this.uniforms.uOp.value = v; } });   // tt-tod.js chỉnh .opacity như PointsMaterial
  stars.renderOrder = -1; scene.add(stars);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), new THREE.MeshBasicMaterial({ fog: false })); scene.add(orb);
  return { u, dome, stars, orb };
}
