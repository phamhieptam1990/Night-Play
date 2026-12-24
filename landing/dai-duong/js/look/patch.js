// Vá vật liệu three.js: hấp thụ nước + vân sáng + đèn tàu + viền sáng. Nối tiếp onBeforeCompile/customProgramCacheKey sẵn có.
import { NOISE, WATER, CAUSTIC, LAMP } from './glsl.js';

const WORLD_VS = `#include <project_vertex>
{ vec4 ddW = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
ddW = instanceMatrix * ddW;
#endif
vDdWp = (modelMatrix * ddW).xyz; vDdOp = position; }`;
// màu riêng theo vật liệu (trước khi chiếu sáng): khử màu, nhuộm, loang đốm
const ALBEDO = `#include <alphatest_fragment>
{
  float ddLum = dot(diffuseColor.rgb, vec3(.3, .59, .11));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(ddLum), uDdFx.x) * uDdTint;
  // tô phủ màu da (cá heo trắng hồng): mắt và khe tối giữ nguyên
  diffuseColor.rgb = mix(diffuseColor.rgb, uDdTint * (0.78 + ddLum), uDdFx.w * smoothstep(0.004, 0.03, ddLum));
  if (uDdFx.y > 0.001) {
    float ddM = ddNoise(vDdOp.xy * 9.0 + vDdOp.z * 5.0) * 0.65 + ddNoise(vDdOp.xz * 31.0 + vDdOp.y * 17.0) * 0.35;
    diffuseColor.rgb *= 1.0 + (ddM - 0.5) * uDdFx.y * 2.0;
  }
}`;
const LIT = `
outgoingLight -= totalEmissiveRadiance * (1.0 - uDdEmis);
{
  vec3 ddN_ = inverseTransformDirection(normal, viewMatrix), ddV = normalize(cameraPosition - vDdWp), ddAlb = diffuseColor.rgb;
  if (uDdCaus > 0.001) {
    float ddUpF = smoothstep(-0.15, 0.75, ddN_.y);
    float ddC = ddCaustic(vDdWp.xz * 1.15 + vDdWp.y * vec2(0.45, 0.3), uDdTime);
    outgoingLight += (ddAlb + 0.02) * uDdSun * ((ddC * 1.6 - 0.18) * ddUpF * uDdCaus);
  }
  if (uDdLamp > 0.001) {
    vec3 ddL = normalize(uDdLampPos - vDdWp);
    float ddNL = dot(ddN_, ddL), ddDif = mix(max(ddNL * 0.8 + 0.2, 0.0), pow(ddNL * 0.5 + 0.5, 1.6), uDdMat.z);
    float ddI = ddLampAt(vDdWp), ddSp = pow(max(dot(ddN_, normalize(ddL + ddV)), 0.0), 28.0) * uDdMat.x * (1.0 - uDdFx.z);
    vec3 ddLit = uDdLampCol * ddI * ((ddAlb * 0.9 + 0.025) * ddDif + ddSp * 0.09);
    ddLit *= exp(-vec3(0.042, 0.008, 0.0) * max(length(uDdLampPos - vDdWp) - 4.0, 0.0));   // nước hút đỏ trên đường đi của đèn
    outgoingLight += ddLit / (1.0 + ddLit * 0.55);   // nén vùng sáng: vật màu rực không cháy
  }
  // ánh nước hắt: mặt khuất nắng nhận màu nước xung quanh, không thành mảng đen (chỉ bật trong phim)
  vec3 ddB = mix(uDdHor, uDdUp, 0.4);
  outgoingLight += (ddAlb * 0.85 + 0.018) * mix(ddB, vec3(dot(ddB, vec3(.33))), 0.65) * uDdFill * (1.0 - 0.7 * max(ddN_.y, 0.0));   // bớt ám xanh để cam/đỏ không ngả ô-liu
  float ddF = 1.0 - abs(dot(ddN_, ddV));
  outgoingLight += ddAlb * vec3(0.62, 0.7, 0.86) * uDdSss * (0.55 + 0.75 * ddF);   // da mỏng cho sáng xuyên: mặt khuất không thành mảng đen
  // đáy trong vùng tối không có viền (nếu không, mặt nhìn xiên thành mảng xanh phẳng)
  outgoingLight += uDdRim * (ddF * ddF * ddF) * (0.45 + 0.55 * max(ddN_.y, 0.0)) * uDdMat.y * (1.0 - uDdFx.z * uDdLamp);
  // thân trong mờ (sứa): giữa gần trong suốt, mép sáng
  if (uDdMat.w > 0.001) {
    diffuseColor.a *= mix(1.0, 0.16 + 1.7 * ddF * ddF, uDdMat.w);
    outgoingLight += vec3(0.16, 0.3, 0.46) * (ddF * ddF) * uDdMat.w;
  }
}
// mặt có pháp tuyến hỏng (0) cho ra NaN/Inf -> bloom loang thành đốm trắng; thay bằng màu nền của chính nó
if (!(outgoingLight.r + outgoingLight.g + outgoingLight.b < 3000.0)) outgoingLight = diffuseColor.rgb * 0.3;
#include <opaque_fragment>`;

