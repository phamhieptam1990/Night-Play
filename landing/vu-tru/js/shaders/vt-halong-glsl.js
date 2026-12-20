// Vịnh Hạ Long (cảnh dựng): bầu trời theo giờ (mây nhuộm nắng), mặt nước phản chiếu + sóng nhẹ + vệt nắng, đá/thuyền có sương xa gần. HDR, hậu kỳ lo tông màu.
import { DOME_VS } from './vt-terrain-glsl.js';
export { DOME_VS };
const HASH = `float hs(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }`;
const SKY = `uniform vec3 uSun, uHor, uZen, uGlow; uniform float uTime, uOver;
vec3 skyCol(vec3 d){
  float up = clamp(d.y, 0.0, 1.0), mu = max(dot(d, uSun), 0.0);
  vec3 c = mix(uHor, uZen, pow(up, 0.42));
  c += uGlow * (pow(mu, 5.0) * 0.32 + pow(mu, 40.0) * 0.8 + pow(mu, 700.0) * 2.5) + uGlow * smoothstep(0.99985, 0.99997, mu) * 14.0;
  return mix(c, uHor * 0.82, smoothstep(0.0, -0.22, d.y));
}
vec3 skyCloud(vec3 d){
  vec3 c = skyCol(d); float up = d.y; if (up < 0.01) return c;
  vec2 p = d.xz / (up + 0.18) * 0.9 + vec2(uTime * 0.004, 0.0); float f = fbm(p * 1.3), g = fbm(p * 3.1 + 4.0);
  float m = smoothstep(0.48, 0.82, f * 0.8 + g * 0.3) * smoothstep(0.0, 0.2, up) * (1.0 - 0.5 * smoothstep(0.55, 1.0, up));
  m = mix(m, smoothstep(0.0, 0.12, up) * (0.9 + 0.1 * g), uOver);
  float mu = max(dot(d, uSun), 0.0); vec3 lit = mix(uZen * 0.9 + uHor * 0.2, uGlow * 0.9 + uHor * 0.7, clamp(pow(mu, 1.6) * 1.4 + 0.2, 0.0, 1.0));
  lit = mix(lit, vec3(dot(lit, vec3(0.3, 0.59, 0.11))) * 0.9, uOver * 0.85);
  return mix(c, lit * (0.7 + 0.5 * g), m * 0.85);
}`;
export const HL_SKY_FS = `${HASH}\n${SKY}\nvarying vec3 vD; void main(){ gl_FragColor = vec4(skyCloud(normalize(vD)), 1.0); }`;

export const HL_WATER_VS = `varying vec3 vW; varying vec4 vR; uniform mat4 uTexM; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vR = uTexM * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const HL_WATER_FS = `${HASH}\n${SKY}
uniform sampler2D tRefl; uniform float uRefl, uFogD; uniform vec3 uDeep, uShallow, uFog; varying vec3 vW; varying vec4 vR;
vec2 waves(vec2 p, float t){
  vec2 g = vec2(0.0); const vec4 W[6] = vec4[6](vec4(0.95, 0.31, 0.55, 0.055), vec4(-0.4, 0.92, 0.8, 0.04), vec4(0.7, -0.7, 1.3, 0.025), vec4(-0.96, -0.28, 2.1, 0.016), vec4(0.2, 0.98, 3.4, 0.009), vec4(0.55, 0.83, 5.5, 0.005));
  for (int i = 0; i < 6; i++) { vec2 dd = normalize(W[i].xy); float k = W[i].z, ph = dot(dd, p) * k + t * sqrt(9.8 * k) * 0.9; g += dd * cos(ph) * W[i].w * k; } return g;
}
void main(){
  vec3 V = cameraPosition - vW; float d = length(V); V /= d; vec2 g = waves(vW.xz, uTime) / (1.0 + d * 0.012) * 1.5; g += (vec2(vn(vW.xz * 2.3 + uTime * 0.2), vn(vW.xz * 2.3 + 9.0 - uTime * 0.17)) - 0.5) * 0.045 / (1.0 + d * 0.03);
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); vec3 R = reflect(-V, N); R.y = abs(R.y);
  float F = 0.03 + 0.97 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.2); F = clamp(F * 1.25, 0.0, 1.0);
  vec3 sky = skyCloud(R);
  if (uRefl > 0.5) { vec2 uv = vR.xy / vR.w + N.xz * 0.035; vec4 rf = texture2D(tRefl, uv); sky = mix(sky, rf.rgb, rf.a); }
  float sn = max(dot(R, uSun), 0.0);
  vec3 body = mix(uDeep, uShallow, 0.2 + 0.5 * smoothstep(0.0, 0.8, dot(N, V))) * (0.45 + 0.7 * max(uSun.y, 0.05));
  vec3 col = mix(body, sky, F) + uGlow * (pow(sn, 260.0) * 7.0 + pow(sn, 28.0) * 0.25) * F;
  float f = 1.0 - exp(-pow(d * uFogD, 1.5)); col = mix(col, uFog, clamp(f, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`;

export const HL_LIT_VS = `attribute vec3 color; varying vec3 vW; varying vec3 vN; varying vec3 vC; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vC = color; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const HL_LIT_FS = `${HASH}
uniform vec3 uSun, uSunCol, uAmbSky, uAmbGnd, uFog, uHor; uniform float uFogD, uClip; varying vec3 vW; varying vec3 vN; varying vec3 vC;
void main(){
  if (uClip > 0.5 && vW.y < -0.05) discard;
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float dd = length(vW - cameraPosition);
  { vec3 T = normalize(cross(N, vec3(0.0, 1.0, 0.0)) + vec3(0.0001)), B = cross(N, T); float k = 1.0 - smoothstep(60.0, 700.0, dd); vec2 q = vec2(vW.x + vW.z, vW.y * 1.7) * 0.8;
    float h0 = vn(q), hx = vn(q + vec2(0.3, 0.0)), hy = vn(q + vec2(0.0, 0.3)), g0 = vn(q * 3.3 + 5.0), gx = vn(q * 3.3 + vec2(5.8, 5.0)), gy = vn(q * 3.3 + vec2(5.0, 5.8));
    N = normalize(N + (T * ((hx - h0) * 1.7 + (gx - g0) * 1.1) + B * ((hy - h0) * 1.2 + (gy - g0) * 0.8)) * (0.2 + 0.4 * k)); }
  float ndl = dot(N, uSun), lit = max(ndl, 0.0) * 0.85 + max(ndl * 0.5 + 0.5, 0.0) * 0.15;
  float n = vn(vW.xz * 0.35 + vW.y * 0.21), n2 = vn(vW.xz * 1.9 + vW.y * 1.3); vec3 base = vC * (0.82 + 0.3 * n) * (0.92 + 0.16 * n2);
  base *= (0.9 + 0.2 * sin(vW.y * 0.55 + n * 5.0)) * mix(0.4, 1.0, smoothstep(0.0, 4.0, vW.y)); // vệt nước/rêu sát mặt nước
  vec3 amb = mix(uAmbGnd, uAmbSky, N.y * 0.5 + 0.5) * (0.75 + 0.35 * smoothstep(0.0, 40.0, vW.y));
  vec3 col = base * (uSunCol * lit + amb + uHor * 0.3); col += uHor * pow(1.0 - abs(dot(N, normalize(cameraPosition - vW))), 3.0) * 0.06;
  float d = length(vW - cameraPosition), f = 1.0 - exp(-pow(d * uFogD, 1.5)); f *= mix(1.0, 0.7, smoothstep(10.0, 160.0, vW.y)); col = mix(col, uFog, clamp(f, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`;
