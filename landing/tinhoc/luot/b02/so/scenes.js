/* Cảnh nhỏ trong sổ bài 2: dùng lại chính căn phòng, phố, máy, cân của bài. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { tickTweens } from "../../core/kit-nha-may.js";
import { makeRoom, ROOM_BOX } from "../../core/home-room.js";
import { makeTown, TOWN_BOX } from "../../core/home-town.js";
import { makeEra, ERA_BOX, makeStairs, STAIR_BOX } from "../../core/home-era.js";

const scene = (make, box, view, set) => (ctx) => {
  const group = new THREE.Group();
  ctx.group.add(group);
  const thing = make(group, (f) => ctx.tick(f));
  ctx.tick((dt) => tickTweens(dt));
  return { box, view, set(state) { set(thing, state, ctx); } };
};

export const roomScene = (apply) => scene(makeRoom, ROOM_BOX, { yaw: 0.14, pitch: 0.34 }, (room, s) => apply(room, s));
export const townScene = (apply) => scene(makeTown, TOWN_BOX, { yaw: 0.06, pitch: 0.55 }, (town, s) => apply(town, s));
export const eraScene = () => scene(makeEra, ERA_BOX, { yaw: 0.1, pitch: 0.14 }, (era, s) => era.set(s ?? 0));
export const stairScene = () => scene(makeStairs, STAIR_BOX, { yaw: 0.1, pitch: 0.16 }, (st) => st.rise());
