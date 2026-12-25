/* Cảnh 8: ghép ba khối tuần tự, rẽ nhánh, lặp thành đường đua; robot chạy đúng theo mã, mỗi ô nhuộm màu khối đưa nó tới. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "../b19/sc-base.js";
import { el } from "../core/ui.js";
import { basic, mesh, tag } from "./world.js";
import { BLOCKS } from "./levels.js";

/* đường chữ S: ô 0..9, hàng trên trái sang phải, hàng dưới phải sang trái */
const AT = Array.from({ length: 10 }, (_, i) => [((i < 5 ? i : 9 - i) - 2) * 0.72, i < 5 ? -0.5 : 0.55]);
/* dòng mã (kể từ 0) thuộc khối nào */
const owner = (ord) => [null, ...[...ord].flatMap((k) => BLOCKS[k].lines.map(() => k)), null];

export function raceScene(env) {
  const s = base(env, { seed: 101, area: [-2.0, -1.05, 2.0, 1.15], robot: 0.6 }), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => b.box(1.44, -0.27, 0.02, 0.5, 0.06, 0.55, "#d9b074", { r: 0.02 })));
  const geo = new THREE.BoxGeometry(0.62, 0.1, 0.62);
  const tiles = AT.map(([x, z], i) => {
    const m = new THREE.Mesh(geo, basic("#fff0d0"));
    m.position.set(x, -0.26, z);
    s.group.add(m);
    tag(s.group, 0.3, "#3a1800").move(x, -0.14, z + 0.22).set(String(i));
    return m;
  });
  s.home(AT[0][0] + 0.34, AT[0][1] - 0.1);
  s.box = [-1.85, -0.55, -0.9, 1.85, 0.95, 1.0];
  s.view = { yaw: 0.02, pitch: 0.78 };
  const add = el("div", { class: "picks", role: "group", "aria-label": "Chạm khối để xếp đường đua" });
  const picks = Object.entries(BLOCKS).map(([k, d]) => {
    const b = el("button", { type: "button", class: "pick p-" + k, "data-k": "pick-" + k, text: d.name });
    b.onclick = () => { const o = env.p().ord; env.change("ord", o.includes(k) ? o.replace(k, "") : o + k); sfx.roll(o.length); };
    add.append(b);
    return [k, b];
  });
  s.tools = add;
  const reset = (p) => {
    tiles.forEach((t) => t.material.color.set("#fff0d0"));
    s.robot.home();
    picks.forEach(([k, b]) => {
      const n = p.ord.indexOf(k);
      b.setAttribute("aria-pressed", String(n >= 0));
      b.textContent = (n >= 0 ? `${n + 1}. ` : "+ ") + BLOCKS[k].name;
    });
  };
  s.set = reset;
  s.run = async (p, res, me) => {
    reset(p);
    const who = owner(p.ord);
    let at = 0;
    const ok = await walk(env, me, res.trace, async (st) => {
      const o = st.vars.o;
      if (o === at || o === undefined) { if (st.act?.name === "test") sfx[st.act.args[0] ? "yes" : "no"](); return 280; }
      for (let i = at + 1; i <= o && env.live(me); i++) {
        s.robot.go(AT[i][0] + 0.34, AT[i][1] - 0.1, { arc: 0.35, dur: 0.22 });
        tiles[i].material.color.set(BLOCKS[who[st.line]].color);
        sfx.coin();
        await env.wait(260);
      }
      at = o;
      return 200;
    });
    if (!ok) return null;
    sfx.done();
    return { ok: true, cap: `Robot dừng ở ô ${at}. Đảo thứ tự thử xem!` };
  };
  return s;
}
