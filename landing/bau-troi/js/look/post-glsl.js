// Shader hậu kỳ: lọc sáng cho bloom (2 tầng nhỏ), ghép ảnh (ACES + sRGB một lần, loé nắng nhẹ, tối góc, hạt phim).
import { NOISE } from './glsl.js';

export const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export const DOWN_FS = `varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uKnee;
void main(){
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1., -1.)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1., -1.)).rgb
    + texture2D(tSrc, vUv + uTexel * vec2(-1., 1.)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1., 1.)).rgb;
  c *= .25;
  if (!(c.r + c.g + c.b < 3000.)) c = vec3(0.);
  if (uKnee > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uKnee, uKnee * 2.4, l); c = min(c, vec3(4.)); }
  gl_FragColor = vec4(c, 1.);
}`;
export const COMP_FS = `varying vec2 vUv;
uniform sampler2D tScene, tB0, tB1; uniform vec2 uBloomTexel, uSunUv;
uniform float uBloom, uExpo, uBtTime, uFlare;
uniform vec2 uFxaa;   // cỡ một điểm ảnh khi khử răng cưa ở đây (0 = cảnh đã có MSAA)
// khử răng cưa theo mép (FXAA gọn): chỉ chỗ tương phản mới lấy thêm mẫu dọc theo mép
float lum(vec3 c){ float l = dot(c, vec3(.299, .587, .114)); return sqrt(l / (1. + l)); }
vec3 scene(){
  vec3 m = texture2D(tScene, vUv).rgb;
  if (uFxaa.x == 0.) return m;
  float lM = lum(m), a = lum(texture2D(tScene, vUv - uFxaa * .5).rgb), b = lum(texture2D(tScene, vUv + vec2(uFxaa.x, -uFxaa.y) * .5).rgb),
    c = lum(texture2D(tScene, vUv + vec2(-uFxaa.x, uFxaa.y) * .5).rgb), d = lum(texture2D(tScene, vUv + uFxaa * .5).rgb);
  float lo = min(lM, min(min(a, b), min(c, d))), hi = max(lM, max(max(a, b), max(c, d)));
  if (hi - lo < max(.03, hi * .1)) return m;
  vec2 dir = vec2((c + d) - (a + b), (a + c) - (b + d));
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + max((a + b + c + d) * .03, .008)), -6., 6.) * uFxaa;
  vec3 n = (texture2D(tScene, vUv - dir * .17).rgb + texture2D(tScene, vUv + dir * .17).rgb) * .5;
  vec3 w = n * .5 + (texture2D(tScene, vUv - dir * .5).rgb + texture2D(tScene, vUv + dir * .5).rgb) * .25;
  float lw = lum(w);
  return lw < lo || lw > hi ? n : w;
}
${NOISE}
vec3 soft(sampler2D t, vec2 px){ return (texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv - vec2(px.x, -px.y)).rgb) * .25; }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec3 c = scene();
  if (uBloom > 0.) {
    c += (soft(tB0, uBloomTexel) * .45 + soft(tB1, uBloomTexel * 2.) * .65) * uBloom;
    // tia loé: kéo vùng sáng theo hướng mặt trời (đọc bloom nhỏ, rất rẻ)
    if (uFlare > 0.) { vec2 st = (uSunUv - vUv) / 7.; vec3 s = vec3(0.); vec2 q = vUv; for (int i = 0; i < 6; i++) { q += st; s += texture2D(tB1, q).rgb * (1. - float(i) * .13);
      } c += s * uFlare * .06; }
  }
  c = aces(c * uExpo * .86);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, 1.06);
  c *= mix(vec3(.93, .99, 1.08), vec3(1.04, 1.0, .95), smoothstep(.05, .65, l));   // bóng ngả lam, sáng ngả cam
  vec2 q = vUv - .5; c *= 1. - .34 * smoothstep(.16, .72, dot(q, q * vec2(1.15, 1.)));
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (btHash(gl_FragCoord.xy + fract(uBtTime) * 91.7) - .5) * (.005 + .012 * (1. - l));
  gl_FragColor = vec4(c, 1.);
}`;
