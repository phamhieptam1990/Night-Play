/* Sân + phòng kính của bài phạm vi biến: hộp biến trong/ngoài, màn hình in, tay robot, tia nhìn, bàn tay mò, cờ đoán.
   Ngoài sân = dưới đất; phòng kính = tầng trên, chỉ dựng khi hàm được gọi. Hộp ngoài có NÚM TRÒN, hộp trong có MÁI NHỌN
   (kèm chữ "ngoài"/"trong") để không phải dựa vào màu. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, round, fit, blob, tween, fly, squash, puffs, ease } from "./kit-nha-may.js";
import { fnTag, mesh } from "./fn-room.js";

export const SCOPE_BOX = [-1.95, -0.22, -0.7, 1.95, 3.55, 1.0];
export const SCOPE_VIEW = { yaw: 0.08, pitch: 0.2 };
export const OUT_AT = [[-1.02, 0, 0.45], [0.02, 0, 0.62]];
export const IN_AT = [[-1.06, 1.58, -0.15], [0, 1.58, -0.15], [1.06, 1.58, -0.15]];
const FLOOR = 1.5;

function yard(group, mat) {
  group.add(mesh(mat, (b) => {
    b.box(0, -0.16, 0.12, 4.1, 0.26, 2.1, "#8fd46f", { r: 0.12 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++)
      b.box(-1.5 + i * 1.0 + (j % 2) * 0.3, -0.025, 0.05 + j * 0.62, 0.72, 0.02, 0.42, "#f4ead2", { r: 0.008 });
    for (const [x, y, r, c] of [[-1.75, 0.3, 0.4, "#52b96b"], [1.8, 0.36, 0.46, "#43a861"], [-1.3, 0.14, 0.24, "#6cc878"], [1.3, 0.12, 0.22, "#6cc878"]])
      b.ball(x, y, -0.78, r, c, { seg: 12, seg2: 8 });
    for (let i = 0; i < 9; i++) b.ball(-1.8 + i * 0.45, 0.04, 1.08, 0.045, i % 2 ? "#ff7fa8" : "#ffe06a", { seg: 7, seg2: 5 });
    /* hai cột đỡ sàn phòng kính + sàn */
    for (const x of [-1.66, 1.66]) b.cyl(x, FLOOR / 2 - 0.05, -0.45, 0.06, 0.08, FLOOR - 0.1, "#e9eef8", { seg: 10 });
    b.box(0, FLOOR - 0.06, -0.15, 3.56, 0.12, 0.92, "#dfe6fb", { r: 0.05 });
    b.box(0, FLOOR - 0.06, 0.32, 3.4, 0.05, 0.03, "#7c6cf0", { r: 0.01 });
  }));
}

const tex = (w, h, draw) => panel(w, h, draw, { px: 220 });
/* chỉ dọn tấm chữ riêng của hộp; bóng đổ dùng chung vật liệu nên để yên */
const free = (v) => v.own.forEach((p) => { p.geometry.dispose(); p.material.map.dispose(); p.material.dispose(); });

/* hộp biến: where = "out" | "in" */
function varBox(mat, where, name, value) {
  const g = new THREE.Group(), out = where === "out", body = out ? "#ffb238" : "#8f7bff", trim = out ? "#b86a00" : "#4b39b8";
  g.add(built(mat, (b) => {
    b.box(0, 0.4, 0, 0.94, 0.8, 0.5, body, { r: 0.12 });
    b.box(0, 0.83, 0, 1.0, 0.09, 0.56, trim, { r: 0.04 });
    if (out) { b.cyl(0, 0.92, 0, 0.05, 0.07, 0.12, trim); b.ball(0, 1.03, 0, 0.11, "#ffe06a"); }
    else b.cone(0, 1.02, 0, 0.34, 0.3, "#ff8fc0", { seg: 4, ry: Math.PI / 4 });
  }));
  const head = tex(0.84, 0.24), face = tex(0.8, 0.4);
  head.position.set(0, 0.65, 0.262);
  face.position.set(0, 0.3, 0.262);
  head.redraw((c, W, H) => { round(c, 0, 0, W, H, H * 0.4, "#fff"); fit(c, `${name} · ${out ? "ngoài" : "trong"}`, W / 2, H / 2 + 2, W * 0.9, H * 0.8, trim); });
  const set = (v) => face.redraw((c, W, H) => { round(c, 0, 0, W, H, H * 0.22, "#10243a"); fit(c, String(v), W / 2, H / 2 + 3, W * 0.88, H * 0.82, "#eafff8", 900, true); });
  set(value);
  g.add(head, face, blob(1.0, 0.6));
  return { group: g, set, name, where, value, own: [head, face] };
}

