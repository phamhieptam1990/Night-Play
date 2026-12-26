// Shader hậu kỳ: tia nắng + bụi trong nón đèn (độ phân giải thấp), lọc sáng cho bloom, ghép ảnh (ACES + sRGB một lần).
import { NOISE, LAMP } from './glsl.js';

export const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export const RAYS_FS = `varying vec2 vUv;
uniform sampler2D tDepth; uniform mat4 uInvProj, uCamWorld; uniform vec3 uEye, uDdSun, uDdSunDir;
uniform float uDdTime, uDdRays, uDdSurfY;
${NOISE}${LAMP}
float ddShaft(vec3 p){
  vec2 q = p.xz - uDdSunDir.xz / uDdSunDir.y * p.y; float t = uDdTime;
  float a = ddNoise(vec2(q.x * .55 + t * .13, q.y * .09)), b = ddNoise(vec2(q.x * 1.45 - t * .21, q.y * .17 + 5.));
  return smoothstep(.22, .72, a * (.45 + .75 * b));
}
void main(){
  vec4 v = uInvProj * vec4(vUv * 2. - 1., texture2D(tDepth, vUv).x * 2. - 1., 1.); v.xyz /= v.w;
  float end = min(length(v.xyz), 42.), start = 3.;
  vec3 rd = normalize((uCamWorld * vec4(v.xyz, 0.)).xyz);
  float st = max(end - start, 0.) / float(STEPS), d = start + st * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float sun = 0., lamp = 0.;
  for (int i = 0; i < STEPS; i++) {
    vec3 p = uEye + rd * d;
    if (uDdRays > .001 && p.y < uDdSurfY) sun += ddShaft(p) * exp(-max(d - 8., 0.) * .055 - (uDdSurfY - p.y) * .055) * smoothstep(3., 14., d);
    if (uDdLamp > .001) lamp += ddLampAt(p) * (.35 + 1.3 * ddNoise(p.xy * 1.7 + p.z + vec2(uDdTime * .12, -uDdTime * .2))) * smoothstep(4., 12., d);
    d += st;
  }
  float phase = .45 + .8 * pow(max(dot(rd, uDdSunDir), 0.), 2.);
  gl_FragColor = vec4(uDdSun * vec3(.62, .92, 1.) * sun * st * uDdRays * phase * .04 + uDdLampCol * vec3(.8, .9, 1.) * lamp * st * .00022, 1.);
}`;
export const DOWN_FS = `varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uKnee;
void main(){
  vec3 c = vec3(0.);
  c += texture2D(tSrc, vUv + uTexel * vec2(-1., -1.)).rgb; c += texture2D(tSrc, vUv + uTexel * vec2(1., -1.)).rgb;
  c += texture2D(tSrc, vUv + uTexel * vec2(-1., 1.)).rgb; c += texture2D(tSrc, vUv + uTexel * vec2(1., 1.)).rgb;
  c *= .25;
  if (!(c.r + c.g + c.b < 3000.)) c = vec3(0.);
  if (uKnee > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uKnee, uKnee * 2.4, l); c = min(c, vec3(8.)); }
  gl_FragColor = vec4(c, 1.);
}`;
export const COMP_FS = `varying vec2 vUv;
uniform sampler2D tScene, tRays, tB0, tB1, tB2, tB3; uniform vec2 uRayTexel, uBloomTexel; uniform vec3 uTint;
uniform float uBloom, uExpo, uTime, uRaysOn;
${NOISE}
vec3 soft(sampler2D t, vec2 px){ return (texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv - vec2(px.x, -px.y)).rgb) * .25; }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec3 c = texture2D(tScene, vUv).rgb;
  if (uRaysOn > .5) c += soft(tRays, uRayTexel * 1.3);
  if (uBloom > 0.) {
    vec3 b = soft(tB0, uBloomTexel) * .5 + soft(tB1, uBloomTexel * 2.) * .5;
#ifdef WIDE
    b += soft(tB2, uBloomTexel * 4.) * .45 + soft(tB3, uBloomTexel * 8.) * .4;
#endif
    c += b * uBloom;
  }
  c = aces(c * uExpo * uTint * .92);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, 1.06);                                             // đậm màu nhẹ
  vec2 q = vUv - .5; c *= 1. - .34 * smoothstep(.18, .72, dot(q, q * vec2(1.15, 1.)));
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (ddHash(gl_FragCoord.xy + fract(uTime) * 91.7) - .5) * (.006 + .018 * (1. - l));   // hạt phim + chống sọc màu
  gl_FragColor = vec4(c, 1.);
}`;
