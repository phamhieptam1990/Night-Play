/* Khung chung của một cảnh bài 19: nhóm vật, bãi cỏ, robot, giọt nước, đồ đạc tự tick, và cách đi theo vết chạy mã. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { makeRobot } from "../core/garden-robot.js";
import { ground, makeSpray } from "./world.js";

export function base(env, o) {
  const group = new THREE.Group();
  group.visible = false;
  env.scene.add(group);
  if (o.area) ground(group, env.mat, o.area, o.seed);
  const robot = makeRobot(group, env.mat, env.reduce);
  robot.group.scale.setScalar(o.robot || 0.86);
  const spray = makeSpray(group);
  const items = [];
  const api = {
    group, robot, spray, hots: [],
    add(x) { items.push(x); return x; },
    home(x, z) { robot.setHome(x, z); robot.home(); },
    tick(dt, t) { items.forEach((i) => i.tick(dt, t)); robot.tick(dt); spray.tick(dt); },
  };
  return api;
}
/* đi từng bước của vết chạy: tô dòng, gọi fn(bước) rồi chờ; trả false nếu bị ngắt (đổi mã, đổi cảnh) */
export async function walk(env, me, trace, fn, offset = 0) {
  for (const s of trace) {
    if (!env.live(me)) return false;
    env.line(s.line - offset);
    const ms = (await fn(s)) ?? 240;
    await env.wait(ms);
  }
  if (!env.live(me)) return false;
  env.line(-1);
  return true;
}