export function scopeWorld(group, mat) {
  yard(group, mat);
  const front = tex(2.5, 0.23);
  front.position.set(0, -0.165, 1.185);
  front.redraw((c, W, H) => { round(c, 0, 0, W, H, H * 0.4, "#1f5a34"); fit(c, "SÂN NGOÀI · biến toàn cục", W / 2, H / 2 + 2, W * 0.94, H * 0.8, "#fff"); });
  group.add(front);
  const outs = new Map(), ins = new Map();
  let instant = false, open = false;
  const puff = puffs(group, "#8f7bff", 14);
  const ms = (n) => (instant ? 0 : n);

  /* ---------- phòng kính ---------- */
  const room = new THREE.Group();
  room.position.set(0, FLOOR, -0.15);
  const glassMat = new THREE.MeshBasicMaterial({ color: "#bdefff", transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
  const pane = (w, h, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    room.add(m);
  };
  pane(3.3, 1.5, 0, 0.75, -0.42);
  pane(0.84, 1.5, -1.65, 0.75, 0, Math.PI / 2);
  pane(0.84, 1.5, 1.65, 0.75, 0, Math.PI / 2);
  room.add(built(mat, (b) => {
    for (const x of [-1.65, 1.65]) for (const z of [-0.42, 0.42]) b.box(x, 0.76, z, 0.07, 1.52, 0.07, "#ffffff", { r: 0.02 });
    b.box(0, 1.55, 0, 3.46, 0.09, 0.98, "#7c6cf0", { r: 0.04 });
    for (const x of [-0.5, 0.55]) b.box(x, 0.8, -0.4, 0.04, 1.2, 0.01, "#e6fbff", { r: 0, rz: -0.5 });
  }));
  const sign = tex(2.3, 0.34);
  sign.position.set(0, 1.77, 0.45);
  room.add(sign);
  room.visible = false;
  group.add(room);
  const empty = fnTag(group, 0.25, "#2b2470").move(0, FLOOR + 0.55, 0);
  const IDLE = "Chưa gọi hàm: chưa có phòng";
  empty.set(IDLE);

  /* ---------- màn hình in ---------- */
  const screen = new THREE.Group();
  screen.position.set(1.05, 0, 0.3);
  screen.add(built(mat, (b) => {
    b.box(0, 0.1, 0, 0.55, 0.1, 0.36, "#6d7f9c", { r: 0.04 });
    b.cyl(0, 0.26, 0, 0.06, 0.06, 0.26, "#6d7f9c");
    b.box(0, 0.72, 0, 1.5, 0.78, 0.12, "#eef2ff", { r: 0.04 });
  }));
  const lcd = tex(1.36, 0.64);
  lcd.position.set(0, 0.72, 0.072);
  screen.add(lcd);
  group.add(screen);
  let lines = [];
  const paint = (bad) => lcd.redraw((c, W, H) => {
    round(c, 0, 0, W, H, H * 0.12, bad ? "#a80f35" : "#10243a");
    fit(c, "màn hình", W / 2, H * 0.16, W * 0.9, H * 0.18, bad ? "#ffd9e0" : "#9fd8ff");
    const show = bad ? [bad, "(lỗi)"] : lines.slice(-2);
    show.forEach((t, i) => fit(c, t, W / 2, H * (0.48 + i * 0.3), W * 0.92, H * 0.3, "#fff", 900, true));
  });
  paint();

  /* ---------- tay robot ---------- */
  const arm = new THREE.Group(), rod = built(mat, (b) => b.cyl(0, 0.5, 0, 0.08, 0.08, 1, "#ff5f8f", { seg: 10 }));
  const claw = built(mat, (b) => {
    b.ball(0, 0, 0, 0.13, "#ff5f8f");
    for (const x of [-0.13, 0.13]) b.box(x, -0.13, 0, 0.06, 0.22, 0.09, "#c02a5c", { r: 0.02 });
  });
  const armTag = fnTag(group, 0.22, "#8a0f3c");
  arm.add(rod, claw);
  arm.visible = false;
  group.add(arm);
  const base = new THREE.Vector3(0.3, FLOOR - 0.02, 0.4), tip = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const stretch = (k, to) => {
    tip.lerpVectors(base, to, k);
    const d = tip.clone().sub(base), len = Math.max(0.01, d.length());
    rod.position.copy(base);
    rod.scale.set(1, len, 1);
    rod.quaternion.setFromUnitVectors(UP, d.normalize());
    claw.position.copy(tip);
  };

  /* ---------- tia nhìn qua kính ---------- */
  const beam = new THREE.Group(), dotMat = new THREE.MeshBasicMaterial({ color: "#ffd000" }), dotGeo = new THREE.SphereGeometry(0.055, 8, 6);
  for (let i = 0; i < 9; i++) beam.add(new THREE.Mesh(dotGeo, dotMat));
  beam.visible = false;
  group.add(beam);
  const seen = fnTag(group, 0.3, "#6a3c00");

  /* ---------- bàn tay mò ---------- */
  const glove = built(mat, (b) => {
    b.box(0, 0, 0, 0.3, 0.3, 0.16, "#ffd9a8", { r: 0.07 });
    for (let i = 0; i < 4; i++) b.box(-0.11 + i * 0.075, 0.24, 0, 0.065, 0.24, 0.11, "#ffd9a8", { r: 0.03 });
    b.box(-0.2, 0.02, 0, 0.16, 0.08, 0.11, "#ffd9a8", { r: 0.03, rz: -0.5 });
    b.box(0, -0.24, 0, 0.34, 0.2, 0.2, "#2f8fd0", { r: 0.05 });
  });
  glove.visible = false;
  group.add(glove);
  const gloveTag = fnTag(group, 0.3, "#8a0f3c");

  /* ---------- cờ đoán + chỗ hộp trong sẽ mọc ---------- */
  const flag = new THREE.Group();
  flag.add(built(mat, (b) => {
    b.cyl(0, 0.65, 0, 0.03, 0.03, 1.3, "#4a2b16");
    b.box(0.2, 1.17, 0, 0.38, 0.24, 0.05, "#e0245e", { r: 0.02 });
  }));
  flag.visible = false;
  group.add(flag);
  const ghost = new THREE.Group();
  ghost.add(built(mat, (b) => {
    for (let i = 0; i < 5; i++) for (const y of [0.03, 0.82]) b.box(-0.4 + i * 0.2, y, 0, 0.11, 0.04, 0.04, "#4b39b8", { r: 0 });
    for (let j = 0; j < 4; j++) for (const x of [-0.47, 0.47]) b.box(x, 0.12 + j * 0.2, 0, 0.04, 0.11, 0.04, "#4b39b8", { r: 0 });
  }));
  const ghostTag = fnTag(ghost, 0.24, "#2b2470").move(0, 0.43, 0.05);
  ghost.visible = false;
  group.add(ghost);

  const drop = (map, key) => {
    const v = map.get(key);
    if (!v) return;
    group.remove(v.group);
    free(v);
    map.delete(key);
  };
  const api = {
    set instant(v) { instant = v; },
    get open() { return open; },
    box: (where, name) => (where === "out" ? outs : ins).get(name),
    /* thêm hộp mới hoặc đổi giá trị hộp cũ */
    put(where, name, value) {
      const map = where === "out" ? outs : ins, old = map.get(name);
      if (old) {
        old.value = value;
        old.set(value);
        if (!instant) tween(320, (k, raw) => old.group.scale.setScalar(1 + Math.sin(raw * Math.PI) * 0.2), (k) => k);
        return old;
      }
      const v = varBox(mat, where, name, value), at = (where === "out" ? OUT_AT[map.size % 2] : IN_AT[map.size % 3]);
      v.group.position.set(...at);
      /* sổ tay vẽ ở lớp riêng: hộp mọc sau phải theo lớp của cảnh */
      v.group.traverse((o) => (o.layers.mask = group.layers.mask));
      group.add(v.group);
      map.set(name, v);
      if (!instant) {
        v.group.scale.setScalar(0.05);
        tween(420, (k) => v.group.scale.setScalar(Math.max(0.05, k)), ease.back);
      }
      if (where === "in") ghost.visible = false;
      return v;
    },
    openRoom(fn) {
      api.clearRoom();
      open = true;
      empty.set("");
      sign.redraw((c, W, H) => { round(c, 0, 0, W, H, H * 0.45, "#2b2470"); fit(c, `phòng trong của ${fn}()`, W / 2, H / 2 + 2, W * 0.92, H * 0.68, "#fff"); });
      room.visible = true;
      room.scale.set(1, 0.02, 1);
      return tween(ms(520), (k) => room.scale.set(1, Math.max(0.02, k), 1), ease.back);
    },
    async closeRoom() {
      if (!open) return;
      open = false;
      api.armBack();
      beam.visible = false;
      seen.set("");
      const names = [...ins.keys()];
      if (!instant) for (const v of ins.values()) puff(v.group.position.x, v.group.position.y + 0.4, 0.2);
      await tween(ms(420), (k) => {
        for (const v of ins.values()) { v.group.scale.setScalar(Math.max(0.01, 1 - k)); v.group.position.y = IN_AT[0][1] + k * 0.5; }
        room.scale.set(1, Math.max(0.02, 1 - k), 1);
      });
      api.clearRoom();
      empty.set(names.length ? `Đóng phòng: ${names.join(", ")} biến mất` : "Đóng phòng, hết hàm");
    },
    clearRoom() {
      [...ins.keys()].forEach((k) => drop(ins, k));
      room.visible = false;
      open = false;
    },
    print(text) { lines.push(...String(text).split("\n")); paint(); if (!instant) squash(screen, 0.14); },
    error(name) { paint(name); if (!instant) squash(screen, 0.24); },
    /* tay robot luồn từ phòng ra hộp ngoài */
    async reach(name) {
      const v = outs.get(name);
      if (!v) return;
      const to = v.group.position.clone().add(new THREE.Vector3(0.36, 0.95, 0.3));
      arm.visible = true;
      armTag.set("tay với ra sửa").move(-0.12, 1.36, 0.95);
      await tween(ms(600), (k) => stretch(k, to));
    },
    armBack() { arm.visible = false; armTag.set(""); },
    /* đọc qua kính: chấm sáng chạy từ hộp ngoài vào phòng */
    async look(name, text) {
      const v = outs.get(name);
      if (!v) return;
      const a = v.group.position.clone().add(new THREE.Vector3(0, 1.0, 0.1)), b = new THREE.Vector3(0.35, FLOOR + 0.55, 0.2);
      beam.visible = true;
      await tween(ms(700), (k) => beam.children.forEach((d, i) => {
        d.position.lerpVectors(a, b, (i / 8) * k);
        d.position.x -= Math.sin((i / 8) * Math.PI) * 0.25 * k;
      }));
      seen.set(text).move(0.45, FLOOR + 0.62, 0.45);
    },
    /* bàn tay mò vào chỗ phòng cũ */
    async grope(name) {
      const from = new THREE.Vector3(1.75, 0.5, 1.1), to = new THREE.Vector3(0.2, FLOOR + 0.28, 0.25);
      glove.visible = true;
      empty.set("");
      gloveTag.set(`${name} đâu? Trống trơn!`).move(0.1, FLOOR + 1.0, 0.4);
      glove.position.copy(from);
      await tween(ms(600), (k) => { glove.position.lerpVectors(from, to, k); glove.rotation.z = k * 0.7; });
      await tween(ms(520), (k, raw) => { glove.position.x = to.x + Math.sin(raw * 14) * 0.18 * (1 - raw); });
    },
    ghost(text) {
      ghost.visible = !!text;
      ghost.position.set(...IN_AT[0]);
      ghostTag.set(text || "");
      if (!open && text) empty.set("");
    },
    flag(where) {
      flag.visible = !!where;
      if (!where) return;
      const at = where === "out" ? OUT_AT[0] : IN_AT[0];
      flag.position.set(at[0] - 0.62, at[1], at[2] + 0.12);
      if (!instant) squash(flag, 0.2);
    },
    clear() {
      [...outs.keys()].forEach((k) => drop(outs, k));
      api.clearRoom();
      api.armBack();
      api.flag(null);
      api.ghost("");
      beam.visible = false;
      glove.visible = false;
      glove.rotation.z = 0;
      seen.set("");
      gloveTag.set("");
      empty.set(IDLE);
      lines = [];
      paint();
    },
  };
  return api;
}
