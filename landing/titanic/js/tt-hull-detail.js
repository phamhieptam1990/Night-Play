// Chi tiết thép thân tàu bằng shader (không tốn texture): hàng tôn chồng lớp (strake 1,83 m), mối nối dọc so le, hàng đinh tán, vệt gỉ chảy từ hàng đinh, sơn đen tróc nhẹ, rong/bám ở phần sơn đỏ.
// Toạ độ mẫu lấy theo hệ TÀU (nghịch đảo ma trận nhóm mô hình) nên không "bơi" khi tàu chòng chành. Mức xa tự mờ dần (fwidth) để không nhấp nháy. Dùng cho vật liệu *-hull*.
import * as THREE from 'three';

const NOISE = `float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }`;
const HFUN = `
float hullH(vec3 p, float fw) {
  float sy = p.y / 1.83, st = fract(sy), idx = floor(sy);
  float gy = min(st, 1.0 - st) * 1.83, lod = 1.0 - smoothstep(0.05, 0.3, fw);
  float seam = smoothstep(0.045, 0.0, gy) * (0.35 + 0.65 * lod);
  float px = p.x / 7.2 + idx * 0.37, gx = min(fract(px), 1.0 - fract(px)) * 7.2, butt = smoothstep(0.035, 0.0, gx);
  float rl = 1.0 - smoothstep(0.012, 0.05, fw);
  float rdx = abs(fract(p.x / 0.14) - 0.5) * 0.14, ry = min(abs(gy - 0.12), abs(gy - 0.22)), rivets = smoothstep(0.034, 0.012, length(vec2(rdx, ry))) * rl;
  float ry2 = abs(gx - 0.11), rivets2 = smoothstep(0.034, 0.012, length(vec2(abs(fract(p.y / 0.14) - 0.5) * 0.14, ry2))) * rl;
  float wav = (vn(p.xy * vec2(0.35, 0.5)) - 0.5) * 0.35 * lod;
  return -seam * 0.55 - butt * 0.45 + (rivets + rivets2) * 0.5 + wav;
}`;
const BLACK = `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.7 + 0.012, wear * 0.45);
    diffuseColor.rgb = mix(diffuseColor.rgb, rust, drip * 0.22); diffuseColor.rgb += smoothstep(0.035, 0.0, gy) * 0.05 * lod;`;
const WHITE = 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.50, 0.40), drip * 0.35); diffuseColor.rgb *= 1.0 - 0.1 * wear;';
const RED = 'diffuseColor.rgb *= 0.93 + 0.07 * cc;';
function patch(shader, uInv, lite, kind) {
  shader.uniforms.uInv = uInv;
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv; varying vec3 vL;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = (uInv * modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL;\n${NOISE}\n${HFUN}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
  { float fw = max(fwidth(vL.x), fwidth(vL.y)); float lod = 1.0 - smoothstep(0.05, 0.4, fw);
    float cc = vn(vL.xy * vec2(0.9, 0.12)) , dr = vn(vec2(vL.x * 9.0, vL.y * 0.2)); float gy = min(fract(vL.y / 1.83), 1.0 - fract(vL.y / 1.83)) * 1.83;
    float drip = smoothstep(0.7, 0.95, dr) * exp(-gy * 2.2) * lod; float wear = smoothstep(0.5, 0.9, vn(vL.xy * vec2(0.5, 0.9) + 7.0)) * lod;
    vec3 rust = vec3(0.36, 0.17, 0.09); float pl = hh(vec2(floor(vL.y / 1.83), floor(vL.x / 7.2 + floor(vL.y / 1.83) * 0.37))); diffuseColor.rgb *= 0.78 + 0.5 * pl;
    ${kind === 'black' ? BLACK : kind === 'white' ? WHITE : RED} }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float fw = max(fwidth(vL.x), fwidth(vL.y)); float h = hullH(vL, ${lite ? '1.0' : 'fw'}); vec2 d = vec2(dFdx(h), dFdy(h)) * ${lite ? '0.5' : '1.2'};
    normal = perturbNormalArb(-vViewPosition, normal, d, faceDirection); }`);
}
export function detailHull(root, q) {
  const uInv = { value: new THREE.Matrix4() }, dummy = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1), lite = !!q.mobile, done = new Set();
  dummy.needsUpdate = true;
  root.traverse((o) => {
    const m = o.isMesh && o.material, n = m && m.name; if (!n || !/-hull/.test(n) || /^yellow/.test(n)) return;
    const kind = /^black/.test(n) ? 'black' : /^white/.test(n) ? 'white' : 'red';
    if (!done.has(m)) { done.add(m); if (kind === 'black') { m.roughness = 0.5; m.metalness = 0.08; m.color && m.color.multiplyScalar(1.5); } m.bumpMap = dummy; m.bumpScale = 0;
      m.onBeforeCompile = (sh) => patch(sh, uInv, lite, kind); m.customProgramCacheKey = () => 'ttHull-' + kind + (lite ? 'L' : 'H'); m.needsUpdate = true; }
    o.onBeforeRender = () => { uInv.value.copy(root.matrixWorld).invert(); };
  });
}
