/* Cảnh 5: máy xay giây. // lấy phần nguyên bỏ vào hũ, % giữ phần dư lại trên đồng hồ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "../b19/sc-base.js";
import { basic, mesh, tag } from "./world.js";

const UNIT = ["ngày", "giờ", "phút", "giây"], COLOR = ["#8a5cf6", "#ff8a1f", "#19a974", "#1f8fe0"], MAX = [8, 24, 60, 60];
const JX = [-1.35, -0.45, 0.45, 1.35];

export function timeScene(env) {
  const s = base(env, { seed: 59, area: [-3.3, -0.7, 1.9, 0.9], robot: 0.62 }), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => {
    for (const x of JX) {
      b.cyl(x, -0.26, 0.2, 0.38, 0.38, 0.1, "#3c5a63", { seg: 18 });
      b.torus(x, 0.82, 0.2, 0.36, 0.035, "#3c5a63", { rx: Math.PI / 2 });
    }
  }));
  /* đồng hồ là một khối riêng: đứng trên đầu dãy hũ (chỗ cao) hoặc bên trái (chỗ thấp mà rộng) */
  const clock = new THREE.Group();
  clock.add(mesh(mat, (b) => {
    b.cyl(0, 0, -0.1, 0.52, 0.52, 0.16, "#3c5a63", { rx: Math.PI / 2, seg: 28 });
    b.cyl(0, 0, 0, 0.43, 0.43, 0.06, "#ffffff", { rx: Math.PI / 2, seg: 28, glow: 0.5 });
  }));
  const hand = new THREE.Group(), pin = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.02), basic("#e8452c"));
  pin.position.y = 0.15;
  hand.add(pin);
  hand.position.z = 0.05;
  clock.add(hand);
  s.group.add(clock);
  const jars = JX.map((x, i) => {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.02, 20, 1, true), basic("#ffffff", { transparent: true, opacity: 0.35, depthWrite: false }));
    glass.position.set(x, 0.3, 0.2);
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 18), basic(COLOR[i]));
    fill.position.set(x, -0.2, 0.2);
    s.group.add(fill, glass);
    tag(s.group, 0.34).move(x, -0.3, 0.68).set(UNIT[i]);
    return { fill, num: tag(s.group, 0.42).move(x, 1.08, 0.2), want: 0, h: 0 };
  });
  const left = tag(s.group, 0.4, "#7a2f00");
  let spin = 0, speed = 0.3;
  s.add({ tick(dt) {
    speed += (0.3 - speed) * Math.min(1, dt * 2);
    spin -= dt * speed * 3;
    hand.rotation.z = spin;
    for (const j of jars) {
      j.h += (j.want - j.h) * Math.min(1, dt * 6);
      j.fill.scale.y = Math.max(0.001, j.h);
      j.fill.position.y = -0.2 + j.h / 2;
      j.fill.visible = j.h > 0.005;
    }
  } });
  const put = (i, v) => { jars[i].want = Math.min(1, v / MAX[i]) * 0.9; jars[i].num.set(String(v)); speed = 4; };
  const at = [0, 1.8, -0.25];
  const arrange = (wide) => {
    at.splice(0, 3, ...(wide ? [-2.75, 0.55, 0.2] : [0, 1.8, -0.25]));
    clock.position.set(...at);
    left.move(at[0], at[1] + 0.8, at[2]);
    if (wide) s.robot.group.position.set(-2.0, 0.06, 0.95);
    else s.robot.group.position.set(-1.3, 1.4, -0.3);
    shelf.visible = !wide;
    s.box = wide ? [-3.7, -0.6, -0.1, 1.75, 1.55, 0.9] : [-1.75, -0.6, -0.4, 1.75, 2.75, 0.7];
  };
  const shelf = mesh(mat, (b) => b.box(-1.3, 1.34, -0.35, 0.72, 0.08, 0.4, "#8a5a3c", { r: 0.02 }));
  s.group.add(shelf);
  arrange(false);
  s.layout = (r) => arrange(r.w / r.h > 1.35);
  s.view = { yaw: 0.02, pitch: 0.2 };
  const paint = (p) => {
    jars.forEach((j) => { j.want = 0; j.num.set("?"); });
    left.set(`s = ${p.s} giây`);
  };
  const next = () => { const o = env.lv().ctl.s.options; env.change("s", o[(o.indexOf(env.p().s) + 1) % o.length]); };
  s.hots.push({ key: "clock", label: "Đồng hồ giây, chạm để đổi số giây", at: () => at, size: 1.15, tap: next });
  s.set = paint;
  s.run = async (p, res, me) => {
    paint(p);
    const ok = await walk(env, me, res.trace, (st) => {
      const v = st.vars;
      if (st.line === 0) { sfx.meter(2); return 300; }
      if (st.act?.name === "print") { sfx.coin(); s.robot.cheer(); return 300; }
      if (st.line === 2 || st.line === 4) { left.set(`còn ${v.s} giây`); sfx.roll(st.line); speed = 4; return 520; }
      const i = st.line === 1 ? 0 : st.line === 3 ? 1 : st.line === 5 ? 2 : 3;
      put(i, v[["ngay", "gio", "phut", "giay"][i]]);
      sfx.water(i);
      return 560;
    });
    if (!ok) return null;
    const [d, h, m, sec] = res.output.trim().split(" ");
    return { ok: true, cap: `${p.s} giây = ${d} ngày ${h} giờ ${m} phút ${sec} giây.` };
  };
  return s;
}
