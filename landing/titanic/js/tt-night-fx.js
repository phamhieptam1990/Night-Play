// Đêm định mệnh: hiệu ứng hạt bằng GPU-points: pháo hiệu cầu cứu (bay lên rồi nổ trắng), bọt nước ở mũi tàu đang chìm, bọt xoáy khi đuôi chìm, tia mã Morse ở cột ăng-ten.
// Hiệu ứng chạy theo giây THẬT (kích hoạt khi đồng hồ vượt mốc), không phụ thuộc tốc độ tua. Không có cảnh người.
import * as THREE from 'three';
import { glowTexture } from './tt-tex.js';

export const ROCKETS = [1485, 1492, 1499, 1508, 1517, 1528, 1538, 1553];            // giờ bắn (ƯỚC TÍNH, khoảng 8 quả từ ~00:45 tới ~01:40)
const SEQ = [], N = 700;                                                         // CQD: -.-. --.- -.. (đơn vị 0,14 s)
for (const ch of '-.-. --.- -.. ') { if (ch === ' ') SEQ.push([0, 2]); else { SEQ.push([1, ch === '-' ? 3 : 1]); SEQ.push([0, 1]); } }
const LEN = SEQ.reduce((t, x) => t + x[1], 0);
const VS = 'attribute float aA; attribute float aS; varying float vA; uniform float uScale; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aS * uScale / max(1.0, -mv.z); vA = aA; }';
const FS = `uniform sampler2D uMap; uniform vec3 uCol; varying float vA; void main(){ float a = texture2D(uMap, gl_PointCoord).a * vA; if (a < 0.004) discard; gl_FragColor = vec4(uCol * (0.6 + a), a);
  #include <colorspace_fragment>
}`;
function pool(col, add = true) {
  const pos = new Float32Array(N * 3), A = new Float32Array(N), S = new Float32Array(N), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uScale: { value: 600 }, uMap: { value: glowTexture() }, uCol: { value: new THREE.Color(col) } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; let n = 0;
  return { pts, m, begin() { n = 0; }, add(x, y, z, a, s) { if (n >= N) return; pos[n * 3] = x; pos[n * 3 + 1] = y; pos[n * 3 + 2] = z; A[n] = a; S[n] = s; n++; },
    end() { g.setDrawRange(0, n); g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = g.attributes.aS.needsUpdate = true; pts.visible = n > 0; } };
}
const rnd = (a) => { const s = Math.sin(a * 12.9898) * 43758.5453; return s - Math.floor(s); };

export function createFx(app, sink) {
  const white = pool('#fff6e0'), foam = pool('#9aa7ba', false), g = new THREE.Group(); g.add(white.pts, foam.pts); app.scene.add(g);
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#cfe6ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false })); spark.position.set(96, 43, 0); g.add(spark);
  const rk = [], v = new THREE.Vector3(), q = app.q;
  let boil = 0, sinkBoil = false, prevT = 0;
  function fire(T, k) { sink.toWorld(new THREE.Vector3(58, 24, k % 2 ? 3 : -3), T, v); rk.push({ x: v.x, y: v.y, z: v.z, a: 0, H: 175 + 30 * rnd(k + 3), sw: rnd(k) * 6.28, seed: k + 11 }); }
  function update(dt, T, ts) {
    ROCKETS.forEach((Tk, k) => { if (prevT < Tk && T >= Tk && (T - prevT < 1.5 || T - Tk < 0.6)) fire(T, k); });   // vượt mốc khi chạy, hoặc nhảy đúng tới mốc
    if (T < prevT && T < ROCKETS[0]) rk.length = 0;
    const jumped = Math.abs(T - prevT) > 1.5; if (jumped) { boil = 0; sinkBoil = T > 1581; } prevT = T;
    white.begin();
    for (let i = rk.length - 1; i >= 0; i--) {
      const r = rk[i]; r.a += dt; const up = 2.6, u = Math.min(1, r.a / up), h = r.H * (1 - (1 - u) * (1 - u));
      if (r.a < up) {
        for (let j = 0; j < 12; j++) { const uu = Math.max(0, u - j * 0.018), hh = r.H * (1 - (1 - uu) * (1 - uu)); white.add(r.x + Math.sin(r.sw + uu * 5) * 3, r.y + hh, r.z, 0.9 * (1 - j / 12), 11 * (1 - j / 14)); }
      } else {
        const b = r.a - up, top = r.y + r.H;
        if (b < 0.5) white.add(r.x, top, r.z, 1 - b * 2, 150 * (0.5 + b)); else if (b > 4.2) { rk.splice(i, 1); continue; }
        for (let j = 0; j < (q.mobile ? 22 : 36); j++) {
          const ph = r.seed * 7.1 + j, th = rnd(ph) * 6.283, el = rnd(ph + 3) * 3.14 - 1.57, sp = 22 + 40 * rnd(ph + 5), t = b * 0.9;
          white.add(r.x + Math.cos(th) * Math.cos(el) * sp * t, top + Math.sin(el) * sp * t - 4 * t * t * 3, r.z + Math.sin(th) * Math.cos(el) * sp * t, Math.max(0, 1 - b / 4.2) * (0.6 + 0.4 * rnd(ph + 9)), 9);
        }
      }
    }
    white.end();
    foam.begin();                                                                   // bọt ở chỗ mũi tàu chạm mặt nước (tìm điểm boong mũi cắt y=0)
    const th = sink.pose(T).th * 57.3;
    if (th > 3 && !sink.broken(T) || sink.broken(T) && T < 1580.6) {
      let xw = 130; for (let x = 130; x > -120; x -= 4) { sink.toWorld(v.set(x, 12.4, 0), T, v); if (v.y <= 0.4) { xw = v.x; break; } }
      const n = q.mobile ? 40 : 70; for (let i = 0; i < n; i++) { const ph = i * 3.7, life = (ts * 0.35 + rnd(ph)) % 1; foam.add(xw + (rnd(ph + 1) - 0.5) * 16 + life * 3, 0.3 + life * 2.4, (rnd(ph + 2) - 0.5) * 26, 0.22 * (1 - life), 5 + 6 * life); }
    }
    if (T > 1580.5 && !sinkBoil && T < 1583) { sinkBoil = true; boil = 7; }
    if (boil > 0) { boil -= dt; const e = boil / 7; for (let i = 0; i < 120; i++) { const ph = i * 5.3, life = (ts * 0.5 + rnd(ph)) % 1, r = 6 + life * 34 * rnd(ph + 1); foam.add(-120 + Math.cos(ph) * r, 0.4 + life * 3, Math.sin(ph) * r, 0.3 * e * (1 - life), 9 + 9 * life); } }
    foam.end();
    let a = 0;
    if (T > 1455 && T < 1483) { const c = (ts / 0.14) % LEN; let t0 = 0; for (const [on, d] of SEQ) { if (c < t0 + d) { a = on; break; } t0 += d; } }
    spark.material.opacity = a; spark.scale.setScalar(16 + 6 * a); sink.toWorld(v.set(96, 43, 0), T, spark.position);
  }
  return { update, group: g, setScale(s) { white.m.uniforms.uScale.value = foam.m.uniforms.uScale.value = s; },
    reset() { rk.length = 0; boil = 0; white.begin(); white.end(); foam.begin(); foam.end(); spark.material.opacity = 0; prevT = 0; }, dispose() { app.scene.remove(g); } };
}
