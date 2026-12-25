// Uniform + mã shader dùng chung: màu nước phía sau, sương theo chiều sâu, viền sáng, hoà tan khi chuyển chặng.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { uniformMau } from './mau.js';

export const U = {
  ...uniformMau(),   // màu theo bộ (mau.js)
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(1, 1) },
  uHor: { value: 0 },       // chân trời (toạ độ màn) cho cảnh trên cạn
  uDiu: { value: 0 },       // 1 = trang Bệnh: nắng đổ lệch sang giữa, góc sau tựa và vùng chữ sâu màu hơn
  uLine: { value: 1.4 },     // mép mặt nước theo toạ độ màn (0 đáy .. 1 đỉnh); >1 = ngập hẳn, <0 = trên cạn
  uHalo: { value: new THREE.Vector3(0.69, 0.53, 0) },   // vầng nước sáng sau tôm: x, y trên màn và độ mạnh
  uFogNear: { value: 9 },
  uFogFar: { value: 24 },
  uPick: { value: 0 },      // 1 = vẽ mã bộ phận để dò chạm
};

export const BG_GLSL = `
uniform float uTime, uLine, uHor, uDiu; uniform vec2 uRes; uniform vec3 uHalo;
uniform vec3 uSau, uMid, uUp, uTop, uRay, uGlow, uLineCol, uRimLo, uGlassLo, uGlassHi, uMote, uBed, uPondFar, uPondNear, uPondTop, uPondMid;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 waterCol(vec2 uv){
  float top = min(uLine, 1.0);
  float d = clamp(uv.y / max(top, .25), 0., 1.);
  // sâu: rêu ngả lam; gần mặt: vàng nắng
  vec3 c = mix(uSau, uMid, smoothstep(0.,.55,d));
  c = mix(c, uUp, smoothstep(.45,.88,d));
  c = mix(c, uTop, smoothstep(.78,1.08,d));
  float asp = uRes.x / uRes.y;
  vec2 s = vec2((uv.x - mix(.18, asp > 1. ? .55 : .95, uDiu))*asp, uv.y-(top+.22));
  float a = atan(s.x, -s.y), len = length(s);
  float sway = sin(uTime*.23 + a*4.)*.7;
  float r1 = vn(vec2(a*31. + sway, uTime*.085));
  float r2 = vn(vec2(a*83. - uTime*.12 + sway, 5.3));
  float ray = pow(r1,3.5) * (.25 + 1.5*r2*r2);
  ray *= .35 + 1.0*vn(vec2(a*13., len*2.6 - uTime*.13));
  c += uRay * ray * exp(-len*1.15) * smoothstep(.0,.6,d) * .95;
  c += uGlow * exp(-dot(s,s)*2.0) * .60;
  if (uDiu > 0.) {   // góc trên trái (sau tựa; màn dọc là cả dải trên) và vùng đặt chữ: nước sâu hơn
    float goc = smoothstep(.62, .82, uv.y) * (1. - smoothstep(asp > 1. ? .3 : .75, asp > 1. ? .6 : 1.15, uv.x));
    c = mix(c, uMid * .85, uDiu * goc * .92);
    float chu = asp > 1. ? smoothstep(.42, .56, uv.x) : 1. - smoothstep(.45, .6, uv.y);
    c *= 1. - uDiu * chu * .38;
  }
  vec2 h = (uv - uHalo.xy) * vec2(asp, 1.35) / min(asp, 1.);
  c += (uUp * .55 + uGlow * .28) * exp(-dot(h,h) * (asp > 1. ? 5.5 : 9.)) * uHalo.z;
  return c;
}
vec3 skyCol(vec2 uv){
  float base = max(uLine, uHor);
  float y = clamp((uv.y - base) / max(1.-base, .2), 0., 1.);
  vec3 c = mix(vec3(.99,.80,.52), vec3(.90,.80,.66), smoothstep(0.,.3,y));
  c = mix(c, vec3(.42,.56,.66), smoothstep(.2,1.,y));
  vec2 q = vec2(uv.x*uRes.x/uRes.y*2.2 + uTime*.012, uv.y*7.);
  float cl = vn(q)*.62 + vn(q*2.7)*.26 + vn(q*6.1)*.12;
  c = mix(c, vec3(1.,.90,.72), smoothstep(.55,.9,cl)*.55*(1.-y*.6));
  c += vec3(.22,.12,.01) * exp(-length(vec2(uv.x-.2, (y-.04)*1.6))*3.);
  // dưới chân trời là đất, để lúc chuyển cảnh không loá một màu trời
  c = mix(c, vec3(.15,.11,.062), smoothstep(0., .2, uHor - uv.y));
  return c;
}
vec3 backCol(vec2 uv){
  float wave = sin(uv.x*37.+uTime*1.7)*.004 + sin(uv.x*91.-uTime*2.3)*.002;
  float l = uLine + wave;
  vec3 c = uv.y < l ? waterCol(uv) : skyCol(uv);
  c += uLineCol * exp(-abs(uv.y-l)*210.) * step(-.05,uLine) * step(uLine,1.05);
  return c;
}
`;

