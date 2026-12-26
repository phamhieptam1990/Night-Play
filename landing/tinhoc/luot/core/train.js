/* Đoàn tàu là một danh sách: mỗi toa một phần tử, biển chỉ số trên nóc. to(list) tự dựng chuyển động chèn, tháo, đổi hàng.
   Dùng chung b22-b25. Cần tickTweens(dt) (kit-nha-may.js) trong vòng vẽ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit, tween, ease } from "./kit-nha-may.js";
import { tag } from "../b19/world.js";
import { mesh, flat, track, loco } from "./train-world.js";

export const PITCH = 1.14;
const BODY = ["#ff7a9c", "#4bb4f0", "#ffb33c", "#9b7bf5", "#43c7a0", "#ff8a5c"];
const show = (v) => (typeof v === "boolean" ? (v ? "True" : "False") : String(v));

function makeCar(parent, mat, color) {
  const g = new THREE.Group();
  parent.add(g);
  g.add(mesh(mat, (b) => {
    b.box(0, 0.06, 0, 1.04, 0.12, 0.66, "#2d4b63", { r: 0.04 });
    b.box(0, 0.47, 0, 0.98, 0.7, 0.6, color, { r: 0.09, glow: 0.2 });
    for (const x of [-0.31, 0.31]) for (const z of [-0.3, 0.3]) b.cyl(x, -0.02, z, 0.12, 0.12, 0.08, "#233243", { rx: Math.PI / 2, seg: 12 });
    b.box(0.55, 0.08, 0, 0.12, 0.06, 0.1, "#233243", { r: 0.02 });
  }));
  const lid = mesh(mat, (b) => {
    b.box(0.5, 0, 0, 1.02, 0.11, 0.68, "#fff6e0", { r: 0.05, glow: 0.3 });
    b.box(0.5, 0.08, 0, 0.3, 0.07, 0.2, color, { r: 0.03, glow: 0.3 });
  });
  lid.position.set(-0.5, 0.87, 0);
  g.add(lid);
  const face = panel(0.82, 0.54, null, { px: 190 });
  face.position.set(0, 0.47, 0.312);
  g.add(face);
  const index = tag(g, 0.46, "#0b3550").move(0, 1.19, 0.2);
  const back = tag(g, 0.4, "#9a0f3f").move(0, -0.27, 0.6);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 36), flat("#ffd23f", { side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.1;
  ring.scale.y = 0.75;
  ring.visible = false;
  g.add(ring);
  let shown = null;
  const car = {
    group: g, value: undefined, hidden: false, ring,
    paint() {
      const text = car.hidden ? "?" : show(car.value);
      if (text === shown) return;
      shown = text;
      face.redraw((c, W, H) => {
        round(c, 4, 4, W - 8, H - 8, 24, car.hidden ? "#163a55" : "#ffffff");
        fit(c, text, W / 2, H / 2 + 4, W - 26, H * 0.72, car.hidden ? "#ffe08a" : "#0b2c44");
      });
      face.layers.mask = g.layers.mask;
    },
    /* nắp bật lên như mở nóc toa */
    open(on, ms = 260) {
      const a = lid.rotation.z, z = on ? 1.15 : 0;
      if (Math.abs(a - z) < 0.01) return Promise.resolve();
      return tween(ms, (k) => (lid.rotation.z = a + (z - a) * k), ease.out);
    },
    labels(i, n, pos, neg) { index.set(pos ? String(i) : ""); back.set(neg ? String(i - n) : ""); },
  };
  return car;
}

