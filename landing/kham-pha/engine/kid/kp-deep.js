// Chế độ bé: vùng tối sáng hơn. lift(p, k) sửa bảng "không khí" (màu sRGB 0..255 + cường độ đèn); k 0..1 theo độ tối.
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
export function liftDeep(p, k, glow = { up: [28, 96, 158], hor: [14, 62, 112], down: [6, 30, 62], sky: [120, 176, 224], ground: [30, 56, 90] }) {
  if (k <= 0) return p;
  p.up = mix(p.up, glow.up, k * 0.75); p.hor = mix(p.hor, glow.hor, k * 0.75); p.down = mix(p.down, glow.down, k * 0.75);
  p.sky = mix(p.sky, glow.sky, k * 0.8); p.ground = mix(p.ground, glow.ground, k * 0.8);
  p.hemiI += 0.85 * k; p.sunI += 0.7 * k; p.dens *= 1 - 0.3 * k; p.rim += 0.22 * k; p.expo *= 1 + 0.08 * k;
  return p;
}
