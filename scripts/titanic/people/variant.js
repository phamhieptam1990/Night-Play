// Vùng đổi màu cho từng đỉnh (áo / tóc / da) để một mô hình ra 3 biến thể lúc chạy, và bản váy cho dáng ngồi.
const F = require('./face'), { clamp, step } = require('./util');
// [áo, tóc, da, 0] theo 0..255
function tintOf(p, i) {
  if (p.tintW) return p.tintW[i] || [0, 0, 255, 0];
  if (p.wig) return [0, 255, 0, 0];
  if (p.slot === 'main' || p.slot === 'skirt' || p.slot === 'yoke' || p.tint) return [255, 0, 0, 0];
  if (p.slot === 'hands') return [0, 0, 255, 0];
  if (p.slot === 'hair' && !p.extra) return [0, 255, 0, 0];
  return [0, 0, 0, 0];
}
// đầu: chỗ có tóc theo đường chân tóc → đổi màu tóc, còn lại đổi màu da
function headTint(head, L, spec) {
  const mask = F.hairMask(L, spec.female ? 'woman' : 'man');
  return head.v.map((v) => { const m = Math.round(clamp(mask(v[0], v[1], v[2], 0, 0.16)) * 255); return [0, m, 255 - m, 0]; });
}
// váy khi ngồi: trên hông giữ nguyên; dưới hông theo đùi, dưới gối theo ống chân; thu bớt độ xoè và ép mặt sau cho nằm sát dưới đùi
function sitSkirt(A) {
  const bi = Object.fromEntries(A.bones.map((b, i) => [b.name, i])), J = (n) => A.joints[bi[n]];
  const hipY = J('thigh_l')[1], kneeY = J('calf_l')[1], lx = J('thigh_l')[0], cz = J('thigh_l')[2];
  return A.parts.map((p) => {
    if (!p.skirt) return p;
    const hem = Math.min(...p.v.map((v) => v[1]));
    const v = p.v.map(([x, y, z]) => {
      // bóp ngang đều (không tách theo từng chân): rộng vừa đủ ở đùi, xoè lại dần từ gối tới gấu
      const t = step(hipY + 0.2, hipY - 1.6, y), flare = clamp((kneeY - y) / (kneeY - hem)), wide = 0.74 + 0.14 * flare;
      const xx = x * (1 - t * (1 - wide)), dz = z - cz, zz = cz + dz * (1 - t) + (dz > 0 ? dz * 0.6 : dz * 0.32) * t;
      return [xx, y, zz];
    });
    const vw = p.v.map(([x, y]) => {
      const t = step(hipY + 0.15, hipY - 1.1, y), c = step(kneeY + 0.6, kneeY - 0.6, y), k = step(-lx * 1.1, lx * 1.1, x);
      return [[bi.pelvis, 1 - t], [bi.thigh_l, t * (1 - c) * k], [bi.thigh_r, t * (1 - c) * (1 - k)], [bi.calf_l, t * c * k], [bi.calf_r, t * c * (1 - k)]];
    });
    return { ...p, v, vw };
  });
}
module.exports = { tintOf, headTint, sitSkirt };
