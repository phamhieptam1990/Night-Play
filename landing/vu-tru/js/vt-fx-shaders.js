// Đoạn GLSL dùng chung: diện tích chồng lấn hai đĩa (đĩa Mặt Trời bán kính R bị che bởi đĩa bán kính r, khoảng cách tâm d, đơn vị rad), trả tỉ lệ đĩa Mặt Trời bị che 0..1.
export const OVL_GLSL = `
float ovl(float R, float r, float d){
  if (d >= R + r) return 0.0;
  if (d <= abs(R - r)) return r < R ? (r * r) / (R * R) : 1.0;
  float a = acos(clamp((d * d + R * R - r * r) / (2.0 * d * R), -1.0, 1.0)), b = acos(clamp((d * d + r * r - R * R) / (2.0 * d * r), -1.0, 1.0));
  float A = R * R * a + r * r * b - 0.5 * sqrt(max((-d + r + R) * (d + r - R) * (d - r + R) * (d + r + R), 0.0));
  return clamp(A / (3.14159265 * R * R), 0.0, 1.0);
}`;
export const NOISE_GLSL = `
float hash21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }`;
