/* Bíp: robot tưới vườn. Đi theo cung nhảy, ướt chân khi rơi xuống ao rồi tự leo lên. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";

export function makeRobot(parent, mat, reduce) {
  const g = new THREE.Group(), body = new THREE.Group(), b = new Builder();
  b.box(0, 0.42, 0, 0.5, 0.42, 0.4, "#ffd23f", { r: 0.16, glow: 0.2 });
  b.box(0, 0.83, 0.02, 0.56, 0.36, 0.38, "#ffffff", { r: 0.15, glow: 0.2 });
  b.box(0, 0.83, 0.2, 0.42, 0.23, 0.04, "#14343a", { r: 0.08, glow: 0.4 });
  for (const x of [-0.11, 0.11]) b.ball(x, 0.85, 0.23, 0.052, "#7dffd8", { ky: 1.2, glow: 1, seg: 8, seg2: 6 });
  b.cyl(0, 1.08, 0, 0.018, 0.018, 0.16, "#14343a", { seg: 6 });
  b.ball(0.07, 1.18, 0, 0.11, "#43c466", { ky: 0.4, rz: 0.5, glow: 0.4, seg: 8, seg2: 6 });
  for (const s of [-1, 1]) {
    b.cyl(s * 0.17, 0.13, 0, 0.13, 0.13, 0.12, "#2b5560", { rz: Math.PI / 2, seg: 12 });
    b.ball(s * 0.3, 0.45, 0.02, 0.09, "#ffab2e", { glow: 0.2, seg: 8, seg2: 6 });
  }
  b.cyl(0.42, 0.47, 0.12, 0.04, 0.07, 0.3, "#39b6e8", { rz: -1.2, seg: 8, glow: 0.3 });
  body.add(b.mesh(mat));
  g.add(body);
  parent.add(g);
  const HOME = new THREE.Vector3(-2.72, 0.06, -1.3), from = new THREE.Vector3(), to = HOME.clone();
  g.position.copy(HOME);
  g.scale.setScalar(0.86);
  let k = 1, dur = 0.3, arc = 0.5, wet = 0, joy = 0, t = 0;
  return {
    group: g,
    /* đứng lệch sang trái ô để không che cây */
    go(x, z, o = {}) {
      from.copy(g.position);
      to.set(x - 0.34, 0.06, z + 0.26);
      dur = o.dur || 0.3; arc = o.arc ?? 0.55; k = 0;
      wet = o.wet ? 1.1 : 0;
      if (reduce) { g.position.copy(to); k = 1; }
    },
    setHome(x, z) { HOME.set(x, 0.06, z); },
    put(x, z) { from.set(x - 0.34, 0.06, z + 0.26); to.copy(from); g.position.copy(from); k = 1; wet = 0; },
    home() { from.copy(HOME); to.copy(HOME); g.position.copy(HOME); k = 1; wet = 0; },
    cheer() { joy = 1; },
    tick(dt) {
      t += dt;
      if (k < 1) {
        k = Math.min(1, k + dt / dur);
        g.position.lerpVectors(from, to, k);
        g.position.y += Math.sin(k * Math.PI) * arc;
      }
      wet = Math.max(0, wet - dt);
      joy = Math.max(0, joy - dt * 0.9);
      /* rơi ao: chìm rồi leo lên, lắc mình */
      body.position.y = (wet > 0.5 && k >= 1 ? -0.4 * Math.sin(((wet - 0.5) / 0.6) * Math.PI) : 0) + (reduce ? 0 : Math.abs(Math.sin(joy * 14)) * 0.35 * joy);
      body.rotation.z = reduce ? 0 : wet > 0 && wet <= 0.5 ? Math.sin(wet * 50) * 0.2 : Math.sin(t * 1.7) * 0.03;
      body.rotation.y = joy * Math.PI * 2;
    },
  };
}
