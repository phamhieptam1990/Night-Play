// GLSL cho hậu kỳ: tam giác phủ màn, lọc sáng, làm mờ Gauss 9 tap, và pass gộp (ACES + LUT tint + vignette + hạt phim + quang sai màu).
export const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const BRIGHT = `uniform sampler2D tMap; uniform float uThr; varying vec2 vUv;
void main(){ vec3 c = texture2D(tMap, vUv).rgb; float l = max(c.r, max(c.g, c.b)); float k = smoothstep(uThr, uThr + 1.2, l); gl_FragColor = vec4(c * k, 1.0); }`;
export const BLUR = `uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;
void main(){ vec3 s = texture2D(tMap, vUv).rgb * 0.2270270;
  s += (texture2D(tMap, vUv + uDir * 1.3846).rgb + texture2D(tMap, vUv - uDir * 1.3846).rgb) * 0.3162162;
  s += (texture2D(tMap, vUv + uDir * 3.2308).rgb + texture2D(tMap, vUv - uDir * 3.2308).rgb) * 0.0702703;
  gl_FragColor = vec4(s, 1.0); }`;
export const COMPOSE = `uniform sampler2D tMap, tBloom, tWide; uniform float uBloom, uTime, uGrain, uCA, uVig, uExp, uSat, uCon, uFade;
uniform vec3 uShadow, uHigh; uniform vec2 uRes; varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
vec3 enc(vec3 c){ return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
void main(){
  vec2 d = vUv - 0.5; float r2 = dot(d, d);
  vec3 c;
  if (uCA > 0.0) { vec2 o = d * r2 * 0.012 * uCA; c = vec3(texture2D(tMap, vUv + o).r, texture2D(tMap, vUv).g, texture2D(tMap, vUv - o).b); }
  else c = texture2D(tMap, vUv).rgb;
  if (uBloom > 0.0) c += (texture2D(tBloom, vUv).rgb * 0.9 + texture2D(tWide, vUv).rgb * 0.8) * uBloom;
  c *= uExp;
  float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(L), c, uSat);
  c = aces(c);
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  c = c * mix(uShadow, uHigh, smoothstep(0.05, 0.85, lum));   // LUT rút gọn: tint bóng tối/vùng sáng
  c = clamp((c - 0.5) * uCon + 0.5, 0.0, 1.0);
  c *= 1.0 - uVig * smoothstep(0.18, 0.62, r2 * 1.35);
  c = enc(c);
  float g = hash(vUv * uRes + fract(uTime) * 91.7) - 0.5;
  c += g * (0.028 * uGrain * (1.0 - lum * 0.6)) + g * 0.004;   // hạt phim + dither chống sọc
  gl_FragColor = vec4(c * uFade, 1.0);
}`;