// vật liệu chuẩn vẽ tuyến tính vào bộ đệm; tự làm tông phim + sRGB để khớp màu nền (nền ghi thẳng sRGB)
export const TONE_GLSL = `
vec3 toneSRGB(vec3 x){ x = (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
  return pow(clamp(x,0.,1.), vec3(1./2.2)); }
`;

/** Vá MeshStandard: tông màu, vệt nắng loang, viền sáng, sáng bộ phận (aPart), sương và hoà tan theo uFade. */
export function patch(mat, fade, opt = {}) {
  mat.userData.fade = fade;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uFade: fade }, opt.uniforms || {});
    let vs = 'varying float vDist; varying vec3 vW;\n' + (opt.part ? 'attribute float aPart; varying float vPart;\n' : '') + (opt.vsHead || '') + sh.vertexShader;
    if (opt.vsMain) vs = vs.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + opt.vsMain);
    vs = vs.replace('#include <project_vertex>', `#include <project_vertex>
      ${opt.vsPost || ''}
      vDist = -mvPosition.z;
      vW = (inverse(viewMatrix) * mvPosition).xyz;
      ${opt.part ? 'vPart = aPart;' : ''}`);
    sh.vertexShader = vs;
    let fs = 'varying float vDist; varying vec3 vW; uniform float uFade, uFogNear, uFogFar;\n' + BG_GLSL + TONE_GLSL +
      (opt.part ? 'varying float vPart; uniform float uHi, uHiK, uPick;\n' : '') + (opt.fsHead || '') + sh.fragmentShader;
    fs = fs.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      {
        vec2 suv = gl_FragCoord.xy / uRes;
        float wet = step(suv.y, uLine);
        vec3 wN = normalize((vec4(normal,0.) * viewMatrix).xyz);
        vec2 q = vW.xz*1.9 + vW.y*.6;
        float ca = 1. - clamp(abs(vn(q + uTime*.32) - vn(q*1.37 - uTime*.27 + 7.1))*3.2, 0., 1.);
        gl_FragColor.rgb *= 1. + wet * pow(ca, 5.) * ${(opt.caustic ?? 0.8).toFixed(2)} * smoothstep(-.1,.8,wN.y);
        float fr = pow(1. - clamp(abs(dot(normal, normalize(vViewPosition))),0.,1.), 2.6);
        gl_FragColor.rgb += ${(opt.rim ?? 1).toFixed(2)} * fr * (vec3(1.05,1.0,.62) * smoothstep(-.15,.9,wN.y) * .55 + uRimLo * .35);
        ${opt.fsMain || ''}
        ${opt.tint ? 'gl_FragColor.rgb *= uBed;' : ''}
        gl_FragColor.rgb = toneSRGB(gl_FragColor.rgb);
        ${opt.part ? `if (uHi > .5 && abs(vPart-uHi) < .5) {
          float pulse = .8 + .2*sin(uTime*6.);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.86,.45), uHiK*.42*pulse) + vec3(.16,.11,.02)*uHiK*pulse + fr*uHiK*vec3(.7,.55,.2);
        }` : ''}
        float fog = smoothstep(uFogNear, uFogFar, vDist) * wet;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, backCol(suv), fog);
        ${opt.haze ? `gl_FragColor.rgb = mix(gl_FragColor.rgb, skyCol(vec2(suv.x, max(uLine,uHor)+.03)), smoothstep(${opt.haze[0].toFixed(1)}, ${opt.haze[1].toFixed(1)}, vDist) * (1.-wet));` : ''}
        gl_FragColor.rgb = mix(backCol(suv), gl_FragColor.rgb, uFade);
        ${opt.shell ? 'gl_FragColor.a = clamp(.13 + fr*.9, 0., .8) * uFade; gl_FragColor.rgb = mix(vec3(.62,.72,.56), vec3(.95,.97,.78), fr);' : ''}
        ${opt.part ? 'if (uPick > .5) gl_FragColor = vec4(vPart/16., 0., 0., 1.);' : ''}
      }`);
    sh.fragmentShader = fs;
  };
  mat.customProgramCacheKey = () => 'tom' + (opt.key || '') + (opt.part ? 'p' : '') + (opt.rim ?? 1) + ':' + (opt.caustic ?? .8) + (opt.haze || '') + (opt.shell ? 's' : '') + (opt.tint ? 't' : '');
  return mat;
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }

export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.skeleton) o.skeleton.dispose();
    for (const m of [].concat(o.material || [])) {
      for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose();
      for (const k in m.uniforms) if (m.uniforms[k].value?.isTexture) m.uniforms[k].value.dispose();
      m.dispose();
    }
    if (o.isInstancedMesh) o.dispose();
  });
}
