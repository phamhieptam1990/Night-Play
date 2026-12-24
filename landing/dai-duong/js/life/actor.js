// Một "diễn viên": thân + chuyển động + bóng tiếp xúc/quầng sáng + đàn đi theo; bơi vào từ xa trong sương, rời cảnh thì tan dần.
import { makeBody } from './body.js';
import { makeMotion } from './swim.js';
import { makeShadow, makeHalo } from './props.js';

import { ANCHOR } from '../react/anchors.js';

const IN = 2.2, OUT = 1.1;
export function makeActor(THREE, { sp, model, trait, len, path, floorAt, glowTex, followers = 0, delay = 0, seen = false, calm = false }) {
  const bodies = [makeBody(THREE, model, trait, { id: sp.id })];
  for (let i = 0; i < followers; i++) bodies.push(makeBody(THREE, model, trait, { copy: true, id: sp.id }));
  const scale = len / Math.max(bodies[0].ref, 1e-6);
  path.ph = Math.random() * Math.PI * 2;   // cả đàn chung nhịp lên xuống nên không lấn vào nhau
  const members = bodies.map((body, i) => {
    const s = scale * (i ? 0.82 + 0.06 * (i % 3) : 1), half = body.size.clone().multiplyScalar(s / 2);
    body.obj.scale.setScalar(s);
    // con đi theo: chậm pha, lệch sang bên và lùi ra sau theo đường của con đầu
    const lag = path.mode === 'pass' ? len * 1.5 : Math.min(1.6, Math.max(0.6, (len * 1.7) / Math.max(path.ax, 0.05)));
    const own = i ? { ...path, C: path.C.clone(), u: path.u - i * lag } : path;
    if (i) { own.C.y += (i % 2 ? 1 : -1) * len * (1.15 + 0.25 * i); own.C.z -= i * len * 1.9; if (path.mode === 'hover') own.C.x += i * len * 1.3; }
    return { body, half, motion: makeMotion(THREE, own, floorAt), drift: 0 };
  });
  const benthic = path.mode === 'still' || path.mode === 'crawl', shadow = benthic || (path.C.y - (floorAt(path.C.x, path.C.z) ?? -99) < len * 3) ? makeShadow(THREE) : null;
  let halo = null;
  if (sp.bioluminescent && glowTex) { halo = makeHalo(THREE, glowTex); halo.position.set(bodies[0].size.x * 0.48, bodies[0].size.y * 0.2, 0); halo.scale.setScalar(0.22); bodies[0].obj.add(halo); }
  let k = seen ? 1 : 0, wait = seen ? 0 : delay, leaving = false, pace = 1;
  const rate = Math.min(1.5, Math.max(0.3, 0.9 / Math.sqrt(len + 0.15)));
  const api = {
    sp, len, members, decor: !!sp.decor, path,
    // đích cho phản ứng chạm (kp-react): con đi theo phản ứng trễ hơn một nhịp
    react: {
      gain: 1, size: len, hideAt: null, nodes: members.map((m) => ({ node: m.body.fx, len: m.body.size.x })),
      pace(v) { pace = v; }, swim(v) { bodies.forEach((b) => b.swim(v)); }, tint(r, g, b, mottle) { bodies.forEach((x) => x.tint(r, g, b, mottle)); },
      glow(v) { bodies.forEach((b) => b.glow(v)); }, alive: () => !leaving,
      anchor(name, out) {
        const b = members[api.react.lead || 0].body, at = ANCHOR[name] || ANCHOR.centre;
        b.fx.updateWorldMatrix(true, false); return b.fx.localToWorld(out.set(b.size.x * at[0], b.size.y * at[1], 0));
      }
    },
    get obj() { return members[0].body.obj; }, get half() { return members[0].half; }, get dead() { return leaving && k <= 0; }, get leaving() { return leaving; },
    tris: bodies.reduce((s, b) => s + b.tris, 0), calls: bodies.reduce((s, b) => s + b.calls, 0) + (shadow ? 1 : 0) + (halo ? 1 : 0),
    addTo(g) { members.forEach((m) => g.add(m.body.obj)); if (shadow) g.add(shadow.mesh); },
    leave() { leaving = true; },
    tone(deep, glow) { bodies.forEach((b) => b.tone(deep, Math.max(glow, trait.glow || 0), trait.dim || 1)); if (halo) halo.material.opacity = 0.2 + deep * 0.6; },
    update(dt, t, still) {
      if (wait > 0 && !leaving) wait -= dt;
      else k = Math.max(0, Math.min(1, k + dt / (leaving ? -OUT : calm ? IN * 3.5 : IN)));
      const e = k * k * (3 - 2 * k);
      for (const m of members) {
        const s = m.motion.step(m.body.obj, m.half, dt * pace, t, still);
        if (leaving) m.drift += dt * (2 + len);
        if (!benthic) m.body.obj.position.z -= (1 - e) * (calm ? 10 : Math.min(5, 1.5 + len * 0.5)) + (leaving ? m.drift * 0.4 : 0);
        m.body.obj.visible = k > 0.01; m.body.setFade(e);
        if (m.body.obj.visible) m.body.update(dt * (still ? 0.3 : 1), t, rate, s.effort);
      }
      shadow?.place(members[0].body.obj, members[0].half, floorAt, e);
      if (halo) halo.visible = k > 0.5;
    },
    dispose() { if (halo) { halo.removeFromParent(); halo.material.dispose(); } shadow?.dispose(); bodies.forEach((b) => b.dispose()); }
  };
  return api;
}
