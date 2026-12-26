// Biển phản chiếu trời và tàu; ghép lớp vật thể kèm quầng đèn.
export const SEA = `
vec2 wave(vec2 w){
  vec2 n = vec2(0.0);
  float a = noise(w * vec2(0.035, 0.11)), b = noise(w * vec2(0.09, 0.27) + 7.0), c = noise(w * vec2(0.22, 0.55) + 19.0);
  float a2 = noise(w * vec2(0.035, 0.11) + 41.0), b2 = noise(w * vec2(0.09, 0.27) + 53.0);
  n.x = (a2 - 0.5) * 0.7 + (b2 - 0.5) * 0.5;
  n.y = (a - 0.5) * 0.8 + (b - 0.5) * 0.7 + (c - 0.5) * 0.35;
  return n;
}
vec3 sea(vec2 p){
  float dy = max(p.y - uHor, 0.6);
  float z = FOCAL * CAMH / dy, x = (p.x - uRes.x * 0.5) * z / FOCAL;
  vec2 n = wave(vec2(x, z));
  float near = smoothstep(0.0, 190.0, dy), fade = smoothstep(0.0, 14.0, dy);
  vec2 off = vec2(n.x * (3.0 + 16.0 * near), n.y * (2.0 + 36.0 * near)) * fade;
  vec2 m = vec2(p.x, 2.0 * uHor - p.y) + off;
  m.y = min(m.y, uHor - 0.5);
  vec3 col = vec3(0.0);
  for (int i = -3; i <= 3; i++) col += sky(m + vec2(0.0, float(i) * (1.0 + 5.0 * near)));
  col = col / 7.0 * mix(0.82, 0.46, near) + vec3(0.004, 0.012, 0.038);

  vec4 rs = vec4(0.0); float wsum = 0.0;
  for (int i = -12; i <= 12; i++) {
    float w = 1.0 - abs(float(i)) / 13.5;
    vec2 q = p + vec2(n.x * 16.0 + (hash(p * K + float(i)) - 0.5) * 2.4, n.y * 15.0 + float(i) * 1.8) * fade * smoothstep(WY - 4.0, WY + 22.0, p.y);
    rs += texture2D(uRefl, vec2(q.x / uRes.x, 1.0 - q.y / uRes.y)) * w; wsum += w;
  }
  rs /= wsum;
  float broken = 0.55 + 0.9 * smoothstep(-0.25, 0.3, n.y);
  float depth = 1.0 - smoothstep(WY + 4.0, FH - 9.0, p.y) * 0.72;
  col = col * (1.0 - rs.a * 0.8 * depth) + rs.rgb * 0.92 * broken * depth;
  float ripple = smoothstep(0.42, 0.78, noise(vec2(x * 0.06, z * 0.16) + 3.0));
  float lamp = 0.0;
  for (int i = 0; i < 17; i++) {
    float lx = SX + (float(i) * 35.0 - 290.0) * SW + 10.0 * hash(vec2(float(i), 3.0));
    lamp += exp(-pow((p.x - lx - n.x * 22.0) / 4.5, 2.0)) * (0.35 + 0.65 * hash(vec2(float(i), 8.0)));
  }
  col += vec3(1.0, 0.66, 0.30) * lamp * ripple * smoothstep(WY - 4.0, WY + 22.0, p.y) * exp(-max(p.y - WY - 14.0, 0.0) / 75.0) * 0.62;
  float glint = smoothstep(0.20, 0.46, n.y);
  col += vec3(1.0, 0.64, 0.30) * glint * exp(-pow((p.x - SUNX) / (28.0 + dy * 0.35), 2.0)) * exp(-dy / 150.0) * 0.55;
  col += vec3(0.20, 0.34, 0.66) * glint * 0.07 * near;
  return col;
}
void main(){
  vec2 uv = gl_FragCoord.xy / (uRes * K);
  vec2 p = vec2(uv.x * uRes.x, (1.0 - uv.y) * uRes.y);
  vec3 col = p.y < uHor ? sky(p) : sea(p);
  if (p.y >= uHor - 1.0 && p.y < uHor + 1.0) col = mix(sky(vec2(p.x, uHor - 1.0)), sea(vec2(p.x, uHor + 1.0)), (p.y - uHor + 1.0) * 0.5);
  col *= 1.0 - 0.30 * smoothstep(850.0, 80.0, p.x) * smoothstep(100.0, 300.0, p.y);
  // Mép nước: gợn nhẹ đường cắt thân tàu và một vệt bọt sáng mảnh.
  float wl = smoothstep(WY - 26.0, WY - 12.0, p.y) * (1.0 - smoothstep(WY + 19.0, WY + 29.0, p.y));
  float wob = ((noise(vec2(p.x * 0.11, 2.0)) - 0.5) * 1.3 + (noise(vec2(p.x * 0.33, 9.0)) - 0.5) * 0.7) * wl;
  vec2 fuv = uv + vec2(0.0, wob / uRes.y);
  vec4 fg = texture2D(uFront, fuv);
  float below = texture2D(uFront, fuv - vec2(0.0, 2.6 / uRes.y)).a;
  float foam = wl * clamp(fg.a - below, 0.0, 1.0) * (0.35 + 0.65 * noise(p * vec2(0.14, 0.9)));
  col = col * (1.0 - fg.a) + fg.rgb;
  col = mix(col, vec3(0.50, 0.55, 0.70), foam * 0.3);
  vec3 glow = vec3(0.0);
  for (int i = 1; i <= 90; i++) {
    float k = float(i) / 90.0, a = float(i) * 2.39996;
    vec3 s = texture2D(uFront, uv + vec2(cos(a), sin(a)) * sqrt(k) * 26.0 / uRes).rgb;
    float hot = smoothstep(0.45, 0.95, s.r) * smoothstep(0.3, 0.55, s.r - s.b);
    glow += s * hot * (1.0 - k * 0.7);
  }
  col += glow / 90.0 * 0.7 * smoothstep(WY - 48.0, WY - 26.0, p.y);
  col += (hash(p * K) - 0.5) / 190.0;
  gl_FragColor = vec4(col, 1.0);
}
`;
