// Phông xa vẽ sau cùng lớp: cùng màu sương với vật ở xa, thêm đốm sáng qua tán, bóng tán xa và (tầng vượt) mây thấp, chân trời.
import { NOISE, AIR } from './glsl.js';

export function createSky(THREE, scene, U) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const m = new THREE.ShaderMaterial({
    uniforms: U, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 vDir; void main(){ vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1., 1.);'
      + ' vDir = (inverse(viewMatrix) * vec4(v.xyz / v.w, 0.)).xyz; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec3 vDir;
uniform float uRxSky, uRxCamY, uRxNight;
${NOISE}${AIR}
float fbm(vec2 p){ return rxNoise(p) * .55 + rxNoise(p * 2.3 + 7.) * .3 + rxNoise(p * 5.1 + 3.) * .15; }
void main(){
  vec3 rd = normalize(vDir), c = rxAir(rd);
  float az = atan(rd.x, -rd.z);
  // trong rừng: mảng lá xa và khoảng trời lọt qua tán
  float in_ = 1. - uRxSky;
  if (in_ > .01) {
    float far = fbm(vec2(az * 7., rd.y * 9. + uRxCamY * .09)), hole = fbm(vec2(az * 15. + 4., rd.y * 19. + uRxCamY * .2 + sin(uRxTime * .25) * .05));
    c *= 1. - .42 * in_ * smoothstep(.45, .72, far);
    c += uRxSun * in_ * smoothstep(.6, .82, hole) * smoothstep(-.06, .5, rd.y) * (uRxNight > .5 ? .09 : .42);
    float trunk = smoothstep(.62, .78, rxNoise(vec2(az * 26. + rxNoise(vec2(rd.y * 4., az * 3.)) * 1.2, 1.5)));
    c *= 1. - .22 * in_ * trunk;
  }
  if (uRxSky > .01) {
    float y = rd.y + .02;
    float cl = smoothstep(.48, .78, fbm(vec2(az * 3.2 + uRxTime * .006, y * 17.))) * smoothstep(.0, .06, y) * smoothstep(.34, .1, y);
    vec3 cc = mix(uRxHor, uRxSun, uRxNight > .5 ? .25 : .75) * (uRxNight > .5 ? 1.25 : 1.12);
    c = mix(c, cc, cl * .8 * uRxSky);
    float ridge = .004 + .03 * fbm(vec2(az * 4.5, 2.));
    c = mix(c, mix(uRxHor, uRxDown, .55), smoothstep(ridge + .004, ridge - .004, rd.y) * smoothstep(-.12, -.02, rd.y) * uRxSky * .65);
    if (uRxNight > .5) {
      vec2 s = vec2(az, rd.y) * 160.;
      c += vec3(.8, .86, 1.) * step(.992, rxHash(floor(s))) * smoothstep(.45, .1, length(fract(s) - .5)) * smoothstep(.06, .2, rd.y) * uRxSky;
      float md = distance(rd, normalize(vec3(.22, .2, -.95)));
      c += vec3(.8, .87, 1.) * (smoothstep(.024, .02, md) * 1.1 + exp(-md * 18.) * .22) * uRxSky;
    }
  }
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -100; scene.add(mesh);
  return mesh;
}
