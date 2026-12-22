// Fragment shader mặt biển (tt-sea.js). Pháp tuyến = tổng 5 sóng định hướng + nhiễu dịch miền (không lặp ô), mờ dần theo khoảng cách; bọt theo độ dốc.
import { NOISE } from './tt-glsl.js';

export const FRAG = `
uniform vec3 uTop, uHor, uSunDir, uSunCol, uSea; uniform float uSunVis, uStars, uGlint, uTime, uCalm, uFog, uLamp, uFlow, uShip, uMove, uMw; uniform sampler2D tMW;
uniform vec4 uLamps[NL]; varying vec3 vW;
${NOISE}
vec3 skyCol(vec3 d){
  float y = max(d.y, 0.0); vec3 c = mix(uHor, uTop, pow(y, 0.55));
  float sd = max(dot(d, uSunDir), 0.0); c += uSunCol * (pow(sd, 6.0) * 0.16 + pow(sd, 64.0) * 0.3) * uSunVis;
  if (uStars > 0.01 && d.y > 0.0) {
    vec2 sp = d.xz / (d.y + 0.2) * 60.0, g = floor(sp), f = fract(sp) - 0.5; float h = hash(g);
    c += vec3(0.9, 0.95, 1.0) * step(0.965, h) * smoothstep(0.22, 0.0, length(f)) * uStars * (0.5 + 0.5 * sin(uTime * 3.0 + h * 80.0)) * smoothstep(0.0, 0.2, d.y) * (0.6 + 1.6 * fract(h * 37.0));
  }
  if (uMw > 0.01 && d.y > 0.0) {
    vec3 r = vec3(d.x * 0.82 + d.y * 0.57, -d.x * 0.57 + d.y * 0.82, d.z);
    c += max(texture2D(tMW, vec2(atan(r.z, r.x) / 6.2832 + 0.5, asin(clamp(r.y, -1.0, 1.0)) / 3.1416 + 0.5)).rgb - 0.035, 0.0) * 14.0 * uMw * smoothstep(0.0, 0.25, d.y);
  }
  return c;
}
float hullHW(float x){ // nửa rộng thân ở mực nước (khớp tt-hull.js, hơi hẹp hơn mép boong)
  float hw = 13.4;
  if (x > 45.0) { float u = min(1.0, (x - 45.0) / 86.6); hw *= pow(max(0.0, 1.0 - pow(u, 2.2)), 0.9); }
  else if (x < -60.0) { float u = min(1.0, (-60.0 - x) / 72.2); hw *= pow(max(0.0, 1.0 - pow(u, 2.5)), 0.55); }
  return hw;
}
vec2 wave(vec2 q, vec2 dir, float k, float sp, float ph, float a){ return dir * a * cos(dot(q, dir) * k + uTime * sp + ph); }
void main(){
  vec3 P = vW, V = cameraPosition - P; float dist = length(V); V /= dist;
  vec2 q = P.xz + vec2(uFlow, 0.0);
  q += (vec2(vnoise(q * 0.014 + 3.0), vnoise(q * 0.014 + 17.0)) - 0.5) * 38.0;       // dịch miền: phá lặp ô
  float rip = 1.0 / (1.0 + dist * 0.006), amp = 0.3 + 0.5 * uCalm;
  vec2 g = wave(q, vec2(0.83, 0.56), 0.17, 0.7, 0.0, 0.085) + wave(q, vec2(-0.71, 0.7), 0.27, 0.9, 1.7, 0.07) + wave(q, vec2(0.38, -0.92), 0.46, 1.15, 4.0, 0.06);
  g += wave(q, vec2(-0.93, -0.36), 0.97, 1.6, 2.2, 0.08) * (0.4 + 0.6 * rip) + wave(q, vec2(0.62, -0.78), 1.7, 2.0, 5.1, 0.05) * rip;
  float e = 0.35; vec2 np = q * 0.5 + vec2(uTime * 0.1, 0.0);
  vec2 dn = vec2(fbm(np + vec2(e, 0.0)) - fbm(np - vec2(e, 0.0)), fbm(np + vec2(0.0, e)) - fbm(np - vec2(0.0, e)));
  g += (dn * 0.62 + vec2(fbm(q * 0.23 + 5.0) - 0.5, fbm(q * 0.23 + 31.0) - 0.5) * 0.35) * (0.3 + 0.7 * rip);
  vec3 N = normalize(vec3(-g.x * amp * (0.45 + 0.55 * rip), 1.0, -g.y * amp * (0.45 + 0.55 * rip)));
  vec3 R = reflect(-V, N); R.y = abs(R.y);
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 refl = skyCol(R);
  float crest = clamp(length(g) * amp * 2.2 - 0.12, 0.0, 1.0);
  vec3 deep = uSea * (0.5 + 0.6 * max(dot(N, uSunDir), 0.0) * uSunVis) + uSea * 0.2;
  deep += vec3(0.02, 0.17, 0.15) * crest * uSunVis * (0.4 + max(dot(-V, uSunDir), 0.0));  // tán xạ dưới mặt nước ở đỉnh sóng, ngả lục khi ngược nắng
  vec3 col = mix(deep, refl, clamp(F * 1.1, 0.0, 1.0));
  float rs = max(dot(R, uSunDir), 0.0);
  col += uSunCol * (pow(rs, 600.0) * 2.8 + pow(rs, 60.0) * 0.28 + pow(rs, 6.0) * 0.05) * uGlint * (0.6 + 0.4 * crest);
  vec2 cp = P.xz - cameraPosition.xz;
  if (uLamp * uShip > 0.01) {
    float inX = smoothstep(-132.0, -110.0, P.x) * (1.0 - smoothstep(110.0, 134.0, P.x));   // quầng ấm mềm dưới thân tàu (phản chiếu cả dải cửa sổ)
    float az = abs(P.z), wide = exp(-max(az - 11.0, 0.0) / (22.0 + dist * 0.03)) * inX * smoothstep(8.0, 14.0, az);
    col += vec3(1.0, 0.55, 0.22) * wide * (0.25 + 0.75 * fbm(vec2(q.x * 0.08, az * 0.4 + uTime * 0.2))) * uLamp * uShip * 0.1;
    float zs = (cameraPosition.z < 0.0 ? -1.0 : 1.0), lw = 0.0;                       // phản chiếu dải cửa sổ phía gần camera: giao tia phản xạ với đường đèn (2 hàng)
    for (int k = 0; k < 2; k++) {
      float ly = k == 0 ? 9.0 : 17.0, zz = zs * (k == 0 ? 13.2 : 11.2); vec3 w0 = vec3(0.0, ly, zz) - P; float b = R.x, den = 1.0 - b * b;
      float sx = (b * dot(R, w0) - w0.x) / max(den, 0.02), lam = (dot(R, w0) - b * w0.x) / max(den, 0.02);
      sx = clamp(sx, -118.0, 112.0); vec3 dv = vec3(sx, ly, zz) - P - R * max(lam, 0.0); float sg = 1.1 + 0.008 * dist;
      lw += exp(-dot(dv, dv) / (sg * sg)) * (0.55 + 0.45 * vnoise(vec2(sx * 0.35, float(k) * 5.0))) * smoothstep(0.0, 6.0, lam) * smoothstep(0.03, 0.25, den);
    }
    col += vec3(1.0, 0.6, 0.28) * lw * uLamp * uShip * (0.9 - F * 0.3) * exp(-dist * 0.0009);
  }
  // bọt dọc thân, bọt mũi, vệt đuôi, bọt đỉnh sóng
  float hw = hullHW(P.x), d = abs(P.z) - hw;
  float inHull = step(-130.0, P.x) * step(P.x, 134.0), bowK = smoothstep(40.0, 130.0, P.x);
  float fn = fbm(vec2(q.x * 0.35, P.z * 0.9) + uTime * 0.05);
  float side = smoothstep(2.4 + bowK * 6.0, 0.0, d) * inHull * smoothstep(-0.5, 0.1, d + 0.4) * smoothstep(0.3, 0.75, fn + bowK * 0.3);
  float tx = -P.x - 128.0, tw = 8.0 + max(tx, 0.0) * 0.08;
  float fs = fbm(vec2(q.x * 0.09, P.z * 0.45) + vec2(0.0, uTime * 0.02)), fs2 = fbm(vec2(q.x * 0.35, P.z * 1.3) + 9.0);
  float trail = step(0.0, tx) * smoothstep(tw, tw * 0.25, abs(P.z)) * exp(-max(tx, 0.0) / 520.0) * smoothstep(0.28, 0.7, fs + 0.18) * (0.55 + 0.6 * fs2);
  float cap = smoothstep(0.62, 0.95, crest + (fbm(q * 0.7 + uTime * 0.07) - 0.5) * 0.8) * (1.0 - uCalm) * 0.3 * rip * (1.0 - smoothstep(150.0, 700.0, dist));
  float foam = clamp(side + trail, 0.0, 1.0) * uShip * uMove + cap;
  vec3 fcol = mix(vec3(0.5, 0.58, 0.68), vec3(1.0), clamp(uSunVis * 0.8 + 0.2, 0.0, 1.0)) * (0.3 + 0.7 * clamp(length(uHor) * 1.2 + uSunVis, 0.0, 1.0));
  col = mix(col, fcol, clamp(foam, 0.0, 1.0) * 0.85);
  float f = 1.0 - exp(-pow(uFog * dist, 2.0)); col = mix(col, uHor, clamp(f, 0.0, 1.0));
  float mist = (1.0 - exp(-dist * 0.0009)) * (0.22 + 0.2 * uSunVis * (1.0 - uCalm * 0.3)); col = mix(col, uHor * 1.04, mist);   // sương thấp sát mặt biển, dày dần về chân trời
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
