/* Khung một cảnh của bài 28: sân + phòng kính, hàng chip đáy, nút "return: đóng phòng" để dừng lại ngắm trong phòng. */
import { base, chips } from "../core/fn-room.js";
import { scopeWorld, SCOPE_BOX, SCOPE_VIEW } from "../core/scope-world.js";
import { replay } from "../core/scope-play.js";

export function scopeScene(env, list = [], label = "Chọn") {
  const s = base(env), world = scopeWorld(s.group, env.mat);
  s.world = world;
  s.box = SCOPE_BOX;
  s.view = SCOPE_VIEW;
  let resume = null;
  const c = list.length ? chips(list, label) : null;
  if (c) s.tools = c.el;
  s.chips = c;
  /* dừng trong phòng: chờ em chạm nút đã chỉ định */
  s.pause = (i) => {
    const b = c.btns[i];
    b.disabled = false;
    b.classList.add("go");
    return new Promise((ok) => (resume = () => { resume = null; b.classList.remove("go"); b.disabled = true; ok(); }));
  };
  s.go = () => resume?.();
  s.reset = (i) => {
    resume = null;
    world.clear();
    if (i !== undefined) { c.btns[i].classList.remove("go"); c.btns[i].disabled = true; }
  };
  s.play = (src, me, hook) => replay(world, src, { mark: env.line, live: () => env.live(me), wait: env.wait, sfx: env.sfx, hook });
  return s;
}