export function makeTrain(parent, mat, reduce, o = {}) {
  const root = new THREE.Group();
  parent.add(root);
  const rails = new THREE.Group(), engine = loco(mat);
  root.add(rails, engine);
  let cars = [], slots = o.slots || 4, per = slots, rows = 1, pos = true, neg = false, made = 0, gen = 0;

  function spot(i) {
    const r = Math.max(0, Math.min(rows - 1, Math.floor(i / per))), c = i - r * per, up = rows - 1 - r;
    return [(c - (per - 1) / 2) * PITCH + 0.45, up * 1.95, -up * 1.15];
  }
  /* slots = số chỗ tối đa phải thấy; maxPer = số toa một hàng nhiều nhất trước khi tách lên cầu cạn */
  function layout(n, maxPer) {
    slots = n;
    rows = n > maxPer ? Math.ceil(n / maxPer) : 1;
    per = Math.ceil(n / rows);
    rails.children.forEach((m) => m.geometry.dispose());
    rails.clear();
    const x0 = spot(0)[0] - PITCH * 1.6, x1 = spot(per - 1)[0] + PITCH * 0.75;
    rails.add(mesh(mat, (b) => {
      for (let r = 0; r < rows; r++) {
        const p = spot(r * per);
        track(b, r ? x0 + 0.6 : x0 - (rows > 1 ? 0.2 : 7), r ? x1 + 7 : x1 + (rows > 1 ? 0.3 : 7), p[1], p[2]);
      }
    }));
    rails.traverse((m) => (m.layers.mask = root.layers.mask));
    const head = spot(0);
    engine.position.set(head[0] - PITCH + 0.04, head[1], head[2]);
    place(true);
  }
  function relabel() { cars.forEach((c, i) => c.labels(i, cars.length, pos, neg)); }
  function place(instant, ms = 420) {
    relabel();
    return Promise.all(cars.map((c, i) => {
      const to = new THREE.Vector3(...spot(i)), a = c.group.position.clone();
      if (instant || a.distanceTo(to) < 0.01) { c.group.position.copy(to); c.group.scale.setScalar(1); return null; }
      return tween(ms, (k) => c.group.position.lerpVectors(a, to, k));
    }));
  }
  function add(value) {
    const car = makeCar(root, mat, BODY[made++ % BODY.length]);
    car.value = value;
    car.group.traverse((m) => (m.layers.mask = root.layers.mask));
    car.paint();
    return car;
  }
  /* chữ sprite dùng chung bộ đệm nên không huỷ; lưới và mặt canvas thì huỷ */
  const drop = (car) => {
    root.remove(car.group);
    car.group.traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); m.material.map?.dispose(); });
  };
  const api = {
    group: root, engine, spot,
    get cars() { return cars; }, get values() { return cars.map((c) => c.value); }, get rows() { return rows; }, get per() { return per; },
    layout,
    /* dựng lại đoàn tàu, không chuyển động */
    set(list, hidden = false) {
      gen++;
      if (list.length === cars.length) cars.forEach((c, i) => (c.value = list[i]));
      else {
        cars.forEach(drop);
        made = 0;
        cars = list.map((v) => add(v));
      }
      cars.forEach((c) => { c.hidden = hidden; c.open(false, 1); c.ring.visible = false; c.paint(); });
      place(true);
    },
    /* list mới dài hơn một toa thì chèn, ngắn hơn thì tháo, bằng thì đổi hàng; from = độ lệch chỗ toa mới bay vào */
    async to(list, from = [0, 2.6, 0]) {
      const g = gen, n = cars.length;
      let k = 0;
      while (k < n && k < list.length && cars[k].value === list[k]) k++;
      if (list.length === n + 1) {
        const car = add(list[k]), at = spot(k);
        cars.splice(k, 0, car);
        const start = new THREE.Vector3(at[0] + from[0], at[1] + from[1], at[2] + from[2]), end = new THREE.Vector3(...at);
        car.group.position.copy(start);
        const slide = Promise.all(cars.map((c, i) => {
          if (c === car) return null;
          const a = c.group.position.clone(), to = new THREE.Vector3(...spot(i));
          return tween(360, (t) => c.group.position.lerpVectors(a, to, t));
        }));
        relabel();
        await slide;
        if (g !== gen) return;
        await tween(from[0] ? 700 : 380, (t) => car.group.position.lerpVectors(start, end, t), ease.back);
        place(true);
      } else if (list.length === n - 1) {
        const [car] = cars.splice(k, 1), a = car.group.position.clone();
        await tween(420, (t) => {
          car.group.position.set(a.x + t * 0.6, a.y + t * 2.4, a.z + t * 0.6);
          car.group.scale.setScalar(1 - t * 0.95);
        }, ease.io);
        drop(car);
        if (g === gen) await place(false);
      } else if (list.length === n) {
        for (let i = 0; i < n; i++) {
          if (cars[i].value === list[i]) continue;
          await cars[i].open(true);
          if (g !== gen) return;
          cars[i].value = list[i];
          cars[i].paint();
          await cars[i].open(false, 340);
        }
      } else api.set(list);
    },
    index(p, n) { pos = p; neg = n; relabel(); },
    mark(i) { cars.forEach((c, k) => (c.ring.visible = k === i)); },
    /* tâm toa / chỗ trống i, dùng cho nút chạm và mũi tên */
    center(i) { const p = spot(i); return [p[0], p[1] + 0.48, p[2] + 0.3]; },
    box(top = 1.45) {
      const up = rows - 1;
      return [spot(0)[0] - PITCH - 0.5, -0.45, -up * 1.15 - 0.4, spot(per - 1)[0] + 0.58, up * 1.95 + top, 0.6];
    },
  };
  layout(slots, o.maxPer || 8);
  return api;
}

/* mũi tên chỉ số: cái nón chúc xuống + nhãn như A[-1] */
export function makePointer(parent) {
  const g = new THREE.Group();
  parent.add(g);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 4), flat("#e8265f"));
  cone.rotation.x = Math.PI;
  g.add(cone);
  const text = tag(g, 0.5, "#8d0c38").move(0, 0.45, 0);
  const to = new THREE.Vector3();
  let has = false;
  g.visible = false;
  return {
    group: g,
    at(p, label) {
      g.visible = !!p;
      if (!p) { has = false; return; }
      to.set(p[0], p[1] + 1.2, p[2]);
      if (!has) g.position.copy(to);
      has = true;
      text.set(label || "");
      g.traverse((m) => (m.layers.mask = parent.layers.mask));
    },
    tick(dt, t) {
      if (!has) return;
      const k = Math.min(1, dt * 9);
      g.position.x += (to.x - g.position.x) * k;
      g.position.z += (to.z - g.position.z) * k;
      g.position.y += (to.y + Math.sin(t * 4) * 0.05 - g.position.y) * k;
    },
  };
}
