/* Cảnh 7: đặt luật rồi thả một tuần trời. Bảy chậu là bảy ngày: chậu nào cũng giữ lại dáng cây cuối ngày đó. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "./sc-base.js";
import { makeBed, makeSky, tag } from "./world.js";
import { WEEKS, playWeek } from "./levels.js";
import { run } from "../core/py.js";

export const AT = [[-0.92, -0.72], [0, -0.72], [0.92, -0.72], [-1.38, 0.62], [-0.46, 0.62], [0.46, 0.62], [1.38, 0.62]];

export function weekScene(env) {
  const s = base(env, { seed: 37, area: [-2.05, -1.35, 2.05, 1.85], robot: 0.7 }), { mat, sfx } = env;
  const pots = AT.map(([x, z], i) => {
    const bed = s.add(makeBed(s.group, mat, x, z, { dat: 40, k: i, w: 0.92, scale: 1.1, num: 0.42 }));
    bed.group.scale.setScalar(0.86);
    return bed;
  });
  /* tên ngày: hàng sau nằm trên cây, hàng trước nằm dưới chân chậu để không đè số độ ẩm của hàng sau */
  const names = AT.map(([x, z], i) => tag(s.group, 0.27).move(x, i < 3 ? 0.82 : -0.22, i < 3 ? z - 0.05 : z + 0.72));
  const sky = s.add(makeSky(s.group, mat, { y: 1.95, z: -1.5, s: 0.85, fall: 0.8 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.045, 8, 32), new THREE.MeshBasicMaterial({ color: "#ff8a1f" }));
  ring.rotation.x = -Math.PI / 2;
  s.group.add(ring);
  s.home(-1.75, 1.35);
  /* chỗ thấp mà rộng: trời dời sang bên phải, khỏi chiếm chiều cao */
  s.layout = (r) => {
    const wide = r.w / r.h > 1.35;
    sky.group.position.set(wide ? 2.5 : 0, wide ? 0.85 : 1.95, wide ? -0.7 : -1.5);
    sky.group.scale.setScalar(wide ? 0.65 : 0.85);
    s.box = wide ? [-1.82, -0.6, -1.15, 2.95, 1.1, 1.45] : [-1.82, -0.75, -1.15, 1.82, 1.9, 1.45];
  };
  s.box = [-1.82, -0.75, -1.15, 1.82, 1.9, 1.45];
  s.view = { yaw: 0.03, pitch: 0.72 };
  s.days = [];
  const paint = (p) => {
    s.days = [];
    ring.visible = false;
    s.robot.home();
    const week = WEEKS[p.w % WEEKS.length];
    pots.forEach((bed, i) => { bed.set(40); bed.hideNum(); names[i].set(`${i + 1}. ${week[i]}`); });
    sky.set(week[0]);
  };
  s.set = paint;
  s.run = async (p, res, me) => {
    paint(p);
    const days = playWeek(run, env.lv(), p);
    for (let i = 0; i < days.length; i++) {
      const d = days[i], [x, z] = AT[i];
      sky.set(d.troi);
      if (d.troi !== "nắng") sfx[d.troi === "mưa" ? "rain" : "cloud"]();
      ring.visible = true;
      ring.position.set(x, 0.14, z);
      s.robot.go(x + 0.22, z, { arc: 0.6 });
      pots[i].set(d.before);
      await env.wait(330);
      if (!env.live(me)) return null;
      const ok = await walk(env, me, d.res.trace, (st) => {
        if (st.act?.name !== "tuoi") return 90;
        sfx.water(i % 4);
        s.spray.at(x, 0.85, z, 7 * d.liters);
        pots[i].set(Math.min(100, d.before + d.liters * 20));
        return 300;
      }, 2);
      if (!ok) return null;
      pots[i].set(d.after);
      s.days.push(d);
      sfx.day(i, d.mood);
      await env.wait(330);
      if (!env.live(me)) return null;
    }
    ring.visible = false;
    const happy = days.filter((d) => d.mood === "vui").length, liters = days.reduce((n, d) => n + d.liters, 0);
    const ung = days.some((d) => d.mood === "ung"), kho = days.some((d) => d.mood === "kho");
    const cap = happy === 7 ? `Cả tuần cây vui, tốn ${liters} lít!` : `Cây vui ${happy}/7 ngày. ${ung ? (p.rain ? "Còn úng." : "Mưa mà tưới là úng.") : kho ? "Còn khát." : ""}`;
    return { ok: happy >= 6, cap, happy, liters };
  };
  return s;
}
