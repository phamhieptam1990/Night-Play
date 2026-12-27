/* Bit đứng/ngồi TRONG cảnh (không phải Bit góc màn): chớp mắt, đổi tư thế qua f(phần, t). */
import { bitModel } from "../core/bit.js";

export function sceneBit(ctx, size) {
  const m = bitModel();
  m.root.scale.setScalar(size);
  ctx.add(m.root);
  const feet = m.root.children.filter((c) => c !== m.body && c.isMesh).slice(0, 2);
  let pose = null, blink = 2, happy = false;
  ctx.tick((dt, t) => {
    blink -= dt;
    if (blink < -0.13) blink = 2.5 + Math.random() * 2;
    m.eyes.forEach((e) => { e.open.visible = !happy; e.happy.visible = happy; e.e.scale.y = blink < 0 && !happy ? 0.12 : 1; });
    pose?.(m, t, dt);
  });
  return { m, feet, root: m.root, set pose(f) { pose = f; }, set happy(v) { happy = v; } };
}
