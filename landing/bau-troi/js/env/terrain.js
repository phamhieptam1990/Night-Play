// Mặt đất có địa hình thật (lưới hình quạt, dày ở gần): đồng cỏ, ruộng bậc, rừng, đá và tuyết, sông, bờ biển lấp nắng; và biển mây ở tầng cao.
import { NOISE, AIR, OUT } from '../look/glsl.js';
import { WORLD, LAND, LIGHT } from './glsl.js';

// lưới quạt: hàng dày gần máy, rộng dần ra xa
function fan(THREE, cols, rows, far) {
  const pos = new Float32Array((cols + 1) * (rows + 1) * 3), idx = [];
  for (let j = 0, k = 0; j <= rows; j++) for (let i = 0; i <= cols; i++, k += 3) {
    const t = j / rows, z = 18 - Math.pow(t, 1.85) * far, half = 26 + (18 - z) * 1.2, u = (i / cols) * 2 - 1; pos.set([u * half, 0, z], k);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
const LAND_VS = `varying vec3 vP; varying vec2 vW; varying vec3 vN; varying float vH;
${NOISE}${WORLD}${LAND}
void main(){
  vec2 l = position.xz, w = btToWorld(l);
  float h = btLand(w), e = .45 + length(l) * .008;
  float hx = btLand(btToWorld(l + vec2(e, 0.))), hz = btLand(btToWorld(l + vec2(0., e)));
  vN = normalize(vec3(h - hx, e, h - hz)); vH = h; vW = w;
  vP = vec3(l.x, -uAlt + h - btDrop(l), l.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const LAND_FS = `varying vec3 vP; varying vec2 vW; varying vec3 vN; varying float vH;
uniform float uFields, uForest, uMeadow, uSnow;
${NOISE}${AIR}${WORLD}${LAND}${LIGHT}
void main(){
  vec3 ray = vP - cameraPosition; float d = length(ray); vec3 rd = ray / d;
  float near = 1. - smoothstep(20., 90., d);
  float n1 = btFbm(vW * .07), n2 = btNoise(vW * .55), n3 = btNoise(vW * 2.6);
  vec3 alb = mix(btC(74., 96., 42.), btC(132., 138., 62.), smoothstep(.25, .75, n1));
  alb = mix(alb, btC(150., 128., 70.), smoothstep(.62, .85, btNoise(vW * .023 + 5.)) * .7);
  alb *= .82 + .36 * mix(.5, n2 * .5 + n3 * .5, near);
  alb *= .84 + .32 * btNoise(vW * .19 + 13.) * (.55 + .9 * btNoise(vW * .47));
  if (uFields > .01) {
    // thửa ruộng: ô chữ nhật so le, màu lúa chín / mạ non / đất cày, bờ ruộng sẫm
    vec2 q = mat2(.94, -.34, .34, .94) * vW; q.x += btNoise(q * .05) * 3.;
    vec2 cs = vec2(7.5, 5.); float row = floor(q.y / cs.y); q.x += row * 3.1;
    vec2 id = floor(q / cs), f = fract(q / cs); float h = btHash(id);
    vec3 fc = h < .3 ? btC(188., 160., 72.) : h < .55 ? btC(118., 156., 58.) : h < .75 ? btC(78., 118., 46.) : h < .88 ? btC(140., 100., 66.) : btC(158., 170., 92.);
    fc *= .86 + .2 * btNoise(vec2(q.x * .5, q.y * 4.)) * near + .14 * (1. - near);
    float edge = smoothstep(.0, .05 + d * .0006, min(min(f.x, 1. - f.x) * cs.x, min(f.y, 1. - f.y) * cs.y) * .2);
    float m = uFields * smoothstep(.34, .52, btNoise(vW * .016 + 2.)) * smoothstep(.93, .99, vN.y);
    alb = mix(alb, mix(btC(70., 82., 40.), fc, edge), m);
  }
  float clump = 0.;
  if (uForest > .01) {
    float m = smoothstep(.5, .6, btFbm(vW * .028 + 17.)) * uForest;
    float c = btNoise(vW * .7), c2 = btNoise(vW * 1.9 + 4.);
    clump = m * (c * .65 + c2 * .35);
    alb = mix(alb, mix(btC(28., 52., 30.), btC(76., 106., 46.), mix(.45, smoothstep(.25, .8, c * .6 + c2 * .4), 1. - smoothstep(60., 260., d))), m * .92);
  }
  // hoa lốm đốm gần máy
  vec2 fc = floor(vW * 5.), fo = fract(vW * 5.) - .5 - (vec2(btHash(fc + 7.), btHash(fc + 13.)) - .5) * .5;
  float fl = step(.9, btHash(fc)) * (1. - smoothstep(.14, .27, length(fo))) * uMeadow * near * smoothstep(.4, .65, btNoise(vW * .21 + 9.)) * (1. - smoothstep(10., 34., d));
  alb = mix(alb, btHash(fc + 3.) > .5 ? btC(246., 214., 90.) : btC(236., 232., 224.), fl);
  vec3 n = vN;
  n.xz += (vec2(btNoise(vW * .9), btNoise(vW * .9 + 31.)) - .5) * (.35 * near + clump * 1.2);
  float rock = smoothstep(.86, .66, vN.y) * step(.5, uPeak) + smoothstep(uSnow * .45, uSnow * .9, vH);
  if (rock > .001) {
    float s = btFbm(vec2(vW.x * .35 + vH * .1, vW.y * .35 + vH * .45));
    alb = mix(alb, mix(btC(66., 64., 68.), btC(138., 124., 112.), s), clamp(rock, 0., 1.));
    n.xz += (vec2(btNoise(vW * .23), btNoise(vW * .23 + 8.)) - .5) * clamp(rock, 0., 1.) * 1.5;
  }
  float snow = smoothstep(uSnow - 4., uSnow + 6., vH + (btFbm(vW * .11) - .5) * 22.);
  snow *= smoothstep(.5, .74, vN.y + (btFbm(vW * .32 + vec2(0., vH * .2)) - .5) * .75);
  alb = mix(alb, btC(236., 242., 255.), snow);
  n = normalize(n);
  vec3 col = btLight(alb, n, 1. - clump * .35);
  // tuyết ửng hồng phía nắng
  col += snow * pow(max(dot(n, uBtSunDir), 0.), 2.) * uBtSun * .35 * (1. - uBtNight);
  // nước: phản chiếu trời + đốm nắng lăn tăn
  float wet = btWater(vW);
  if (wet > .001) {
    float t = uBtTime;
    vec2 rip = vec2(btNoise(vW * 1.3 + vec2(t * .5, t * .2)), btNoise(vW * 1.3 - vec2(t * .3, t * .45) + 9.)) - .5;
    rip += (vec2(btNoise(vW * .35 + t * .2), btNoise(vW * .35 - t * .17 + 4.)) - .5) * .7;
    rip *= uBtNight > .5 ? .35 : 1.;
    vec3 wn = normalize(vec3(rip.x * .2, 1., rip.y * .2));
    vec3 rf = reflect(rd, wn); rf.y = abs(rf.y);
    float fr = (.06 + .94 * pow(1. - max(-rd.y, 0.), 4.)) * (uBtNight > .5 ? .55 : 1.);
    vec3 wc = mix(btC(20., 62., 70.) * (uBtNight > .5 ? .25 : 1.), btAir(rf), clamp(fr * 1.3, 0., .92));
    wc += uBtSun * pow(max(dot(rf, uBtSunDir), 0.), 120.) * (uBtNight > .5 ? .25 : 1.5);
    float foam = uCoast * (1. - smoothstep(0., 1.6, abs(btCoastDist(vW) + .2 + sin(t * 1.1 + vW.y * .5) * .5))) * btNoise(vW * 2. + t);
    col = mix(col, wc + foam * btLight(btC(230., 238., 240.), BT_UP, .6), wet);
  }
  float beach = uCoast * smoothstep(3.6, 1.2, btCoastDist(vW)) * (1. - wet);
  col = mix(col, btLight(btC(214., 188., 138.) * (.85 + .3 * n3), BT_UP, 1.), beach);
  // sương đọng trong thung lũng
  float low = .3 * exp(-max(vH, 0.) * .35) * smoothstep(40., 160., d) * smoothstep(.35, .7, btNoise(vW * .02 + uBtTime * .02));
  col = mix(col, btAir(vec3(rd.x, .02, rd.z)) * .96, low);
  gl_FragColor = vec4(btFog(col, rd, d), 1.);
  ${OUT}
}`;
const SEA = `
uniform float uSea;
float btBillow(vec2 w){
  w += vec2(uBtTime * .5, 0.);
  float a = 1. - abs(btNoise(w * .03) * 2. - 1.), b = 1. - abs(btNoise(w * .074 + 5.) * 2. - 1.), c = btNoise(w * .19 + 2.);
  return (1. - a) * 7. + (1. - b) * 3.6 + c * 1.4;
}`;
const SEA_VS = `varying vec3 vP; varying vec2 vW; varying vec3 vN; varying float vH;
${NOISE}${WORLD}${SEA}
void main(){
  vec2 l = position.xz, w = btToWorld(l);
  float h = btBillow(w), e = 1.6 + length(l) * .012;
  float hx = btBillow(btToWorld(l + vec2(e, 0.))), hz = btBillow(btToWorld(l + vec2(0., e)));
  vN = normalize(vec3(h - hx, e * 1.1, h - hz)); vH = h; vW = w;
  vP = vec3(l.x, -uSea + h - btDrop(l), l.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const SEA_FS = `varying vec3 vP; varying vec2 vW; varying vec3 vN; varying float vH;
${NOISE}${AIR}${LIGHT}
void main(){
  vec3 ray = vP - cameraPosition; float d = length(ray); vec3 rd = ray / d;
  float det = btFbm(vW * .28 + vec2(uBtTime * .08, 0.));
  vec3 n = normalize(vN + vec3(det - .5, 0., btNoise(vW * .5) - .5) * .55);
  float sun = max(dot(n, normalize(uBtSunDir + vec3(0., .35, 0.))), 0.);
  float top = smoothstep(2., 11., vH + det * 3.);
  vec3 shade = uBtAmb * btC(196., 208., 236.) * .9;
  vec3 lit = uBtSun * btC(255., 238., 222.) * (uBtNight > .5 ? .42 : 1.);
  vec3 col = mix(shade * .72, shade * 1.15, top) + lit * pow(sun, 1.6) * (.35 + .75 * top);
  col += uBtSun * pow(max(dot(rd, uBtSunDir), 0.), 7.) * (1. - top * .4) * (uBtNight > .5 ? .25 : .7);
  gl_FragColor = vec4(btFog(col, rd, d), 1.);
  ${OUT}
}`;
export function createTerrain(THREE, scene, U, quality) {
  const mob = quality.mobile;
  const make = (vs, fs, geo) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; scene.add(m); return m; };
  const land = make(LAND_VS, LAND_FS, fan(THREE, mob ? 96 : 200, mob ? 150 : 260, 700));
  const sea = make(SEA_VS, SEA_FS, fan(THREE, mob ? 80 : 160, mob ? 100 : 180, 700));
  return { land, sea, set(p) { sea.visible = p.seaOn > 0.02; } };
}
