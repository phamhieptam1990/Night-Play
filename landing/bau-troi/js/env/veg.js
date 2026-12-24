// Cây cỏ và làng: mọi thứ là InstancedMesh, vị trí tính trong shader đỉnh (lặp ô theo đường bay), nên CPU không phải làm gì mỗi khung.
import { NOISE, AIR, OUT } from '../look/glsl.js';
import { WORLD, LAND, LIGHT } from './glsl.js';
import { treeAtlas } from './textures.js';
import { rng } from './util.js';

const HEAD = `attribute vec4 aBase; varying vec3 vP; varying vec3 vC; varying vec2 vUv;
uniform float uMeadow, uForest, uTrees, uVillage, uGrassH;
${NOISE}${WORLD}${LAND}`;
const FS = (body) => `varying vec3 vP; varying vec3 vC; varying vec2 vUv; uniform sampler2D uTreeMap;
${NOISE}${AIR}${LIGHT}
void main(){
  vec3 ray = vP - cameraPosition; float d = length(ray); vec3 rd = ray / d; vec3 col;
  ${body}
  gl_FragColor = vec4(btFog(col, rd, d), 1.);
  ${OUT}
}`;
// cỏ: khóm lá cong, đung đưa; sáng xuyên khi ngược nắng
const GRASS_VS = `${HEAD}
void main(){
  vec2 w = btTile(aBase.xy, 40., 12.), l = btToLocal(w);
  float s = aBase.z * uMeadow * (1. - btWater(w)) * smoothstep(19., 13., length(l - vec2(0., -12.)) * .9);
  if (uGrassH < .9) s *= smoothstep(2.5, 5., length(l - cameraPosition.xz));   // phim: không lá nào to lù lù sát máy
  float t = position.y; vec3 p = position * vec3(1. + (1. - uGrassH), uGrassH, 1. + (1. - uGrassH)) * s;   // phim sát đất: cỏ thấp, lá bản hơn
  float wind = sin(uBtTime * 2.1 + w.x * .8 + w.y * .6) * .16 + sin(uBtTime * 3.7 + w.x * 2.) * .05;
  p.x += wind * t * t * s; p.z += wind * .6 * t * t * s;
  vP = vec3(l.x, -uAlt + btLand(w) - btDrop(l), l.y) + p;
  float dry = btNoise(w * .09 + 2.);
  vC = mix(mix(vec3(.028, .06, .012), vec3(.19, .29, .05), t), vec3(.36, .3, .08) * (.3 + t), smoothstep(.55, .85, dry) * .7) * (.8 + .4 * aBase.w);
  vUv = vec2(0., t);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const FLOWER_VS = `${HEAD}
