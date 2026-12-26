// Lớp vẽ lên da đầu/tay theo vị trí 3D (dm): khối sáng tối, môi dịu, má, râu cạo, chân mày, chân tóc.
const { noise, clamp, step, hex, blend, scale } = require('./util');
const { hairMask, neckTop } = require('./face');
// khối sáng tối chung: AO ấm trong hốc, sáng nhẹ từ trên-trước
const shade = (strength, warm = 0) => (c, g) => {
  const k = 1 - (1 - g.ao) * strength, light = 1 + 0.09 * g.ny + 0.03 * g.nz;
  c[0] *= (k + (1 - k) * warm) * light; c[1] *= k * light; c[2] *= k * light;
};
function face(L, spec) {
  return (c, g) => {
    const ax = Math.abs(g.x), front = step(L.eyeZ - 0.55, L.eyeZ - 0.25, g.z);
    if (!front) return;
    const mx = ax / 0.3, my = (g.y - L.mouthY) / 0.13, lip = clamp(1.25 - Math.hypot(mx, my)) * front;
    if (lip > 0) { const cap = c[1] * (spec.female ? 1.42 : 1.38); if (c[0] > cap) c[0] += (cap - c[0]) * Math.min(1, lip * 2); }
    // đường khép môi
    const line = Math.abs(g.y - (L.mouthY + 0.012 * (ax / 0.26) ** 2 - 0.006));
    if (ax < 0.25) blend(c, [104, 62, 54], (1 - step(0.008, 0.026, line)) * 0.45 * (1 - step(0.18, 0.25, ax)));
    // má hồng rất nhẹ, hõm dưới gò má, sống mũi sáng
    const cheek = Math.hypot((ax - 0.5) / 0.26, (g.y - L.noseY - 0.08) / 0.22);
    if (cheek < 1) { const k = (1 - cheek) * (spec.female ? 0.16 : 0.09); c[1] *= 1 - k * 0.6; c[2] *= 1 - k * 0.5; }
    const hollow = Math.hypot((ax - 0.55) / 0.3, (g.y - L.mouthY - 0.02) / 0.2); if (hollow < 1) scale(c, 1 - (1 - hollow) * (spec.female ? 0.05 : 0.1));
    if (ax < 0.09 && g.y > L.noseY && g.y < L.eyeY) scale(c, 1 + 0.07 * (1 - ax / 0.09));
    // hốc mắt và viền mí
    const e = Math.hypot((ax - L.eyeX) / 0.3, (g.y - L.eyeY - 0.03) / 0.2);
    if (e < 1) { c[0] *= 1 - 0.03 * (1 - e); c[1] *= 1 - 0.05 * (1 - e); c[2] *= 1 - 0.05 * (1 - e); }
    const lid = Math.hypot((ax - L.eyeX) / 0.17, (g.y - L.eyeY - 0.012) / 0.085);
    if (g.y > L.eyeY + 0.02 && g.z > L.eyeZ && lid < 1.25 && lid > 0.55) blend(c, [96, 64, 50], 0.28 * (1 - Math.abs(lid - 0.9) / 0.35));
    // bóng râu cạo
    if (!spec.female && g.y < L.noseY - 0.1 && g.z > L.eyeZ - 0.8 && lip < 0.2) {
      const k = step(L.noseY - 0.1, L.noseY - 0.28, g.y) * (0.6 + 0.8 * noise(g.x * 45, g.y * 45, g.z * 45)) * (spec.stubble || 0.05) * front;
      c[0] *= 1 - k * 1.25; c[1] *= 1 - k; c[2] *= 1 - k * 0.75;
    }
  };
}
// chân mày: nhiều sợi mảnh trên một đường cong thoải (đầu trong thấp hơn đỉnh, đuôi hạ nhẹ)
function brows(L, spec) {
  const col = hex(spec.browTint);
  return (c, g) => {
    const u = (Math.abs(g.x) - 0.11) / 0.5; if (u < -0.08 || u > 1.08 || g.z < L.eyeZ - 0.2) return;
    const mid = L.eyeY + 0.215 + 0.062 * Math.sin(Math.min(1, u * 0.74) * Math.PI) - 0.02 * step(0.7, 1, u);
    const half = (spec.female ? 0.028 : 0.038) * (1 - 0.55 * step(0.45, 1.05, u));
    const d = Math.abs(g.y - mid + (noise(g.x * 40, g.y * 40, 1) - 0.5) * 0.018);
    const a = (1 - step(half * 0.45, half * 1.35, d)) * step(-0.08, 0.12, u) * (1 - step(0.85, 1.08, u));
    if (a <= 0) return;
    const ax = Math.abs(g.x), hair = noise((ax * 0.8 + g.y * 0.6) * 38, (g.y - ax * 0.6) * 55, 3);
    blend(c, col, a * (spec.female ? 0.62 : 0.72) * (0.75 + 0.45 * hair));
  };
}
function hair(L, spec) {
  const mask = hairMask(L, spec.female ? 'woman' : 'man'), col = hex(spec.hairTint);
  return (c, g) => {
    // mép chân tóc loang rộng, gợn rất nhẹ: không thành răng cưa trên trán
    const m = mask(g.x, g.y, g.z, (noise(g.x * 9, g.y * 9, g.z * 9) - 0.5) * 0.05, 0.13);
    if (m <= 0) return;
    const a = Math.atan2(g.x, g.z - 0.2), strand = noise(a * 34 + noise(g.x * 4, g.y * 4, g.z * 4) * 4, g.y * 5, g.z * 5), fine = noise(g.x * 55, g.y * 18, g.z * 55);
    const k = 0.62 + 0.62 * strand + 0.22 * fine + 0.12 * Math.max(0, g.ny);
    blend(c, col.map((v) => v * k * (0.75 + 0.25 * g.ao)), m * (0.93 + 0.07 * strand));
  };
}
// bóng mí trên đổ lên nhãn cầu
const eyeShade = (L) => (c, g) => scale(c, 1 - 0.24 * step(L.eyeY, L.eyeY + 0.09, g.y));
const soot = (k) => (c, g) => {
  const s = clamp((noise(g.x * 2.3, g.y * 2.3, g.z * 2.3) * 0.65 + noise(g.x * 9, g.y * 9, g.z * 9) * 0.35 - 0.5) * 2.6) * k;
  blend(c, [46, 38, 34], s);
};
// da nằm dưới đường cổ áo được sơn màu sơ mi: mép gọn theo từng điểm ảnh, không còn mảng da / lớp lót lởm chởm ở cổ và vai
function shirtBelow(L, neckZ, line, color) {
  const col = hex(color);
  return (c, g) => {
    if (g.y < neckTop(L, g.x, g.z - neckZ, ...line) + 0.16) for (let i = 0; i < 3; i++) c[i] = col[i] * (0.88 + 0.08 * noise(g.x * 24, g.y * 24, g.z * 24));
  };
}
// găng tay dài / tất: thay màu da bằng màu vải (below = chỉ phần thấp hơn độ cao này, cho bắp chân bé gái)
const gloves = (color, below) => { const col = hex(color); return (c, g) => {
  if (below !== undefined && g.y > below) return; const k = 0.9 + 0.12 * noise(g.x * 30, g.y * 30, g.z * 30); for (let i = 0; i < 3; i++) c[i] = col[i] * k; }; };
module.exports = { gloves, shade, shirtBelow, face, brows, hair, eyeShade, soot };
