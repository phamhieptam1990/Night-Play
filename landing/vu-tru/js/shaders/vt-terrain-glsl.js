// Địa hình đi bộ (Sao Hỏa, Mặt Trăng): lưới nhiều vòng dịch đỉnh theo ảnh độ cao (bán nửa chính xác, lọc tuyến tính), pháp tuyến nướng sẵn,
// chi tiết nhiễu theo khoảng cách, bóng đổ cứng bằng dò tia theo hướng Mặt Trời, sương theo khí quyển. Giá trị HDR (hậu kỳ lo tông màu).
export const TERRAIN_VS = `uniform sampler2D tH; uniform vec2 uC; uniform float uCell, uSize; varying vec3 vW;
void main(){
  vec2 xz = uC + position.xz * uCell; float h = texture2D(tH, xz / uSize + 0.5).r;
  float y = h - position.y * uCell * 2.5; vW = vec3(xz.x, y, xz.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
}`;
export const TERRAIN_FS = `uniform sampler2D tH, tN, tC; uniform vec3 uSun, uSunCol, uAmb, uFog, uTint; uniform float uSize, uFogD, uSteps, uDet, uTime;
varying vec3 vW;
float hs(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
float shadow(vec3 p, vec3 n){
  if (uSteps < 1.0) return 1.0; vec3 o = p + n * 0.6; float s = 1.0, t = 1.4;
  for (int i = 0; i < 28; i++) { if (float(i) >= uSteps) break; vec3 q = o + uSun * t; float hh = texture2D(tH, q.xz / uSize + 0.5).r; s = min(s, smoothstep(-0.5, 1.2, (q.y - hh) / (t * 0.12 + 0.4))); t *= 1.22; }
  return s;
}
void main(){
  vec2 uv = vW.xz / uSize + 0.5; float d = length(vW - cameraPosition);
  vec3 N = normalize(texture2D(tN, uv).xyz * 2.0 - 1.0); vec3 alb = texture2D(tC, uv).rgb * uTint;
  float near = 1.0 - smoothstep(8.0, 140.0, d), mid = 1.0 - smoothstep(30.0, 400.0, d);
  vec2 p = vW.xz; float n1 = vn(p * 1.9), n2 = vn(p * 0.55 + 7.0), n3 = vn(p * 6.5 + 3.0), n4 = vn(p * 0.12);
  vec2 g = vec2(vn(p * 1.9 + vec2(0.4, 0.0)) - n1, vn(p * 1.9 + vec2(0.0, 0.4)) - n1) * 1.1 + vec2(vn(p * 6.5 + vec2(0.3, 3.0)) - n3, vn(p * 6.5 + vec2(0.0, 3.3)) - n3) * 0.8 + vec2(vn(p * 0.55 + vec2(0.9, 7.0)) - n2, vn(p * 0.55 + vec2(0.0, 7.9)) - n2) * 0.9;
  N = normalize(N + vec3(-g.x, 0.0, -g.y) * uDet * (0.25 + 0.75 * near));
  alb *= (0.88 + 0.24 * n4) * (0.92 + 0.14 * n2 + 0.08 * n3 * near);
  float ndl = max(dot(N, uSun), 0.0), sh = ndl > 0.0 ? shadow(vW, N) : 0.0;
  float rim = pow(1.0 - max(dot(N, normalize(cameraPosition - vW)), 0.0), 3.0);
  vec3 col = alb * (uSunCol * ndl * sh + uAmb * (0.55 + 0.45 * N.y)) + uAmb * rim * 0.04;
  float oob = max(max(abs(vW.x), abs(vW.z)) - uSize * 0.5, 0.0); col *= 1.0 - 0.8 * smoothstep(0.0, 300.0, oob);
  float f = 1.0 - exp(-pow(d * uFogD, 1.35)); col = mix(col, uFog, clamp(f, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`;
export const DOME_VS = `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }`;
// bầu trời Sao Hỏa: bơ sữa ở chân trời -> nâu ấm ở thiên đỉnh; quầng XANH LAM quanh Mặt Trời (tán xạ hạt bụi), đĩa Mặt Trời nhỏ
export const MARS_SKY_FS = `uniform vec3 uSun, uHor, uZen, uHalo; uniform float uDisc; varying vec3 vD;
void main(){
  vec3 d = normalize(vD); float up = max(d.y, 0.0), mu = max(dot(d, uSun), 0.0);
  vec3 c = mix(uHor, uZen, pow(up, 0.5)); c = mix(c, uHor * 0.7, smoothstep(0.0, -0.3, d.y));
  c += uHalo * (pow(mu, 12.0) * 0.55 + pow(mu, 160.0) * 1.6); c += uHor * pow(1.0 - up, 6.0) * 0.25;
  c += vec3(5.0, 4.6, 4.2) * smoothstep(0.99955, 0.99975, mu) * uDisc;
  gl_FragColor = vec4(c, 1.0);
}`;