void main(){
  vec2 w = btTile(aBase.xy, 36., 11.), l = btToLocal(w);
  float s = aBase.z * uMeadow * (1. - btWater(w)) * smoothstep(.3, .55, btNoise(w * .14 + 6.)) * smoothstep(18., 12., length(l - vec2(0., -11.)));
  vec3 p = position * s;
  p.x += sin(uBtTime * 2.1 + w.x * .8 + w.y * .6) * .12 * position.y * s;
  vP = vec3(l.x, -uAlt + btLand(w) - btDrop(l), l.y) + p;
  float k = fract(aBase.w * 7.3);
  vec3 petal = k < .35 ? vec3(.95, .9, .82) : k < .65 ? vec3(.98, .62, .06) : k < .85 ? vec3(.82, .16, .32) : vec3(.34, .22, .75);
  vC = uv.y > .5 ? (uv.x > .5 ? vec3(.5, .25, .02) : petal) : vec3(.05, .12, .02);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const TREE_VS = `${HEAD}
void main(){
  vec2 w = btTile(aBase.xy, 280., 120.), l = btToLocal(w);
  float patchy = smoothstep(.47, .6, btFbm(w * .028 + 17.)) * uForest;
  float keep = step(1. - (patchy * .95 + .1), aBase.w) * uTrees * (1. - btWater(w)) * step(.5, btRiverDist(w) * .25 + 1. - uRiver) * step(.5, btCoastDist(w) * .3 + 1. - uCoast);
  keep *= step(13., abs(l.x) + max(uAlt - 7., 0.) * 3. + max(-l.y - 70., 0.));      // tầng sát đất: chừa lối bay
  float s = aBase.z * keep;
  float kind = floor(fract(aBase.w * 13.7) * 3.);
  vec3 base = vec3(l.x, -uAlt + btLand(w) - btDrop(l) - .15, l.y);
  vec3 right = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]));
  vP = base + right * position.x * s + vec3(0., position.y * s, 0.);
  vUv = vec2((uv.x + kind) / 3., uv.y);
  vC = vec3(.8 + .45 * fract(aBase.w * 31.), .85 + .3 * fract(aBase.w * 17.), uv.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const HOUSE_VS = `${HEAD}
varying vec3 vN;
void main(){
  vec2 w = btTile(aBase.xy, 300., 125.), l = btToLocal(w);
  float s = aBase.z * uVillage * (1. - btWater(w)) * step(3.5, btRiverDist(w) + (1. - uRiver) * 9.) * step(3., btCoastDist(w) + (1. - uCoast) * 9.) * step(9., abs(l.x) + max(-l.y - 20., 0.) + uAlt);
  float a = aBase.w * 6.283, c = cos(a), sn = sin(a);
  vec3 p = position * vec3(1.25, 1., .9) * s, nn = normal;
  p.xz = mat2(c, -sn, sn, c) * p.xz; nn.xz = mat2(c, -sn, sn, c) * nn.xz;
  vN = normalize(vec3(nn.x * uBtRot.x - nn.z * uBtRot.y, nn.y, nn.x * uBtRot.y + nn.z * uBtRot.x));
  vP = vec3(l.x, -uAlt + btLand(w) - btDrop(l) - .1, l.y) + vec3(p.x * uBtRot.x - p.z * uBtRot.y, p.y, p.x * uBtRot.y + p.z * uBtRot.x);
  float k = fract(aBase.w * 11.);
  vC = position.y > .75 ? (k < .5 ? vec3(.38, .07, .04) : k < .75 ? vec3(.16, .2, .26) : vec3(.5, .2, .06)) : (k < .6 ? vec3(.72, .62, .44) : vec3(.78, .74, .68));
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const HOUSE_FS = FS(`col = btLight(vC, normalize(vN), 1.);
  if (vUv.x >= 0.) { float win = step(.2, vUv.x) * step(vUv.x, .46) * step(.3, vUv.y) * step(vUv.y, .72) + step(.6, vUv.x) * step(vUv.x, .84) * step(.3, vUv.y) * step(vUv.y, .72);
    col = mix(col, uBtNight > .5 ? vec3(2.4, 1.35, .42) : col * .4, min(win, 1.)); }`).replace('varying vec2 vUv;', 'varying vec2 vUv; varying vec3 vN;');

// hình học một khóm cỏ / một bông hoa / một căn nhà
function tuft(THREE, r, blades) {
  const P = [];
  for (let i = 0; i < blades; i++) {
    const a = r(0, 6.283), d = r(0, 0.34), x = Math.cos(a) * d, z = Math.sin(a) * d, h = r(0.55, 1), lean = r(0.1, 0.38), b = r(0.018, 0.034), dx = Math.cos(a) * lean, dz = Math.sin(a) * lean;
    const px = -Math.sin(a) * b, pz = Math.cos(a) * b, mx = x + dx * 0.35, mz = z + dz * 0.35, my = h * 0.62;
    P.push(x - px, 0, z - pz, x + px, 0, z + pz, mx - px * 0.7, my, mz - pz * 0.7, x + px, 0, z + pz, mx + px * 0.7, my, mz + pz * 0.7, mx - px * 0.7, my, mz - pz * 0.7,
      mx - px * 0.7, my, mz - pz * 0.7, mx + px * 0.7, my, mz + pz * 0.7, x + dx, h, z + dz);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g;
}
function flower(THREE) {
  const P = [], U = [], tri = (a, b, c, u, v) => { P.push(...a, ...b, ...c); U.push(u, v, u, v, u, v); };
  tri([-0.03, 0, 0], [0.03, 0, 0], [0, 1, 0], 0, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, b = a + 0.8; tri([0, 1.02, 0], [Math.cos(a) * 0.24, 1.06, Math.sin(a) * 0.24], [Math.cos(b) * 0.24, 1.06, Math.sin(b) * 0.24], 0, 1); }
  tri([-0.07, 1.075, -0.05], [0.07, 1.075, -0.05], [0, 1.075, 0.09], 1, 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g;
}
function house(THREE) {
  const P = [], U = [], q = (a, b, c, d, win) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); const u = win ? [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1] : Array(12).fill(-1); U.push(...u); };
  const H = 0.75, R = 1.25;
  q([-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, H, 0.5], [-0.5, H, 0.5], true); q([0.5, 0, -0.5], [-0.5, 0, -0.5], [-0.5, H, -0.5], [0.5, H, -0.5], true);
  q([0.5, 0, 0.5], [0.5, 0, -0.5], [0.5, H, -0.5], [0.5, H, 0.5], true); q([-0.5, 0, -0.5], [-0.5, 0, 0.5], [-0.5, H, 0.5], [-0.5, H, -0.5], true);
  q([-0.6, H, 0.62], [0.6, H, 0.62], [0.6, R, 0], [-0.6, R, 0]); q([0.6, H, -0.62], [-0.6, H, -0.62], [-0.6, R, 0], [0.6, R, 0]);
  for (const x of [0.5, -0.5]) { P.push(x, H, 0.5 * Math.sign(x), x, H, -0.5 * Math.sign(x), x, R, 0); U.push(-1, -1, -1, -1, -1, -1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    return g;
}
export function createVeg(THREE, scene, U, quality) {
  const mob = quality.mobile, r = rng(11);
  U.uTreeMap = { value: treeAtlas(THREE) };
  U.uGrassH = { value: 1 };
  const inst = (geo, n, base, vs, fs) => {
    const g = new THREE.InstancedBufferGeometry(); for (const k of Object.keys(geo.attributes)) g.setAttribute(k, geo.attributes[k]);
    const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(base(i), i * 4);
    g.setAttribute('aBase', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide }));
    m.frustumCulled = false; m.userData = { full: n, tris: geo.attributes.position.count / 3 }; scene.add(m); return m;
  };
  const grass = inst(tuft(THREE, r, 9), mob ? 900 : 3300, () => [r(0, 40), r(0, 40), r(0.4, 0.95), r()], GRASS_VS,
    FS('col = btLight(vC, BT_UP, .8); col += vC * uBtSun * pow(max(dot(rd, uBtSunDir), 0.), 3.) * vUv.y * 2.2 * (1. - uBtNight * .7);'));
  const flowers = inst(flower(THREE), mob ? 340 : 1100, () => [r(0, 36), r(0, 36), r(0.35, 0.8), r()], FLOWER_VS, FS('col = btLight(vC, BT_UP, .9) + vC * uBtAmb * .2;'));
  const quad = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0).toNonIndexed();
  const trees = inst(quad, mob ? 1200 : 3600, () => [r(0, 280), r(0, 280), r(1.8, 4.4), r()], TREE_VS, FS(`vec4 t = texture2D(uTreeMap, vUv); if (t.a < .45) discard;
    col = t.rgb * vec3(vC.x, vC.y, 1.) * (uBtAmb * (.55 + .8 * vC.z) + uBtSun * uBtKey * .2);
    col += t.rgb * uBtSun * pow(max(dot(rd, uBtSunDir), 0.), 3.) * smoothstep(.45, 1., vC.z) * 1.6 * (1. - uBtNight * .7);`));
  // làng: các cụm nhà quanh vài tâm
  const centers = Array.from({ length: 11 }, () => [r(0, 300), r(0, 300)]);
  const houses = inst(house(THREE), mob ? 240 : 420, (i) => { const c = centers[i % centers.length], a = r(0, 6.283), d = Math.sqrt(r()) * 17; return [c[0] + Math.cos(a) * d,
    c[1] + Math.sin(a) * d, r(0.9, 1.6), r()]; },
    HOUSE_VS, HOUSE_FS);
  const all = [grass, flowers, trees, houses];
  return {
    meshes: all, houses,
    set(p) { grass.visible = flowers.visible = p.meadow > 0.05 && p.alt < 9; trees.visible = p.trees > 0.03 && p.alt < 58; houses.visible = p.village > 0.05 && p.alt < 56; },
    degrade(d) { for (const m of all) m.geometry.instanceCount = Math.round(m.userData.full * Math.max(0.4, 1 - 0.2 * d)); }
  };
}
