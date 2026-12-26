// Vá vật liệu của con vật (Lambert/Standard/Basic, cả Instanced và Skinned): viền sáng ngược nắng ở mép cánh/lưng và tan nhẹ vào khí quyển khi ở xa.
import { NOISE, AIR } from './glsl.js';

export function makePatcher(U) {
  const done = new WeakSet();
  return function patch(material) {
    if (!material || done.has(material) || material.isShaderMaterial || material.isSpriteMaterial || material.isPointsMaterial) return material;
    done.add(material);
    const prev = material.onBeforeCompile, key = material.customProgramCacheKey.bind(material), lit = !material.isMeshBasicMaterial;
    material.fog = false;
    material.onBeforeCompile = (sh, renderer) => {
      prev.call(material, sh, renderer);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBtW;').replace('#include <project_vertex>', `#include <project_vertex>
  vec4 btW = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
    btW = instanceMatrix * btW;
  #endif
  vBtW = (modelMatrix * btW).xyz;`);
      let f = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vBtW;\nuniform float uBtRim;\n${NOISE}${AIR}`);
      if (lit) f = f.replace('#include <opaque_fragment>', `
  {
    vec3 rdw = normalize(vBtW - cameraPosition);
    float fr = pow(1. - clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.), 2.2);
    float back = .25 + .75 * pow(max(dot(rdw, uBtSunDir), 0.), 2.);
    outgoingLight += uBtSun * fr * back * uBtRim * (diffuseColor.rgb * 1.2 + .025);
    outgoingLight += diffuseColor.rgb * uBtUp * .08;
  }
#include <opaque_fragment>`);
      sh.fragmentShader = f.replace('#include <fog_fragment>', `#include <fog_fragment>
  {
    vec3 ray = vBtW - cameraPosition; float d = length(ray);
    float k = 1. - exp(-max(d - 45., 0.) * uBtDens * 1.2);
    #ifdef TONE_MAPPING
    #else
    gl_FragColor.rgb = mix(gl_FragColor.rgb, btAir(ray / d), clamp(k, 0., .55));
    #endif
  }`);
    };
    material.customProgramCacheKey = () => key() + `|bt${+lit}`;
    material.needsUpdate = true;
    return material;
  };
}
