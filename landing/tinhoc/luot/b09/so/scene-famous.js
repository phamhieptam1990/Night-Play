/* Ba con sâu nổi tiếng: chồng ba tấm lịch 1999, 2001, 2017; con sâu leo tới năm đang xem. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { texture, plate, rr, write } from "../d3/kit.js";
import { wormMini } from "../d3/things.js";
import { room, sfx } from "./world.js";

const CARDS = [["1999", "Melissa", "hơn 1 tỉ USD", "#ffd36b"], ["2001", "Code Red", "2 tỉ USD · 10 ngày", "#ff9d6b"], ["2017", "WannaCry", "khoá tệp đòi tiền", "#c4a6ff"]];

export function famousScene(ctx) {
  const tint = room(ctx), b = ctx.b;
  b.box(0, 0.14, 0.15, 3.6, 0.24, 0.9, "#54497f", { r: 0.08 });
  const cards = CARDS.map(([year, name, note, color], i) => {
    const g = new THREE.Group();
    g.position.set(i % 2 ? 0.22 : -0.22, 1.05 + i * 1.55, 0.2);
    ctx.group.add(g);
    const tex = texture(640, 280, (c, w, h) => {
      rr(c, 0, 0, w, h, 34, color); rr(c, 14, 92, w - 28, h - 106, 24, "#fffaf0");
      write(c, year, w / 2, 50, 66, "#1d1747");
      write(c, name, w / 2, 152, 78, "#1d1747", 900, w - 40);
      write(c, note, w / 2, 230, 46, "#5a1f6b", 900, w - 40);
    });
    const face = plate(g, 3.1, 1.36, tex);
    return { g, face };
  });
  const worm = wormMini(ctx.group, ctx.mat, 1.9);
  const goal = new THREE.Vector3(1.55, 1.7, 0.7);
  worm.position.copy(goal);
  let at = 0;
  ctx.tick((dt, t) => {
    worm.position.lerp(goal, ctx.reduce ? 1 : Math.min(1, dt * 5));
    worm.rotation.z = Math.sin(t * 5) * 0.08;
    cards.forEach((c, i) => {
      const s = c.g.scale.x + ((i === at ? 1.1 : 0.94) - c.g.scale.x) * (ctx.reduce ? 1 : Math.min(1, dt * 8));
      c.g.scale.setScalar(s);
      c.g.position.z = i === at ? 0.45 : 0.2;
    });
  });
  return {
    box: [-1.95, 0.1, 0, 2.05, 5.1, 0.8], view: { yaw: 0.1, pitch: 0.2 },
    set(i, o = {}) {
      at = i;
      goal.set(1.55, 1.05 + i * 1.55 + 0.75, 0.75);
      cards.forEach((c, k) => c.face.material.color.set(k === i ? 0xffffff : 0x8d88b8));
      tint("bad");
      if (!o.instant) sfx.stamp(ctx, i);
    },
  };
}
