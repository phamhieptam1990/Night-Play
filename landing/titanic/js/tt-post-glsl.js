// GLSL cho hậu kỳ (tt-post.js): bloom (ngưỡng+mờ tách trục) và hợp thành cuối (ACES, bloom, tia nắng/lóa, quang sai, chấm màu, vignette, hạt phim).
export const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

export const BLUR = `
uniform sampler2D tIn; uniform vec2 uDir; uniform float uThr, uKnee, uBright; uniform vec2 uSrc; varying vec2 vUv;
vec3 san(vec3 c){ return mix(c, vec3(0.0), vec3(isnan(c.r) || isinf(c.r), isnan(c.g) || isinf(c.g), isnan(c.b) || isinf(c.b))); }
vec3 tap(vec2 uv){ vec3 c = san(texture2D(tIn, uv).rgb); float l = max(c.r, max(c.g, c.b)), rq = clamp(l - uThr + uKnee, 0.0, 2.0 * uKnee); rq = rq * rq / (4.0 * uKnee + 1e-4);
  return min(c * (max(rq, l - uThr) / max(l, 1e-4)), vec3(16.0)); }
vec3 pick(vec2 uv){
  if (uBright < 0.5) return texture2D(tIn, uv).rgb;                                 // trước khi lấy ngưỡng: hộp 4 điểm quanh texel để khỏi lấp lánh khi hạ độ phân giải
  return (tap(uv + uSrc * vec2(-1.0, -1.0)) + tap(uv + uSrc * vec2(1.0, -1.0)) + tap(uv + uSrc * vec2(-1.0, 1.0)) + tap(uv + uSrc * vec2(1.0, 1.0))) * 0.25; }
void main(){
  vec3 s = pick(vUv) * 0.2270270270;
  s += (pick(vUv + uDir * 1.3846153846) + pick(vUv - uDir * 1.3846153846)) * 0.3162162162;
  s += (pick(vUv + uDir * 3.2307692308) + pick(vUv - uDir * 3.2307692308)) * 0.0702702703;
  gl_FragColor = vec4(s, 1.0);
}`;

export const COMP = `
uniform sampler2D tS, tB1, tB2; uniform vec2 uRes, uSun; uniform float uExp, uPre, uSat, uCon, uVig, uGrain, uBloom, uCA, uFlare, uTime, uMode, uAspect;
uniform vec3 uSh, uHi; varying vec2 vUv;
vec3 san(vec3 c){ return mix(c, vec3(0.0), vec3(isnan(c.r) || isinf(c.r), isnan(c.g) || isinf(c.g), isnan(c.b) || isinf(c.b))); }
vec3 aces(vec3 c){
  const mat3 I = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 O = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  c *= 1.0 / 0.6; c = I * c; vec3 a = c * (c + 0.0245786) - 0.000090537, b = c * (0.983729 * c + 0.4329510) + 0.238081;
  return clamp(O * (a / b), 0.0, 1.0);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 d = vUv - 0.5; vec2 da = d * vec2(uAspect, 1.0); float r2 = dot(da, da);
  vec3 c;
  if (uCA > 0.0) { vec2 o = d * r2 * uCA; c = vec3(texture2D(tS, vUv + o).r, texture2D(tS, vUv).g, texture2D(tS, vUv - o).b); } else c = texture2D(tS, vUv).rgb;
  vec3 bl = texture2D(tB1, vUv).rgb * 0.7 + texture2D(tB2, vUv).rgb * 0.6;
  c += bl * uBloom;
  if (uFlare > 0.0 && uSun.x > -5.0) {                                                              // tia nắng (blur xuyên tâm của bloom) + bóng ma ống kính
    vec2 sd = uSun - vUv; float sl = length(sd * vec2(uAspect, 1.0)); vec3 g = vec3(0.0);
    for (int i = 0; i < 10; i++) { float t = (float(i) + hash(vUv * uRes + uTime)) / 10.0; g += texture2D(tB1, vUv + sd * t * 0.85).rgb * (1.0 - t); }
    c += g * 0.16 * uFlare * exp(-sl * 1.2);
    c += vec3(1.0, 0.82, 0.6) * pow(max(0.0, 1.0 - sl * 1.3), 3.0) * 0.18 * uFlare * step(0.0, uSun.x + 1.0);
    vec2 ax = 0.5 - uSun; vec2 g1 = uSun + ax * 1.5, g2 = uSun + ax * 2.3;
    c += vec3(1.0, 0.55, 0.3) * smoothstep(0.07, 0.0, length((vUv - g1) * vec2(uAspect, 1.0))) * 0.07 * uFlare;
    c += vec3(0.4, 0.7, 1.0) * smoothstep(0.1, 0.0, length((vUv - g2) * vec2(uAspect, 1.0))) * 0.05 * uFlare;
  }
  c = san(c); c *= uExp; if (uMode < 0.5) c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, uPre);   // trời/biển không qua ACES ở bản cũ: bù bão hoà trước ACES để màu không bạc
  vec3 t = aces(c);
  vec3 s = pow(t, vec3(1.0 / 2.2));
  float l = dot(s, vec3(0.299, 0.587, 0.114));
  if (uMode < 0.5) {
    s += uSh * pow(1.0 - l, 2.0) * 1.0 + uHi * l * l * 1.2;
    s = mix(vec3(dot(s, vec3(0.299, 0.587, 0.114))), s, uSat);
    s = (s - 0.5) * uCon + 0.5;
  }
  s *= 1.0 - uVig * smoothstep(0.18, 0.95, r2 * 2.2);
  s += (hash(vUv * uRes + fract(uTime) * 91.7) - 0.5) * uGrain * (1.0 - 0.6 * l);
  gl_FragColor = vec4(pow(max(s, 0.0), vec3(2.2)), 1.0);
  #include <colorspace_fragment>
}`;
