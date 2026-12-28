/* Dấu hiệu nối của luật "nếu... thì...": chuỗi chấm từ chỗ xảy ra điều kiện tới chỗ việc được làm, sáng lần lượt. */
import { THREE, ghostColor } from "../core/world.js";
import { key3d } from "../core/nut3d.js";
import { LEAN } from "../core/vong.js";

export const G = -0.73;
/* an: chấm chỉ hiện khi đang truyền (dấu nối đè lên cửa, lên trời thì nghỉ trông như vết bẩn) */
export function noi(ctx, from, to, n = 6, bend = 0.25, an = false) {
  const dots = Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), new THREE.MeshBasicMaterial({ color: ghostColor(), transparent: true, opacity: 0.45 }));
    ctx.add(m, from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + Math.sin(Math.PI * k) * bend, from[2] + (to[2] - from[2]) * k);
    m.visible = !an;
    return m;
  });
  const paint = (m, on) => {
    m.material.color.set(on ? "#ffb300" : ghostColor());
    m.material.opacity = on ? 1 : 0.45;
    m.scale.setScalar(on ? 1.5 : 1);
    m.visible = on || !an;
  };
  return {
    set: (on) => dots.forEach((d) => paint(d, on)),
    async run() {
      dots.forEach((d) => paint(d, false));
      for (const d of dots) {
        paint(d, true);
        ctx.sfx.tick();
        await ctx.sleep(110);
        if (!ctx.alive()) return;
      }
    },
  };
}
/* thẻ hình đứng thẳng (không chạm); userData.paint(hình) đổi hình */
export const the = (ctx, draw, x, y, z = 0, size = 0.66, color = "#9b7bff") => ctx.add(key3d(size, size, color, draw, LEAN), x, y, z);
/* ngoài sân hoặc trong phòng, nhìn gần thẳng: xếp theo chiều cao */
export const front = (ctx, box, opts = { san: true, gon: true }) => ctx.frame(box, { yaw: 0, pitch: LEAN, lift: 0 }, true, opts);
