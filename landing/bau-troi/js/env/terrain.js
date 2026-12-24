// Mặt đất: đồng cỏ, ruộng, rừng, sông, bờ biển; núi dựng từ địa hình thật, phủ vân đá/tuyết ảnh thật (js/env/mount-glsl.js). Biển mây ở env/sea.js.
import { NOISE, AIR, OUT } from '../look/glsl.js';
import { WORLD, LAND, LIGHT } from './glsl.js';
import { MOUNT } from './mount-glsl.js';
import { fan } from './fan.js';

const LAND_VS = `varying vec3 vP; varying vec2 vW; varying vec3 vN; varying float vH;
${NOISE}${WORLD}${LAND}
void main(){
  vec2 l = position.xz, w = btToWorld(l);
  btLod = clamp(log2(length(l) / 150.), 0., 3.);
  float h = btLand(w), e = .45 + length(l) * .008;
  float hx = btLand(btToWorld(l + vec2(e, 0.))), hz = btLand(btToWorld(l + vec2(0., e)));
  vN = normalize(vec3(h - hx, e, h - hz)); vH = h; vW = w;
  vP = vec3(l.x, -uAlt + h - btDrop(l), l.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const LAND_FS = `varying vec3 vP; varying vec2 vW; varying vec3 vN; varying float vH;
uniform float uFields, uForest, uMeadow, uSnow;
${NOISE}${AIR}${WORLD}${LAND}${LIGHT}${MOUNT}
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
  n = normalize(n);
  vec3 col = btLight(alb, n, 1. - clump * .35);
  if (uPeak > .1) col = mix(col, btMount(alb, vW, vH, d), smoothstep(.1, 6., uPeak));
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
  if (uSeaOn > .01) {                  // chân núi chìm mềm vào biển mây, không cắt thành đường
    float y = vP.y + btDrop(vP.xz) + uSea - 5. - (btNoise(vW * .09) - .5) * 7.;
    col = mix(col, btCloudTone(), (1. - smoothstep(0., 9., y)) * uSeaOn);
  }
  gl_FragColor = vec4(btFog(col, rd, d), 1.);
  ${OUT}
}`;
export function createTerrain(THREE, scene, U, quality) {
  const mob = quality.mobile;
  const land = new THREE.Mesh(fan(THREE, mob ? 120 : 180, mob ? 170 : 240, 1200), new THREE.ShaderMaterial({ uniforms: U, vertexShader: LAND_VS, fragmentShader: LAND_FS }));
  land.frustumCulled = false; scene.add(land);
  return { land };
}
