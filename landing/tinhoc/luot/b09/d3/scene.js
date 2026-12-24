/* Sân khấu b09: phòng ngủ + em học sinh + mèo Mận; mỗi tai hoạ là một bộ đồ vật dựng khi cần. */
import { createStage } from "../../core/stage.js";
import { nightMaterial, Lamps } from "../../core/mat.js";
import { neighborhood } from "../../b05/house.js";
import { makeCat } from "../../b05/actors.js";
import { buildRoom, lightRoom } from "./room.js";
import { makeStudent } from "./student.js";
import { node, mix } from "./kit.js";
import { SETS } from "./sets.js";

export function createScene(canvas) {
  const stage = createStage(canvas), still = stage.reduce;
  const city = neighborhood(1);
  city.power(0.8);
  stage.scene.add(city.root);
  const mat = nightMaterial(), lamps = new Lamps(mat);
  const room = buildRoom(stage.scene, mat);
  const tint = lightRoom(lamps);
  for (let i = 0; i < 40; i++) lamps.tick(0.1);
  const student = makeStudent(stage.scene, mat);
  const ticks = [], actors = [];
  const cat = makeCat({ group: stage.scene, mat, reduce: still, actors, tick: (f) => ticks.push(f) }, -2.3, 0.66, 1.35, 0.8);
  cat.group.rotation.y = 0.9;

  const made = {};
  let cur = null, state = "idle", art = "", t0 = 0, now = 0, n = 0;
  function get(kind) {
    if (made[kind]) return made[kind];
    const group = node(stage.scene);
    const set = SETS[kind]({ group, mat, student, camera: stage.camera });
    set.group = group;
    group.visible = false;
    return (made[kind] = set);
  }

  /* ô trên màn dành cho cảnh: bám theo một phần tử DOM, trượt mềm */
  let slot = null;
  const rect = { x: 0, y: 0, w: 0, h: 0 };
  let have = false, lastKey = "", lastBox = null;
  function box() {
    if (!cur) return [-2.4, 0, -2.3, 2.7, 3, 1.3];
    const upright = slot && slot.offsetHeight > slot.offsetWidth * 0.8;
    /* ô quá thấp thì đóng khung sát vật luôn, khỏi bé xíu */
    if (state === "idle" && !(slot && slot.offsetHeight < 190)) return (upright ? cur.idleTall : cur.idle) || cur.idle || cur.box;
    return (upright ? cur.tall : null) || cur.box;
  }
  function refit(dt, snap) {
    if (!slot) return;
    /* đang mở sổ tay: máy quay thuộc về sổ; đóng sổ thì đóng khung lại từ đầu */
    if (document.body.classList.contains("so-on")) { lastKey = ""; return; }
    const r = slot.getBoundingClientRect();
    const ok = r.width > 40 && r.height > 90;
    const goal = ok ? [r.x, r.y, r.width, r.height - 34] : [0, 56, innerWidth, innerHeight - 130];
    const k = !have || snap || still ? 1 : 1 - Math.exp(-dt * 8);
    ["x", "y", "w", "h"].forEach((p, i) => (rect[p] = mix(rect[p], goal[i], k)));
    have = true;
    const b = box(), key = [rect.x, rect.y, rect.w, rect.h].map(Math.round).join() + innerWidth + "x" + innerHeight;
    if (key === lastKey && b === lastBox && !snap) return;
    lastKey = key; lastBox = b;
    stage.focus({ ...rect });
    stage.frame(b, !!snap);
  }
  function pose(dt) {
    if (!cur) return;
    const t = still ? 60 : now - t0;
    student.set(cur.pose(t, state, art, still ? 0 : now, still, n) || {});
    student.tick(dt, now, still);
  }
  stage.onTick((dt, t) => {
    now = t;
    refit(dt);
    pose(dt);
    ticks.forEach((f) => f(dt, t));
    lamps.tick(dt);
    if (!still) { room.tick(t); city.tick(dt); }
    else city.tick(1);
  });
  stage.run(!document.hidden);

  return {
    stats: stage.stats, stage,
    mount(el) { slot = el; refit(0.016, true); },
    /* kind: bộ đồ vật; next: idle | bad | good | more; variant: nhánh cụ thể */
    show(kind, next, variant = "", count = 0) {
      if (["quick", "custom", "full"].includes(next)) { variant = next; next = next === "quick" ? "more" : "good"; }
      const set = get(kind), same = set === cur && state === next && art === variant && next === "idle";
      if (cur && cur !== set) cur.group.visible = false;
      cur = set;
      cur.group.visible = true;
      state = next; art = variant; n = count;
      tint(next);
      if (!same) t0 = performance.now() / 1000;
      now = performance.now() / 1000;
      lastBox = null;
      pose(still ? 1 : 0.016);
      refit(0.016);
    },
    snap() { refit(0.016, true); },
    /* dựng tư thế cuối của cảnh, dùng cho ảnh 9:16 */
    freeze(boxNew, area, z = 1) {
      pose(1);
      stage.focus(area);
      stage.frame(boxNew, true, 0, z);
      lamps.tick(0.2);
      stage.render();
    },
    thaw() { lastKey = ""; refit(0.016, true); },
  };
}
