// Mây tích có khối: mỗi đám là chùm cụm mây nướng sẵn từ mật độ 3D (img/env/puffs.png: nắng phải/trên/trái + độ đục) nên mềm, có bóng khối, không viền.
// Vị trí tính trên CPU để xếp xa → gần (trong suốt đúng thứ tự). Một lệnh vẽ.
import { AIR, OUT } from '../look/glsl.js';
import { loadMap } from './maps.js';
import { rng } from './util.js';

const L = 380, AHEAD = 165;
const VS = `attribute vec4 iPos; attribute vec4 iInfo; varying vec2 vUv, vQ; varying vec3 vP; varying vec4 vI;
void main(){
  vec4 mv = viewMatrix * vec4(iPos.xyz, 1.);
  mv.xy += position.xy * iPos.w * vec2(2., 1.65);
  vQ = uv; vUv = (vec2(iInfo.w > .5 ? 1. - uv.x : uv.x, uv.y) + vec2(mod(iInfo.x, 2.), floor(iInfo.x / 2.))) * .5; vI = iInfo;
  vP = (inverse(viewMatrix) * mv).xyz;
  gl_Position = projectionMatrix * mv;
}`;
const FS = `varying vec2 vUv, vQ; varying vec3 vP; varying vec4 vI;
uniform sampler2D uPuff; uniform vec3 uBtAmb; uniform float uCumA, uSea, uSeaOn;
${AIR}
void main(){
  vec4 t = texture2D(uPuff, vUv);
  float a = t.a * vI.z * uCumA;
  vec3 ray = vP - cameraPosition; float d = length(ray); vec3 rd = ray / d;
  a *= smoothstep(6., 34., d) * (1. - smoothstep(260., 330., d));
  if (uSeaOn > .01) a *= mix(1., smoothstep(3., 13., vP.y + uSea), uSeaOn);      // đáy mây tan vào biển mây
  if (a < .015) discard;
  vec3 s = normalize((viewMatrix * vec4(uBtSunDir + vec3(0., .5, 0.), 0.)).xyz);
  if (vI.w > .5) s.x = -s.x;
  vec3 wt = vec3(max(s.x, 0.), max(s.y, 0.), max(-s.x, 0.));
  float front = max(s.z, 0.) + .12;
  float dif = (dot(t.rgb, wt) + dot(t.rgb, vec3(.333)) * front) / (wt.x + wt.y + wt.z + front);
  float h = clamp(vI.y + (vQ.y - .5) * .6, 0., 1.), night = step(.5, uBtNight);
  vec3 shade = uBtAmb * mix(vec3(.5, .57, .76), vec3(.72, .78, .92), h) + uBtHor * .14;
  vec3 lit = uBtSun * mix(.95, .42, night) + uBtAmb * .4;
  vec3 col = mix(shade, lit, smoothstep(.12, .95, dif));
  // ngược nắng: phần mỏng toả sáng dần (không thành đường viền)
  float back = pow(max(dot(rd, uBtSunDir), 0.), 5.);
  col += uBtSun * back * (1. - t.a * .7) * mix(.55, .1, night);
  float f = clamp((1. - exp(-max(d - 30., 0.) * uBtDens * .9)), 0., .9);
  col = mix(col, btAir(rd), f);
  gl_FragColor = vec4(col, a);
  ${OUT}
}`;
export function createClouds(THREE, scene, U, quality) {
  const mob = quality.mobile, r = rng(5), groups = mob ? 26 : 32, per = mob ? 7 : 9, N = groups * per;
  const list = [];
  for (let g = 0; g < groups; g++) {
    const gx = r(0, L), gz = r(0, L), W = r(10, 24), gy = r(0, 1), lane = g < 7;
    for (let i = 0; i < per; i++) {
      const u = i < 5 ? (i - 2) / 2.4 : r(-1, 1), top = i < 5 ? 0 : r(0, 1) * (1 - u * u), s = W * (i < 5 ? r(0.75, 1.05) : r(0.45, 0.8) * (1 - Math.abs(u) * 0.25));
      list.push({ g, gx, gz, gy, lane, ox: u * W * 0.85 + r(-1.5, 1.5), oy: top * W * 0.62 + (i < 5 ? 0 : 1.2), oz: r(-0.45, 0.45) * W, s, h: i < 5 ? 0.12 : 0.3 + top * 0.8,
        v: (r(0, 4) | 0), m: r() > 0.5 ? 1 : 0, a: r(0.82, 1), x: 0, y: 0, z: 0, k: 0 });
    }
  }
  const quad = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
  geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
  const pos = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage), info = new THREE.InstancedBufferAttribute(new Float32Array(N * 4),
    4).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iPos', pos); geo.setAttribute('iInfo', info); geo.instanceCount = N;
  const V = { ...U, uPuff: { value: loadMap(THREE, 'puffs.png') }, uCumA: { value: 1 } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: V, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 2; scene.add(mesh);
  let cum = 1, y0 = 0, range = 30, deg = 0;
  return {
    mesh,
    set(p) { cum = p.cum; y0 = p.cumY; range = p.cumR; V.uCumA.value = Math.min(1, 0.35 + p.cum); mesh.visible = p.cum > 0.03; },
    degrade(d) { deg = d; },
    update(P, cos, sin) {
      const use = Math.round(groups * Math.min(1, cum) * Math.max(0.45, 1 - 0.18 * deg));
      const cx = P.x - sin * AHEAD, cz = P.z - cos * AHEAD;
      for (const c of list) {
        c.on = false; if (c.g >= use) continue;
        const wx = c.gx + Math.floor((cx - c.gx) / L + 0.5) * L, wz = c.gz + Math.floor((cz - c.gz) / L + 0.5) * L, dx = wx - P.x, dz = wz - P.z;
        let x = dx * cos - dz * sin, z = dx * sin + dz * cos;
        // đám ngang tầm máy (lane) để xuyên qua; đám khác dạt khỏi lối bay
        if (!c.lane && y0 > -20 && y0 < 12 && Math.abs(x) < 28) x += x < 0 ? -28 : 28;
        c.x = x + c.ox; c.z = z + c.oz; c.y = y0 + (c.gy - 0.5) * range + c.oy;
        if (y0 < 0 && Math.abs(c.x) < 30 && c.z > -70) c.y = Math.min(c.y, -10 - c.s * .35);     // mây dưới máy không che con vật
        c.on = c.z < 8 && c.z > -340;
      }
      list.sort((a, b) => a.z - b.z);
      let i = 0;
      for (const c of list) {
        if (!c.on) continue;
        pos.array.set([c.x, c.y, c.z, c.s], i * 4); info.array.set([c.v, c.h, c.a, c.m], i * 4); i++;
      }
      geo.instanceCount = i; pos.needsUpdate = info.needsUpdate = true;
    }
  };
}
