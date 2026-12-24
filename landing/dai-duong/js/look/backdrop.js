// Nền nước đục (tam giác phủ màn) + mặt biển nhìn từ dưới: sóng, cửa sổ Snell sáng, mờ dần theo độ sâu.
import { NOISE, WATER } from './glsl.js';

const VS = `varying vec3 vDir;
void main(){ vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1., 1.); vDir = (inverse(viewMatrix) * vec4(v.xyz / v.w, 0.)).xyz; gl_Position = vec4(position.xy, 1., 1.); }`;
const FS = `varying vec3 vDir;
uniform float uDdTime, uDdSurf, uDdSurfY, uDdIce;
uniform vec3 uDdSun;
${NOISE}${WATER}
float ddWave(vec2 p){ float t = uDdTime;
  vec2 w = vec2(ddNoise(p * .21 + t * .09), ddNoise(p * .21 - t * .07 + 5.)) * 2.4;
  return ddNoise(p * .42 + w + vec2(t * .28, 0.)) * .62 + ddNoise(p * 1.13 - w + vec2(0., -t * .45)) * .27 + ddNoise(p * 2.7 + w * 2. + t * .6) * .11; }
void main(){
  vec3 dir = normalize(vDir), col = ddWater(dir);
  if (uDdSurf > .001 && dir.y > .015) {
    float h = max(uDdSurfY - cameraPosition.y, 1.), d = h / dir.y; vec2 p = cameraPosition.xz + dir.xz * d;
    float far = exp(-d * .022), w = mix(.5, ddWave(p), far);
    float win = smoothstep(.20, .62, dir.y + (w - .5) * .85);      // cửa sổ Snell: nới rộng cho vào khung hình
    float crest = pow(1. - abs(w - .52) * 2., 9.), glint = pow(max(w, 0.), 6.) * 5.;
    vec3 sky = uDdSun * vec3(.55, .9, 1.) * (.55 + glint * .8), mirror = mix(uDdDown, uDdHor, smoothstep(.3, .75, w)) + uDdUp * crest * .35;
    vec3 s = mix(mirror, sky, win) + uDdSun * pow(max(dot(dir, uDdSunDir), 0.), 14.) * (.4 + glint) * .5;
    float a = exp(-max(d - 5., 0.) * uDdDens * .75) * uDdSurf * smoothstep(.015, .2, dir.y);
    col = mix(col, s, a);
    if (uDdIce > 0.) {   // băng trôi nhìn từ dưới: mảng trắng xanh, giữa dày tối hơn, mép hắt sáng
      vec2 q = p * .16 + vec2(uDdTime * .004, 0.);
      float n = ddNoise(q) * .6 + ddNoise(q * 3.1 + 4.) * .28 + ddNoise(q * 9. + 11.) * .12;
      float ice = smoothstep(.485, .505, n), rim = ice * (1. - smoothstep(.505, .575, n));
      vec3 under = uDdUp * (1.05 + .55 * ddNoise(q * 14.)) + uDdSun * (.24 - .16 * smoothstep(.58, .78, n)) + uDdSun * rim * .8;
      col = mix(col, under, ice * uDdIce * exp(-d * .012) * smoothstep(.012, .1, dir.y));
    }
  }
  col *= 1. + (ddNoise(dir.xy * 3.5 + vec2(uDdTime * .025, 0.)) - .5) * .09;   // nước không phẳng lì
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function fullTriangle(THREE) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); return g;
}
export function createBackdrop(THREE, scene, U) {
  const m = new THREE.Mesh(fullTriangle(THREE), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, depthTest: false, depthWrite: false }));
  m.frustumCulled = false; m.renderOrder = -1000; scene.add(m); return m;
}
