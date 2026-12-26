// Biển mây: mặt phồng mềm nhiều cỡ (ba lớp ảnh độ cao xoay lệch nhau + uốn toạ độ nên không thấy lặp), tự đổ bóng, không viền.
import { AIR, OUT } from '../look/glsl.js';
import { WORLD } from './glsl.js';
import { fan } from './fan.js';

const SEA = `
uniform float uSea;
uniform sampler2D uSeaMap;
float btBillow(vec2 w, float lod){
  w += vec2(uBtTime * .6, uBtTime * .15);
  vec2 q = w + (vec2(textureLod(uSeaMap, w / 730., lod).r, textureLod(uSeaMap, w / 590. + .41, lod).r) - .5) * 70.;
  float a = textureLod(uSeaMap, q / 310., lod).r;
  float b = textureLod(uSeaMap, mat2(.8, .6, -.6, .8) * q / 113. + .2, lod).r;
  float c = textureLod(uSeaMap, mat2(.28, -.96, .96, .28) * q / 41. + .7, lod).r;
  return a * 12. + b * 5.5 * (.35 + a) + c * 1.5 * (.3 + b) - 5.;
}`;
const VS = `varying vec3 vP; varying vec2 vW;
${WORLD}${SEA}
void main(){
  vec2 l = position.xz, w = btToWorld(l);
  float h = btBillow(w, clamp(log2(length(l) / 70.), 0., 5.));
  vW = w; vP = vec3(l.x, -uSea + h - btDrop(l), l.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const FS = `varying vec3 vP; varying vec2 vW;
${AIR}${WORLD}${SEA}
uniform vec3 uBtAmb;
void main(){
  vec3 ray = vP - cameraPosition; float d = length(ray); vec3 rd = ray / d;
  float lod = clamp(log2(d / 110.), 0., 5.), e = 1.4 + d * .006;
  float h = btBillow(vW, lod), hx = btBillow(vW + vec2(e, 0.), lod), hz = btBillow(vW + vec2(0., e), lod);
  vec3 n = normalize(vec3(h - hx, e * .9, h - hz));
  vec3 s = uBtSunDir;
  vec2 sd = normalize(vec2(s.x * uBtRot.x + s.z * uBtRot.y, -s.x * uBtRot.y + s.z * uBtRot.x));
  vec3 sw = normalize(vec3(sd.x, .42, sd.y));
  float over = max(btBillow(vW + sd * 5., lod) - h - 1.6, btBillow(vW + sd * 14., lod) - h - 4.5);
  float sh = 1. - smoothstep(-1.5, 3.5, over);
  float dif = clamp(dot(n, sw) * .62 + .38, 0., 1.), top = smoothstep(-1., 10., h);
  float night = step(.5, uBtNight);
  vec3 shade = uBtAmb * mix(vec3(.3, .37, .55), vec3(.58, .66, .84), top) + uBtHor * .1 + uBtUp * .14;
  vec3 lit = uBtSun * vec3(1., .9, .82) * mix(.78, .3, night);
  vec3 col = shade + lit * dif * dif * (.3 + .7 * sh) * (.45 + .55 * top);
  // ngược nắng: ánh sáng lọt qua lớp mỏng
  col += uBtSun * pow(max(dot(rd, s), 0.), 6.) * (.25 + .4 * sh) * mix(.6, .2, night);
  gl_FragColor = vec4(btFog(col, rd, d), 1.);
  ${OUT}
}`;
export function createSea(THREE, scene, U, quality) {
  const mob = quality.mobile;
  const sea = new THREE.Mesh(fan(THREE, mob ? 90 : 160, mob ? 120 : 190, 1200), new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS }));
  sea.frustumCulled = false; sea.renderOrder = -2; scene.add(sea);      // vẽ trước để núi chìm dưới mây khỏi phải tô
  return { sea, set(p) { sea.visible = p.seaOn > 0.02; } };
}
