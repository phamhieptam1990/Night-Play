/* Bàn đồ công nghệ dùng cho cảnh 1-2: bàn, bậc phía sau, bốn máy và gấu bông. */
import { shape } from "../core/world.js";
import { desktop, laptop, tablet, phone, CASE } from "../core/models-pc.js";
import { teddy, table } from "../core/models-things.js";

export const VIEW = { yaw: 0, pitch: 0.42, lift: 0.3 };
/* chỗ đặt [x, y, z, cỡ]: màn cao thì 2 cột 3 tầng, không thì 2 tầng */
const WIDE = { box: [-2.3, -0.3, -1.6, 2.3, 2.1, 1.5], maytinhban: [-1.12, 0.54, -0.85, 0.96], laptop: [1.2, 0.54, -0.8, 0.98],
  maybang: [-1.55, 0.02, 0.8, 0.82], dienthoai: [-0.05, 0.02, 0.9, 0.92], gau: [1.55, 0, 0.75, 0.86], bit: [0.75, 0.5, 1.75] };
const TALL = { box: [-1.75, -0.3, -2.4, 1.75, 3.6, 1.6], maytinhban: [-0.82, 1.7, -1.75, 0.92], laptop: [0.95, 1.7, -1.7, 0.94],
  maybang: [-0.95, 0.54, 0, 0.9], dienthoai: [0.85, 0.54, 0, 1], gau: [-0.65, 0, 1.15, 0.86], bit: [0.75, 0.55, 1.2] };

export function buildDesk(ctx) {
  const tall = ctx.portrait, at = tall ? TALL : WIDE;
  ctx.frame(at.box, VIEW, true);
  ctx.add(table(tall ? 3.7 : 4.9, tall ? 4 : 3.2), 0, 0, tall ? -0.3 : 0);
  const step = (w, h, z) => ctx.add(shape((b) => b.box(0, h / 2, 0, w, h, 1.2, "#f6cf9a", { r: 0.1 })), 0, 0, z);
  if (tall) { step(3.5, 1.7, -1.75); step(3.5, 0.54, -0.35); } else step(4.6, 0.54, -0.85);
  const make = (m, key) => { const [x, y, z, s] = at[key]; m.scale.setScalar(s); return ctx.add(m, x, y, z); };
  const may = {
    maytinhban: make(desktop(CASE.grey), "maytinhban"),
    laptop: make(laptop(CASE.blue), "laptop"),
    maybang: make(tablet(CASE.yellow), "maybang"),
    dienthoai: make(phone(CASE.red), "dienthoai"),
    gau: make(teddy(), "gau"),
  };
  return { may, bit: at.bit };
}
export const HOT = {
  maytinhban: { r: 0.8, off: [0, 0.7, 0], label: "Máy tính để bàn" },
  laptop: { r: 0.8, off: [0, 0.6, 0], label: "Máy tính xách tay" },
  maybang: { r: 0.68, off: [0, 0.74, 0], label: "Máy tính bảng" },
  dienthoai: { r: 0.6, off: [0, 0.63, 0], label: "Điện thoại" },
  gau: { r: 0.68, off: [0, 0.8, 0], label: "Gấu bông" },
};
