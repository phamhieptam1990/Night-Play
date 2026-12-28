/* Khung bài lớp 1: cú chạm đầu -> 5 cảnh -> màn "Nghỉ mắt nhé". Mỗi cảnh là hàm (ctx) dựng đồ chơi, gọi ctx.done() khi bé đã chơi đủ.
   Cách dùng: docs/TINHOC-BE-KIT.md. */
import { $, el } from "../../luot/core/ui.js";
import { sfx } from "../../luot/core/sound.js";
import { tween, wait, ease, fly, squash, busy } from "../../luot/core/kit-nha-may.js";
import { THREE, createWorld, disposeTree, at, shape } from "./world.js";
import { createBit } from "./bit.js";
import { createTouch } from "./touch.js";
import { initVoice, say, unlock, hush, speaking, voiceDone, said } from "./voice.js";
import { frame, dots, button, parentSheet, svg } from "./chrome.js";
import { markDone } from "./progress.js";
import { confetti } from "./fx.js";
import { makeBackdrop, arrange, FLOOR } from "./phong.js";
import { table } from "./models-things.js";

export function createLesson({ n, title, topic, loi, bome, scenes, start = "play", prize }) {
  initVoice(loi);
  const { canvas } = frame(title);
  const house = "/tinhoc/lop-1/#p" + topic;
  document.body.append(button("back", "Về nhà của Bit", "back", null, house));
  const openSheet = () => parentSheet("Góc bố mẹ", [["Bé vừa học", bome.hoc], ["Hỏi bé", bome.hoi], ["Cùng làm", bome.lam]]);
  document.body.append(button("parent", "Góc bố mẹ", "parent", openSheet));
  const world = createWorld(canvas), bit = createBit(world), touch = createTouch(world);
  bit.talks(speaking);
  const paintDots = dots(scenes.length);
  const next = button("next", "Tiếp theo", "next", () => go(cur + 1));
  next.hidden = true;
  document.body.append(next);
  const burst = confetti(world);

  const dim = el("div", { id: "dim", "aria-hidden": "true" });
  document.body.append(dim);
  const offs = [];
  let cur = -1, token = 0, root = null, ticks = [], praise = 0, pending = 0, quiet = false, back = null, backArgs = null;
  const api = { ready: false, done: false, get scene() { return cur; }, said, stats: world.stage.stats, touch, world, keep: {},
    busy: () => pending + busy(), bitSpot: () => (bit.shown ? world.layout().bit : null) };
  window.__be = api;
  world.stage.onTick((dt, t) => ticks.forEach((f) => f(dt, t)));

  /* dựng lại phòng theo khung cảnh hiện tại */
  function room() {
    if (back) disposeTree(back);
    back = null;
    if (!backArgs) return;
    back = makeBackdrop(world, backArgs[0], topic, backArgs[1]);
    root.add(back);
    settling = 0;
  }
  /* trang trí tường: xếp chỗ khi cảnh đã dựng xong, rồi thỉnh thoảng soát lại (đồ mới bày ra thì ẩn món bị che) */
  let settling = 0, checkAt = 0;
  world.stage.onTick((dt) => {
    if (!back) return;
    if (settling < 2) { if (++settling === 2) arrange(world, back, root, true); checkAt = 0; return; }
    checkAt += dt;
    if (checkAt > 1.2) { checkAt = 0; arrange(world, back, root, false); }
  });
  function setRoom(box, opts) { backArgs = opts?.khong ? null : [box, opts]; room(); }
  /* đợi một lời hứa, đếm là "đang bận" */
  function track(p, my) {
    if (my === token) pending++;
    return p.then((v) => { if (my === token) pending--; return v; });
  }
  function clear() {
    token++;
    ticks = [];
    offs.splice(0).forEach((f) => f());
    touch.clear();
    if (root) disposeTree(root);
    root = new THREE.Group();
    world.scene.add(root);
    next.hidden = true;
    api.done = false;
    pending = 0;
    back = null;
    backArgs = null;
    dim.style.opacity = 0;
    dim.style.background = "";
    document.body.classList.remove("dem");
    api.probe = null;
    bit.moveTo(null);
    bit.mood("");
    bit.visible = true;
  }
  function ctxFor(my) {
    const alive = () => my === token;
    const ctx = {
      world, bit, touch, root, alive, sfx, ease, burst, topic,
      say: (k) => { if (!quiet) say(k); },
      tween: (...a) => tween(...a), wait, fly: (...a) => fly(...a), squash,
      voiceDone: (ms) => track(voiceDone(ms), my),
      /* máy dựng dọc (cả iPad dọc): bài xếp vật thành nhiều hàng */
      get portrait() { return world.layout().port; },
      get short() { return world.layout().short; },
      /* nhớ việc bé đã làm: còn nguyên khi xoay máy dựng lại cảnh, mất khi sang cảnh khác */
      keep: api.keep,
      mem(name, make) { return name in api.keep ? api.keep[name] : (api.keep[name] = make()); },
      add(o, x = 0, y = 0, z = 0) { root.add(at(o, x, y, z)); return o; },
      /* opts: { san, trong, khong } — xem core/phong.js */
      frame(box, view, snap, opts) { world.frame(box, view, snap); setRoom(box, opts); },
      /* hole = [x, y, bán kính] trên màn: chừa một quầng sáng (đèn đang bật) */
      dim(a, hole) {
        dim.style.background = hole ? `radial-gradient(circle at ${hole[0]}px ${hole[1]}px, transparent ${hole[2] * 0.45}px, #0b1038 ${hole[2]}px)` : "";
        /* có quầng đèn thì ngoài quầng vẫn phải nhìn rõ đồ */
        dim.style.opacity = hole ? Math.min(a, 0.46) : a;
        /* đêm: chữ dẫn đổi sang trắng để đọc được trên nền tối (cả giao diện sáng) */
        document.body.classList.toggle("dem", a >= 0.3);
      },
      /* đường đi trên màn cho robot kiểm thử (cảnh kéo theo đường cong) */
      probe: (f) => (api.probe = f),
      tick: (f) => ticks.push(f),
      /* nghe phím, chuột ở cửa sổ: tự gỡ khi sang cảnh */
      listen(type, fn, o) {
        addEventListener(type, fn, o);
        offs.push(() => removeEventListener(type, fn, o));
      },
      /* đợi ms (thật) rồi chạy nếu vẫn ở cảnh này */
      later(ms, f) { track(new Promise((r) => setTimeout(r, ms)), my).then(() => alive() && f()); },
      sleep: (ms) => new Promise((r) => track(new Promise((ok) => setTimeout(ok, ms)), my).then(() => alive() && r())),
      async done(praiseKey) {
        if (api.done || !alive()) return;
        api.done = api.keep.done = true;
        await ctx.sleep(700);
        sfx.win();
        bit.cheer();
        burst();
        say(praiseKey || ["khen1", "khen2", "khen3"][praise++ % 3]);
        next.hidden = false;
      },
    };
    return ctx;
  }
  /* again: dựng lại cùng cảnh (xoay máy), giữ việc đã làm và không đọc lại lời dẫn */
  function go(i, again) {
    if (!again) hush();
    if (i >= scenes.length) return finish();
    cur = i;
    if (!again) api.keep = {};
    clear();
    paintDots(i);
    touch.rest();
    quiet = !!again;
    scenes[i](ctxFor(token));
    quiet = false;
    if (api.keep.done) { api.done = true; next.hidden = false; }
    document.documentElement.dataset.scene = i + 1;
  }
  function finish() {
    cur = scenes.length;
    clear();
    paintDots(-1);
    world.setMode("finish");
    markDone(n);
    bit.wave(60000);
    const stand = new THREE.Group();
    stand.add(shape((b) => { b.cyl(0, -0.2, 0, 1.15, 1.3, 0.4, "#ffc94d", { seg: 28 }); b.cyl(0, 0.03, 0, 0.95, 0.95, 0.08, "#fff3c4", { seg: 28 }); }));
    const item = prize();
    stand.add(item);
    root.add(stand);
    world.frame([-1.4, -0.4, -1, 1.4, 2.2, 1], { yaw: 0.1, pitch: 0.35 }, true);
    stand.add(at(table(1.9, 1.9, 0.18), 0, -0.4, 0));
    setRoom([-1.4, -0.4, -1, 1.4, 2.2, 1]);
    ticks.push((dt, t) => (item.rotation.y = Math.sin(t * 0.8) * 0.5));
    burst();
    sfx.win();
    say("nghi");
    const my = token;
    voiceDone(5000).then(() => { if (my === token && !$(".scrim")) { say("lam"); } });
    document.body.append(button("home", "Về nhà của Bit", "home", null, house));
    api.done = true;
    document.documentElement.dataset.scene = "end";
  }

  /* màn mở: một nút to, chạm là có tiếng */
  function intro() {
    clear();
    paintDots(-1);
    world.setMode("intro");
    const item = prize();
    root.add(item);
    world.frame([-1.1, -0.1, -0.5, 1.1, 1.6, 0.5], { yaw: 0.1, pitch: 0.35 }, true);
    root.add(at(table(1.7, 1.2, 0.57), 0, -0.02, 0));
    setRoom([-1.1, -0.1, -0.7, 1.1, 1.6, 0.6]);
    ticks.push((dt, t) => {
      item.rotation.z = start === "call" && t % 1.6 < 0.7 ? Math.sin(t * 42) * 0.09 : 0;
      item.position.y = Math.abs(Math.sin(t * 2.4)) * 0.12;
    });
    const go0 = el("button", { type: "button", class: "start", "aria-label": start === "call" ? "Trả lời Bit gọi" : "Bắt đầu chơi", "data-k": "start" });
    go0.innerHTML = start === "call"
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-2.500 1.500a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
    const place = () => {
      const L = world.layout();
      if (!L.start) return;
      go0.style.setProperty("--start-x", L.start.x + "px");
      go0.style.setProperty("--start-y", L.start.y + "px");
    };
    place();
    addEventListener("resize", place);
    go0.addEventListener("click", () => {
      unlock();
      removeEventListener("resize", place);
      go0.remove();
      world.setMode("lesson");
      go(0);
    });
    document.body.append(go0);
    bit.wave(3000);
    say(start === "call" ? "goi" : "mo");
  }
  /* xoay máy (dọc <-> ngang): dựng lại cảnh cho đúng bố cục */
  let was = null;
  world.onLayout(() => {
    const port = world.layout().port;
    if (was !== null && port !== was && cur >= 0 && cur < scenes.length) go(cur, true);
    else { world.frame(null, null, true); room(); }
    was = port;
  });
  was = world.layout().port;
  const q = new URLSearchParams(location.search).get("canh");
  intro();
  if (q) { unlock(); $(".start")?.remove(); world.setMode("lesson"); go(Math.min(scenes.length - 1, +q - 1)); }
  world.stage.run(!document.hidden);
  api.ready = true;
  return api;
}
export { svg };
