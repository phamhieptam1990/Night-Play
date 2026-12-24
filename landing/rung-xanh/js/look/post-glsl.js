// Shader hậu kỳ: tia nắng xuyên tán (độ phân giải thấp), lọc sáng cho bloom, ghép ảnh (ACES + sRGB một lần, tối góc, hạt phim).
import { NOISE } from './glsl.js';

export const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export const RAYS_FS = `varying vec2 vUv;
uniform sampler2D tDepth; uniform mat4 uInvProj, uCamWorld; uniform vec3 uEye, uRxSun, uRxRayDir;
uniform float uRxTime, uRxRays;
${NOISE}
float shaft(vec3 p){
  vec2 q = p.xz - uRxRayDir.xz / uRxRayDir.y * p.y;
  float a = rxNoise(vec2(q.x * .6 + uRxTime * .03, q.y * .24)), b = rxNoise(vec2(q.x * 1.6 - uRxTime * .05, q.y * .5 + 5.));
  return smoothstep(.5, .8, a * .7 + b * .42);
}
void main(){
  vec4 v = uInvProj * vec4(vUv * 2. - 1., texture2D(tDepth, vUv).x * 2. - 1., 1.); v.xyz /= v.w;
  float end = min(length(v.xyz), 36.), start = 5.;
  vec3 rd = normalize((uCamWorld * vec4(v.xyz, 0.)).xyz);
  float st = max(end - start, 0.) / float(STEPS), d = start + st * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float sum = 0.;
  for (int i = 0; i < STEPS; i++) { vec3 p = uEye + rd * d; sum += shaft(p) * exp(-max(d - 12., 0.) * .06); d += st; }
  float phase = .55 + .9 * pow(max(dot(rd, uRxRayDir), 0.), 2.);
  gl_FragColor = vec4(uRxSun * sum * st * uRxRays * phase * .012, 1.);
}`;
export const DOWN_FS = `varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uKnee;
void main(){
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1., -1.)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1., -1.)).rgb
    + texture2D(tSrc, vUv + uTexel * vec2(-1., 1.)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1., 1.)).rgb;
  c *= .25;
  if (!(c.r + c.g + c.b < 3000.)) c = vec3(0.);
  if (uKnee > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uKnee, uKnee * 2.2, l); c = min(c, vec3(6.)); }
  gl_FragColor = vec4(c, 1.);
}`;
export const COMP_FS = `varying vec2 vUv;
uniform sampler2D tScene, tRays, tB0, tB1; uniform vec2 uRayTexel, uBloomTexel;
uniform float uBloom, uExpo, uRxTime, uRaysOn;
${NOISE}
vec3 soft(sampler2D t, vec2 px){ return (texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv - vec2(px.x, -px.y)).rgb) * .25; }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec3 c = texture2D(tScene, vUv).rgb;
  if (uRaysOn > .5) c += soft(tRays, uRayTexel * 1.4);
  if (uBloom > 0.) c += (soft(tB0, uBloomTexel) * .5 + soft(tB1, uBloomTexel * 2.) * .7) * uBloom;
  c = aces(c * uExpo * .9);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, .9);
  c *= mix(vec3(.92, 1.0, 1.07), vec3(1.05, 1.0, .93), smoothstep(.05, .6, l));      // tối ngả lục lam, sáng ngả vàng
  vec2 q = vUv - .5; c *= 1. - .42 * smoothstep(.14, .7, dot(q, q * vec2(1.15, 1.)));
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (rxHash(gl_FragCoord.xy + fract(uRxTime) * 91.7) - .5) * (.006 + .016 * (1. - l));
  gl_FragColor = vec4(c, 1.);
}`;
