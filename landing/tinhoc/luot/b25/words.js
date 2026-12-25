/* Các "toa từ" của bài 25: mỗi từ một dây hạt riêng, xếp chồng từ trên xuống. */
import { BEADS } from "../core/train-beads.js";

export const GAP = 1.28;
/* n chỗ; y0 = hàng dưới cùng */
export function wordRack(s, n, y0 = 0.3) {
  const rows = Array.from({ length: n }, (_, i) => s.string({ y: y0 + (n - 1 - i) * GAP, posts: false, rope: "#17986f", per: [9, 12] }));
  return {
    rows,
    show(list) { rows.forEach((r, i) => r.set(list[i] || "", () => BEADS[(i * 2 + 1) % BEADS.length])); },
    clear() { rows.forEach((r) => r.set("")); },
  };
}
