// Mảnh GLSL dùng chung: nhiễu, màu nước theo hướng nhìn, hấp thụ Beer-Lambert, vân sáng, đèn tàu lặn.
export const NOISE = `
float ddHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ddNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(ddHash(i), ddHash(i + vec2(1, 0)), f.x), mix(ddHash(i + vec2(0, 1)), ddHash(i + vec2(1, 1)), f.x), f.y); }
`;
export const WATER = `
uniform vec3 uDdUp, uDdHor, uDdDown, uDdAbs, uDdSunDir;
uniform float uDdDens, uDdNear, uDdGlow;
// màu nước nhìn theo hướng dir: nhìn lên sáng, xuống tối, hơi sáng về phía mặt trời
vec3 ddWater(vec3 dir){
  vec3 c = dir.y > 0. ? mix(uDdHor, uDdUp, smoothstep(0., .62, dir.y)) : mix(uDdHor, uDdDown, smoothstep(0., .48, -dir.y));
  return c + uDdUp * pow(max(dot(dir, uDdSunDir), 0.), 5.) * uDdGlow;
}
// ánh từ vật đi qua nước tới mắt: mất đỏ trước, rồi tan vào màu nước
vec3 ddThrough(vec3 col, vec3 wp, vec3 eye){
  vec3 v = wp - eye; float d = length(v), e = max(d - uDdNear, 0.), f = 1. - exp(-uDdDens * e);
  return col * exp(-uDdAbs * e) * (1. - f) + ddWater(v / d) * f;
}
`;
// vân sáng: mạng ô mềm hai cỡ (khoảng cách tới điểm gần nhất trôi chậm), sáng ở gờ, hội tụ ở nút
export const CAUSTIC = `
float ddCell(vec2 p, float t){
  vec2 i = floor(p), f = fract(p); float m = 1.6;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), h = vec2(ddHash(i + g), ddHash(i + g + 17.3));
    vec2 r = g + .5 + .42 * sin(t + 6.283 * h) - f; m = min(m, dot(r, r));
  }
  return sqrt(m);
}
float ddCaustic(vec2 p, float t){
  vec2 w = vec2(ddNoise(p * .5 + t * .11), ddNoise(p * .5 - t * .09 + 7.)) * .9;
  float a = ddCell(p * .95 + w, t * .85), b = ddCell(p * 1.73 - w + 4.7, -t * 1.1);
  float c = a * a * .75 + b * b * .45;
  return smoothstep(.2, .95, c) * c * .8;
}
`;
export const LAMP = `
uniform vec3 uDdLampPos, uDdLampDir, uDdLampCol;
uniform float uDdLamp;
// cường độ đèn tàu tại điểm p (nón + suy giảm theo khoảng cách)
float ddLampAt(vec3 p){
  vec3 L = p - uDdLampPos; float d = length(L);
  // nón mềm: lõi sáng + quầng rộng, không còn mép cắt
  float ca = dot(L / d, uDdLampDir), cone = smoothstep(.66, .997, ca);
  return uDdLamp * cone * sqrt(cone) * 1.3 * smoothstep(44., 10., d) * (.35 + .65 * smoothstep(6., 21., d)) / (1. + d * d * .0028);
}
`;
