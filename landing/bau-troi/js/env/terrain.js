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
uniform float uFields, uForest, uMeadow, uSnow, uGrassH;
${NOISE}${AIR}${WORLD}${LAND}${LIGHT}${MOUNT}
// mặt đất thấp (cỏ, ruộng, rừng, hoa). Chi tiết chỉ tính ở nơi nhìn thấy được: xa thì bỏ nhiễu mịn, lớp nào không có thì bỏ cả nhánh.
vec3 btGround(float d){
  float near = 1. - smoothstep(20., 90., d);
  float n1 = btFbm(vW * .07), n2 = .5, n3 = .5;
  if (near > 0.) n2 = btNoise(vW * .55);
  if (near > 0. || uGrassH < 1.) n3 = btNoise(vW * 2.6);
  vec3 alb = mix(btC(74., 96., 42.), btC(132., 138., 62.), smoothstep(.25, .75, n1));
  alb = mix(alb, btC(150., 128., 70.), smoothstep(.62, .85, btNoise(vW * .023 + 5.)) * .7);
  alb *= .82 + .36 * mix(.5, n2 * .5 + n3 * .5, near);
  alb *= .84 + .32 * btNoise(vW * .19 + 13.) * (.55 + .9 * btNoise(vW * .47));
  if (uGrassH < 1.) alb = mix(alb, mix(btC(30., 74., 34.), btC(70., 120., 52.), n1 * n3 * 1.6), (1. - uGrassH) * 1.2);   // phim sát đất: cỏ xanh mát
  float fm = 0.;
  if (uFields > .01) fm = uFields * smoothstep(.9, .99, vN.y);
  if (fm > 0.) fm *= smoothstep(.3, .56, btNoise(vW * .016 + 2.));
  if (fm > .004) {
    // thửa ruộng không đều (ô Voronoi méo theo địa thế): màu lúa/mạ/đất cày dịu, luống cày, bờ cỏ và hàng cây ven bờ
    vec2 q = vW * .2 + (vec2(btNoise(vW * .09), btNoise(vW * .09 + 19.)) - .5) * 1.7;
    vec2 ip = floor(q), fp = fract(q); float d1 = 8., d2 = 8.; vec2 id = ip;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j)), c = ip + g, o = g + vec2(btHash(c), btHash(c + 37.)) * .8 + .1 - fp; o.x *= .72;
      float k = dot(o, o); if (k < d1) { d2 = d1; d1 = k; id = c; } else if (k < d2) d2 = k;
    }
    float h = btHash(id + 3.), ang = btHash(id + 11.) * 3.14;
    vec3 fc = h < .28 ? btC(156., 142., 76.) : h < .52 ? btC(106., 132., 56.) : h < .74 ? btC(80., 108., 48.) : h < .86 ? btC(120., 98., 68.) : btC(136., 146., 84.);
    float row = d < 55. ? sin(dot(vW, vec2(cos(ang), sin(ang))) * 7.) * (1. - smoothstep(14., 55., d)) : 0.;
    fc *= .84 + .24 * btNoise(vW * .8 + h * 40.) + .09 * row + .1 * (btNoise(vW * .11) - .5);
    float gap = sqrt(d2) - sqrt(d1);
    float edge = max(smoothstep(.02, .09 + d * .0009, gap), uBtNight * .75);   // đêm: bờ thửa mờ đi, không thành ô lưới
    if (edge < 1.) fc = mix(mix(btC(52., 70., 34.), btC(92., 104., 52.), btNoise(vW * 1.4)), fc, edge);
    if (gap < .2 && d < 240.) {
      float hedge = (1. - smoothstep(.04, .2, gap)) * smoothstep(.5, .62, btNoise(vW * .9 + 7.)) * (1. - smoothstep(90., 240., d));
      fc = mix(fc, btC(34., 56., 30.), hedge * .85);
    }
    alb = mix(alb, fc, fm * .92);
  }
  float clump = 0.;
  if (uForest > .01) {
    float m = smoothstep(.5, .6, btFbm(vW * .028 + 17.)) * uForest;
    if (m > 0.) {
      float c = btNoise(vW * .7), c2 = btNoise(vW * 1.9 + 4.);
      clump = m * (c * .65 + c2 * .35);
      alb = mix(alb, mix(btC(28., 52., 30.), btC(76., 106., 46.), mix(.45, smoothstep(.25, .8, c * .6 + c2 * .4), 1. - smoothstep(60., 260., d))), m * .92);
    }
  }
  if (uMeadow > 0. && d < 34.) {   // hoa lốm đốm gần máy
    vec2 fc = floor(vW * 5.), fo = fract(vW * 5.) - .5 - (vec2(btHash(fc + 7.), btHash(fc + 13.)) - .5) * .5;
    float fl = step(.9, btHash(fc)) * (1. - smoothstep(.14, .27, length(fo))) * uMeadow * near * (1. - smoothstep(10., 34., d));
    if (fl > 0.) alb = mix(alb, btHash(fc + 3.) > .5 ? btC(246., 214., 90.) : btC(236., 232., 224.), fl * smoothstep(.4, .65, btNoise(vW * .21 + 9.)));
  }
  vec3 n = vN;
  if (near > 0. || clump > 0.) n.xz += (vec2(btNoise(vW * .9), btNoise(vW * .9 + 31.)) - .5) * (.35 * near + clump * 1.2);
  return btLight(alb, normalize(n), 1. - clump * .35);
}
void main(){
  vec3 ray = vP - cameraPosition; float d = length(ray); vec3 rd = ray / d;
  float peak = uPeak > .1 ? smoothstep(.1, 6., uPeak) : 0.;
  vec3 col = vec3(0.);
  if (peak < 1.) col = btGround(d);      // núi che kín thì khỏi tính đồng ruộng
  if (peak > 0.) col = mix(col, btMount(vW, vH, d), peak);
  // nước: phản chiếu trời + đốm nắng lăn tăn
  float wet = btWater(vW), cb = 99.;
  if (uCoast > 0.) { cb = btCoastBase(vW); if (abs(cb) < 8.) cb = btCoastDist(vW); }
  if (wet > .001) {
    float t = uBtTime;
    vec2 rip = vec2(btNoise(vW * 1.3 + vec2(t * .5, t * .2)), btNoise(vW * 1.3 - vec2(t * .3, t * .45) + 9.)) - .5;
    rip += (vec2(btNoise(vW * .35 + t * .2), btNoise(vW * .35 - t * .17 + 4.)) - .5) * .7;
    rip *= (uBtNight > .5 ? .35 : 1.) / (1. + d * .022);   // xa thì mặt nước phẳng, không loang vệt
    vec3 wn = normalize(vec3(rip.x * .2, 1., rip.y * .2));
    vec3 rf = reflect(rd, wn); rf.y = abs(rf.y);
    float fr = (.06 + .94 * pow(1. - max(-rd.y, 0.), 4.)) * (uBtNight > .5 ? .55 : 1.);
    vec3 wc = mix(btC(20., 62., 70.) * (uBtNight > .5 ? .25 : 1.), btAir(rf), clamp(fr * 1.05, 0., .66));
    wc += uBtSun * pow(max(dot(rf, uBtSunDir), 0.), 120.) * (uBtNight > .5 ? .25 : 1.5);
    float foam = 0.;
    if (abs(cb) < 3.) foam = uCoast * (1. - smoothstep(0., 1.6, abs(cb + .2 + sin(t * 1.1 + vW.y * .5) * .5))) * btNoise(vW * 2. + t);
    col = mix(col, wc + foam * btLight(btC(230., 238., 240.), BT_UP, .6), wet);
  }
  float beach = uCoast * smoothstep(3.6, 1.2, cb) * (1. - wet);
  if (beach > 0.) col = mix(col, btLight(btC(214., 188., 138.) * (.85 + .3 * (d < 90. ? btNoise(vW * 2.6) : .5)), BT_UP, 1.), beach);
  // sương đọng trong thung lũng
  if (d > 40. && vH < 14.) {
    float low = .3 * exp(-max(vH, 0.) * .35) * smoothstep(40., 160., d) * smoothstep(.35, .7, btNoise(vW * .02 + uBtTime * .02));
    col = mix(col, btAir(vec3(rd.x, .02, rd.z)) * .96, low);
  }
  if (uSeaOn > .01) {                  // chân núi chìm mềm vào biển mây, không cắt thành đường
    float y = vP.y + btDrop(vP.xz) + uSea - 5.;
    if (y < 12.5) col = mix(col, btCloudTone(), (1. - smoothstep(0., 9., y - (btNoise(vW * .09) - .5) * 7.)) * uSeaOn);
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