// thông số bề mặt riêng từng vật liệu: ddMat = (bóng, viền, tán xạ mềm, trong mờ), ddFx = (khử màu, loang đốm, là đáy), ddTint
export function lookOf(THREE, mat) {
  return (mat.userData.ddLook ||= { sss: { value: 0 }, mat: new THREE.Vector4(1, 1, 0, 0), fx: new THREE.Vector4(0, 0, 0, 0), tint: new THREE.Vector3(1, 1, 1) });
}

export function makePatcher(U, THREE) {
  const done = new WeakSet();
  function patch(mat) {
    if (!mat || done.has(mat)) return mat;
    done.add(mat);
    const sprite = !!mat.isSpriteMaterial, lit = !!(mat.isMeshLambertMaterial || mat.isMeshStandardMaterial || mat.isMeshPhongMaterial || mat.isMeshToonMaterial);
    if (mat.userData.ddNoPatch || mat.isShaderMaterial || !(sprite || lit || mat.isMeshBasicMaterial || mat.isPointsMaterial || mat.isLineBasicMaterial)) return mat;
    const prev = mat.onBeforeCompile, own = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey');
    const prevKey = own ? mat.customProgramCacheKey.call(mat) : String(prev);
    const add = mat.blending === 2 /* AdditiveBlending */, phase = { value: Math.random() * 6.28 };
    mat.fog = false;
    const own_ = lit ? lookOf(THREE, mat) : null;
    mat.onBeforeCompile = function (sh, renderer) {
      prev.call(this, sh, renderer); Object.assign(sh.uniforms, U);
      if (sprite) {   // quầng phát quang: nhỏ, mờ, có nhịp
        sh.uniforms.uDdPh = phase;
        sh.fragmentShader = 'uniform float uDdHalo, uDdTime, uDdPh;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
          '#include <opaque_fragment>\ngl_FragColor.a *= uDdHalo * (0.55 + 0.45 * sin(uDdTime * 1.3 + uDdPh));');
        return;
      }
      sh.vertexShader = 'varying vec3 vDdWp, vDdOp;\n' + sh.vertexShader.replace('#include <project_vertex>', WORLD_VS);
      let head = 'varying vec3 vDdWp, vDdOp;\n' + WATER, fs = sh.fragmentShader;
      if (lit) {
        Object.assign(sh.uniforms, { uDdMat: { value: own_.mat }, uDdFx: { value: own_.fx }, uDdTint: { value: own_.tint }, uDdSss: own_.sss });
        head += 'uniform float uDdTime, uDdCaus, uDdEmis, uDdSss, uDdFill;\nuniform vec3 uDdSun, uDdRim, uDdTint;\nuniform vec4 uDdMat, uDdFx;\n' + NOISE + CAUSTIC + LAMP;
        fs = fs.replace('#include <alphatest_fragment>', ALBEDO).replace('#include <opaque_fragment>', LIT);
      }
      const out = add ? 'gl_FragColor.rgb *= exp(-(uDdAbs + uDdDens) * max(length(vDdWp - cameraPosition) - uDdNear, 0.0));'
        : 'gl_FragColor.rgb = ddThrough(gl_FragColor.rgb, vDdWp, cameraPosition);';
      sh.fragmentShader = head + fs.replace('#include <tonemapping_fragment>', out + '\n#include <tonemapping_fragment>');
    };
    mat.customProgramCacheKey = () => prevKey + '|ddw' + (sprite ? 's' : lit ? 'l' : 'b') + (add ? 'a' : '');
    mat.needsUpdate = true;
    return mat;
  }
  patch.uniforms = U;
  return patch;
}
