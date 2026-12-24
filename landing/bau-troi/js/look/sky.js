// Phông trời vẽ trước tiên: gradient khí quyển, mặt trời/trăng, mây ti, sao, chân trời cong khi lên rất cao.
import { NOISE, AIR, OUT } from './glsl.js';

export function createSky(THREE, scene, U) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const m = new THREE.ShaderMaterial({
    uniforms: U, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 vDir; varying float vX; void main(){ vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1., 1.);'
      + ' vDir = (inverse(viewMatrix) * vec4(v.xyz / v.w, 0.)).xyz; vX = position.x; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec3 vDir; varying float vX;
uniform float uBtArc, uBtStars, uBtCirrus, uBtHead, uBtMoon;
${NOISE}${AIR}
void main(){
  vec3 rd = normalize(vDir);
  rd.y += uBtArc * vX * vX * .55; rd = normalize(rd);
  vec3 c = btAir(rd);
  float az = atan(rd.x, -rd.z) + uBtHead, y = rd.y;
  // mây ti mảnh kéo dài, nhuộm nắng
  if (uBtCirrus > .01 && y > 0.) {
    vec2 q = vec2(az * 2.2 + uBtTime * .004, y * 16. + btFbm(vec2(az * 3., y * 5.)) * 1.6);
    float cl = smoothstep(.52, .92, btFbm(q) * .7 + btFbm(q * vec2(3.1, 2.)) * .38) * smoothstep(.015, .09, y) * smoothstep(.55, .2, y);
    float s = max(dot(rd, uBtSunDir), 0.);
    vec3 cc = mix(uBtHor * 1.15, uBtSun * 1.1, .35 + .6 * pow(s, 4.));
    c = mix(c, cc * (1. - uBtNight * .55), cl * .72 * uBtCirrus);
  }
  if (uBtStars > .01) {
    float hi = smoothstep(.02, .3, y);
    vec2 s = vec2(az, y) * 130.;
    float h = btHash(floor(s));
    c += vec3(.82, .88, 1.) * step(.988, h) * smoothstep(.42, .08, length(fract(s) - .5)) * (.5 + .5 * sin(uBtTime * 1.7 + h * 90.)) * hi * uBtStars * 1.6;
    c += vec3(.16, .2, .34) * smoothstep(.55, .85, btFbm(vec2(az * 3. + y * 4., y * 7.))) * smoothstep(.1, .5, y) * uBtStars * .22 * uBtNight;
  }
  float md = distance(rd, uBtSunDir);
  if (uBtNight > .5) {
    float disc = smoothstep(.028, .024, md) * uBtMoon;
    c = mix(c, vec3(.86, .9, 1.) * (1.05 - .35 * smoothstep(.45, .7, btFbm(rd.xy * 90.))), disc);
    c += vec3(.5, .62, .95) * exp(-md * 14.) * .22 * uBtMoon;
  } else c += uBtSun * (smoothstep(.026, .018, md) * 3.5 + exp(-md * 14.) * .1) * uBtGlow;
  gl_FragColor = vec4(c, 1.);
  ${OUT}
}`
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -100; scene.add(mesh);
  return mesh;
}
