/* Chủ cảnh của sổ: mỗi trang một cảnh nhỏ trên tầng riêng (lớp vẽ 1, không đụng cảnh bài học),
   xếp chồng dọc nên lật trang là máy quay lướt xuống. Đóng khung cảnh vào đúng chỗ chữ chừa ra. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../geo.js";
import { nightMaterial, Lamps } from "../mat.js";
import { Wire } from "../wire.js";
import { label } from "../fx.js";
import { audio } from "./audio.js";

const GAP = 24;
const HOME = { yaw: 0.16, pitch: 0.26, lift: 0 };

export function createScenes(stage) {
  const made = new Map();
  let cur = null, rect = null, view = { ...HOME }, goalView = { ...HOME }, box = null, dirty = true, open = false;

  function build(key, slot, builder) {
    if (made.has(key)) return made.get(key);
    const group = new THREE.Group(), mat = nightMaterial(), ticks = [], timers = new Set();
    group.position.y = -slot * GAP;
    stage.scene.add(group);
    const ctx = {
      group, mat, b: new Builder(), lamps: new Lamps(mat), reduce: stage.reduce, actors: [], sound: audio,
      tick: (f) => ticks.push(f),
      wire(segs, o) { const w = new Wire(group, segs, o); ticks.push((dt) => w.tick(stage.reduce ? dt * 0.35 : dt)); return w; },
      label(text, x, y, z, o) { const s = label(text, o); s.position.set(x, y, z); group.add(s); return s; },
      /* hẹn giờ để tiếng và hình khớp nhau; đổi trang thì huỷ */
      later(ms, f) { const t = setTimeout(() => { timers.delete(t); f(); }, stage.reduce ? Math.min(ms, 60) : ms); timers.add(t); return t; },
      stopTimers() { timers.forEach(clearTimeout); timers.clear(); },
    };
    const api = builder(ctx);
    group.add(ctx.b.mesh(mat));
    group.traverse((o) => o.layers.set(1));
    const s = { group, mat, ticks, ctx, api, slot };
    made.set(key, s);
    return s;
  }
  const world = (b) => {
    const y = cur.group.position.y;
    return [b[0], b[1] + y, b[2], b[3], b[4] + y, b[5]];
  };
  function frame(snap) {
    if (!cur || !rect) return;
    stage.focus(rect);
    stage.frame(world(box), snap, 0, 1, { ...view });
  }
  stage.onTick((dt, t) => {
    if (!open || !cur) return;
    let moving = false;
    for (const k of ["yaw", "pitch"]) {
      const d = goalView[k] - view[k];
      if (Math.abs(d) < 0.002) continue;
      view[k] += d * (stage.reduce ? 1 : Math.min(1, dt * 4));
      moving = true;
    }
    if (moving || dirty) { dirty = false; frame(false); }
    made.forEach((s) => {
      /* đứng yên chỉ vẽ cảnh đang xem; đang lướt mới vẽ thêm hai cảnh kề */
      s.group.visible = s === cur || (Math.abs(s.slot - cur.slot) <= 1 && !stage.settled());
      if (!s.group.visible) return;
      s.mat.uniforms.uOrigin.value.copy(s.group.position);
      s.ctx.lamps.tick(dt);
      s.ticks.forEach((f) => f(dt, t));
    });
  });

  return {
    open() { open = true; stage.camera.layers.set(1); },
    close() {
      open = false;
      cur?.ctx.stopTimers();
      cur = null;
      made.forEach((s) => (s.group.visible = false));
      stage.camera.layers.set(0);
      stage.focus(null);
    },
    /* chuyển sang cảnh của một trang */
    show(key, slot, builder, snap) {
      const next = build(key, slot, builder);
      if (cur !== next) cur?.ctx.stopTimers();
      const first = !cur;
      cur = next;
      box = cur.api.box;
      goalView = { ...HOME, ...cur.api.view };
      view = { ...goalView };
      dirty = true;
      if (rect) frame(snap || first);
      return cur.api;
    },
    place(r) {
      rect = r;
      dirty = true;
    },
    snap() { frame(true); },
    /* đổi góc máy / khung (lật "Vì sao?") */
    look(v, b) {
      goalView = { ...HOME, ...cur.api.view, ...v };
      box = b || cur.api.box;
      dirty = true;
    },
    /* điểm trong cảnh -> [x, y, bán kính px một đơn vị] trên màn */
    project(at) {
      const y = at[1] + cur.group.position.y;
      const [px, py] = stage.project(at[0], y, at[2]);
      return [px, py, stage.unit(at[0], y, at[2])];
    },
    onTick: (f) => stage.onTick((dt, t) => open && f(dt, t)),
    drag: (dy) => stage.setDrag(dy),
    get api() { return cur?.api; },
    reduce: stage.reduce,
  };
}
