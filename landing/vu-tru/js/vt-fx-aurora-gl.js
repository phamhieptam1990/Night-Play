// GLSL rèm cực quang trên bầu trời (hướng d trong hệ chân trời, -z = bắc): vài tấm rèm lượn, tia dọc, xanh lục ở chân -> tím ở đỉnh. Cường độ theo Kp.
export const AURORA_GLSL = `
vec3 aurora(vec3 d, float t, float kp){
  if (d.y < 0.0) return vec3(0.0);
  float az = atan(d.x, -d.z), alt = asin(clamp(d.y, 0.0, 1.0)); vec3 acc = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i), off = fi * 1.7, base = 0.22 + 0.13 * fi + 0.07 * sin(az * 2.0 + t * 0.12 + off) + 0.04 * sin(az * 5.0 - t * 0.2 + off);
    float h = alt - base; if (h < -0.02) continue;
    float rays = 0.45 + 0.55 * fbm(vec2(az * 26.0 + off * 9.0, t * 0.25 + fi));
    float curt = smoothstep(-0.02, 0.03, h) * exp(-h * (3.2 - kp * 0.18)) * rays;
    float mask = exp(-pow(az * 0.75 + 0.2 * sin(off), 2.0)) ; // tập trung hướng bắc
    float k = clamp(h * 4.0, 0.0, 1.0); vec3 col = mix(vec3(0.08, 1.0, 0.42), mix(vec3(0.2, 0.7, 0.8), vec3(0.62, 0.22, 0.95), smoothstep(0.35, 1.0, k)), smoothstep(0.1, 0.6, k));
    acc += col * curt * mask * (0.55 + 0.1 * kp) * (0.8 - 0.18 * fi);
  }
  return acc; }`;
