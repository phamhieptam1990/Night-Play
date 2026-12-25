// Xẻng xúc than: cán gỗ + lưỡi sắt, gắn vào xương riêng "prop" (động tác đặt vị trí xẻng, hai tay bám theo). Đơn vị dm, cán dọc +z.
const P = require('./props');
function shovel(at) {
  const o = (x, y, z) => [at[0] + x, at[1] + y, at[2] + z];
  const wood = P.tube(o(0, 0, 0), o(0, 0, 8.4), 0.17, 0.19, 7);
  P.tube(o(-0.55, 0, 0), o(0.55, 0, 0), 0.16, 0.16, 6, wood);
  const iron = P.mesh();
  const rows = [[8.2, 0.3, 0], [8.7, 1.05, 0.05], [10.4, 1.2, 0], [11.4, 0.95, 0.1]];
  rows.forEach(([z, w, lift], j) => {
    for (const [x, y] of [[-w, 0.38], [-w * 0.6, lift], [0, lift - 0.04], [w * 0.6, lift], [w, 0.38]]) { iron.v.push(o(x, y, z)); iron.uv.push([0, 0]); }
    if (j) for (let i = 0; i < 4; i++) { const a = (j - 1) * 5 + i; iron.tri.push([a, a + 1, a + 6], [a, a + 6, a + 5]); }
  });
  return [{ m: wood, color: '#6b4a2c' }, { m: iron, color: '#3b3d40' }];
}
module.exports = { shovel };
