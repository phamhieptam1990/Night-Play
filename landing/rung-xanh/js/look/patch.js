// Vá vật liệu three.js (Lambert/Standard/Phong/Basic, kể cả Instanced và Skinned): sương theo khoảng cách + sát đất, bóng lá lay trên mọi bề mặt
// (cả lưng con vật), viền sáng ngược; cờ userData: leaf (lá đung đưa, ánh nắng xuyên), cell (ô atlas theo từng bản sao), moss (rêu phủ mặt trên).
import { NOISE, AIR, DAPPLE } from './glsl.js';

export function makePatcher(U) {
  const done = new WeakSet();
  return function patch(material) {
    if (!material || done.has(material) || material.userData.noAir) return material;
    if (material.isShaderMaterial || material.isSpriteMaterial || material.isPointsMaterial || material.isLineBasicMaterial) return material;
    done.add(material);
    const { leaf = false, cell = false, moss = null, noCut = false } = material.userData, lit = !!(material.isMeshLambertMaterial || material.isMeshStandardMaterial || material.isMeshPhongMaterial);
    const prev = material.onBeforeCompile, key = material.customProgramCacheKey.bind(material);
    material.fog = false;
    material.onBeforeCompile = (sh, renderer) => {
      prev.call(material, sh, renderer);
      Object.assign(sh.uniforms, U);
      if (moss) sh.uniforms.uRxMoss = { value: moss };
      let v = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vRxW;\nuniform float uRxTime, uRxWind;\n${cell ? 'attribute float aCell;' : ''}`);
      if (leaf) v = v.replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
    float rxPh = instanceMatrix[3].x * 1.7 + instanceMatrix[3].y * 2.3 + instanceMatrix[3].z;
  #else
    float rxPh = 0.;
  #endif
  float rxBend = uv.y * uv.y * uRxWind;
  transformed.x += sin(uRxTime * 1.3 + rxPh) * .045 * rxBend; transformed.z += sin(uRxTime * 1.9 + rxPh * 1.4) * .035 * rxBend;`);
      if (cell) v = v.replace('#include <uv_vertex>', `#include <uv_vertex>
  #ifdef USE_MAP
    vMapUv = (uv + vec2(mod(aCell, 4.), 1. - floor(aCell / 4.))) * vec2(.25, .5);
  #endif`);
      sh.vertexShader = v.replace('#include <project_vertex>', `#include <project_vertex>
  vec4 rxW = vec4(transformed, 1.);
  #ifdef USE_BATCHING
    rxW = batchingMatrix * rxW;
  #endif
  #ifdef USE_INSTANCING
    rxW = instanceMatrix * rxW;
  #endif
  vRxW = (modelMatrix * rxW).xyz;`);
      let f = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRxW;
uniform float uRxDens, uRxMist, uRxDap, uRxRim, uRxTrans, uRxGround, uRxCutY;
uniform vec4 uRxCut;
${moss ? 'uniform sampler2D uRxMoss;' : ''}
${NOISE}${AIR}${DAPPLE}`);
      if (moss) f = f.replace('#include <map_fragment>', `#include <map_fragment>
  {
    vec3 wn = normalize(cross(dFdx(vRxW), dFdy(vRxW)));
    float m = rxNoise(vRxW.xy * .9 + vRxW.z * 1.3) * .6 + rxNoise(vRxW.xz * 3.7) * .4;
    float k = smoothstep(.55, .85, max(wn.y, 0.) * .7 + m * .75 + .07 * exp(-max(vRxW.y, 0.) * .35));
    vec3 mc = texture2D(uRxMoss, vRxW.xz * .42 + vRxW.y * .21).rgb;
    diffuseColor.rgb = mix(diffuseColor.rgb, mc * vec3(.55, .9, .42) + vec3(.006, .018, .004), k * .92);
  }`);
      if (leaf) f = f.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  #ifdef DOUBLE_SIDED\n    normal *= faceDirection;\n  #endif');
      if (lit) f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  float rxD = rxDapple(vRxW);
  reflectedLight.directDiffuse *= mix(1., .16 + 1.75 * rxD, uRxDap);
  reflectedLight.directSpecular *= mix(1., rxD * 1.5, uRxDap);
  ${leaf ? `{
    float back = pow(max(dot(normalize(vRxW - cameraPosition), uRxRayDir), 0.), 3.);
    reflectedLight.indirectDiffuse += diffuseColor.rgb * uRxSun * uRxTrans * (.12 + .5 * rxD + 2.2 * back);
  }` : ''}`);
      if (lit && !leaf) f = f.replace('#include <opaque_fragment>', `
  {
    float fr = pow(1. - clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.), 3.);
    vec3 upv = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
    outgoingLight += (uRxSun * .5 + uRxUp * .5) * fr * uRxRim * (.35 + .65 * max(dot(normal, upv), 0.)) * (diffuseColor.rgb * 1.6 + .05);
  }
#include <opaque_fragment>`);
      // phim: lá/cành chắn giữa máy và con vật thì tan đi (hình nón từ máy tới con vật; không đụng phần dưới chân, không đụng chính con vật)
      if (!noCut) f = f.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (uRxCut.w > 0. && vRxW.y > uRxCutY) {
    vec3 to = uRxCut.xyz - cameraPosition; float D = length(to); vec3 dir = to / D, v = vRxW - cameraPosition; float t = dot(v, dir);
    if (t > 0. && t < D - uRxCut.w * .25) {
      float q = length(v - dir * t) / (uRxCut.w * t / D + D * .015);
      if (rxNoise(gl_FragCoord.xy * .045) * .5 + rxNoise(gl_FragCoord.xy * .15) * .14 + .18 > smoothstep(.95, 1.55, q)) discard;   // mép rách tự nhiên, không lấm tấm
    }
  }`);
      sh.fragmentShader = f.replace('#include <fog_fragment>', `#include <fog_fragment>
  {
    vec3 ray = vRxW - cameraPosition; float d = length(ray); vec3 rd = ray / d;
    float far = 1. - exp(-max(d - 9., 0.) * uRxDens);
    float low = uRxMist * exp(-max(vRxW.y - uRxGround, 0.) * .75) * smoothstep(9., 24., d) * (.55 + .45 * rxNoise(vRxW.xz * .23 + uRxTime * .06));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, rxAir(rd), clamp(max(far, low), 0., 1.));
  }`);
    };
    material.customProgramCacheKey = () => key() + `|rx${+leaf}${+cell}${moss ? 1 : 0}${+lit}${+noCut}`;
    material.needsUpdate = true;
    return material;
  };
}
