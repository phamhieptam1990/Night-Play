/* Con bọ của bàn thử: bọ cánh cứng có mắt và miệng cười; laugh() nhảy cười, caught() nằm yên. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, blob, tween } from "./kit-nha-may.js";

export function benchBug(mat, color = "#e4572e") {
  const g = new THREE.Group(), body = new THREE.Group();
  body.add(built(mat, (b) => {
    b.ball(0, 0.3, 0, 0.3, color, { seg: 18, seg2: 14 });
    b.box(0, 0.58, -0.05, 0.035, 0.04, 0.4, "#3a1c12", { r: 0 });
    for (const [x, z] of [[-0.14, -0.1], [0.14, -0.14], [-0.17, 0.08]]) b.ball(x, 0.53, z, 0.055, "#3a1c12");
    b.ball(0, 0.27, 0.27, 0.17, "#3a1c12");
    for (const x of [-0.08, 0.08]) {
      b.ball(x, 0.34, 0.41, 0.055, "#ffffff", { glow: 1 });
      b.ball(x, 0.34, 0.458, 0.026, "#111111");
      b.cyl(x * 1.6, 0.56, 0.3, 0.012, 0.012, 0.22, "#3a1c12", { rz: -x * 4 });
      b.ball(x * 2.5, 0.67, 0.3, 0.035, "#ffd23f");
    }
    b.torus(0, 0.24, 0.43, 0.07, 0.016, "#ffffff", { arc: Math.PI, rz: Math.PI });
    for (const x of [-0.3, 0.3]) for (const z of [-0.15, 0.02, 0.19]) b.cyl(x, 0.09, z, 0.022, 0.022, 0.2, "#3a1c12", { rz: x * 2.4 });
  }));
  const shade = blob(0.6, 0.6);
  shade.position.y = 0.012;
  g.add(body, shade);
  let t = 0, mood = "calm";
  return {
    group: g,
    laugh() { mood = "laugh"; },
    calm() { mood = "calm"; body.rotation.z = 0; body.position.y = 0; },
    hop() { return tween(500, (k, raw) => { body.position.y = Math.sin(Math.PI * raw) * 0.35; }); },
    tick(dt) {
      if (mood !== "laugh") return;
      t += dt;
      body.position.y = Math.abs(Math.sin(t * 7)) * 0.16;
      body.rotation.z = Math.sin(t * 14) * 0.12;
    },
  };
}
