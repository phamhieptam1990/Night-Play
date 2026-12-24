/* Khởi động bài: dựng nhà, nối khung lướt, đặt nút chạm theo vật, lưu chỗ đang xem. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { createStage } from "../core/stage.js";
import { createPager } from "../core/pager.js";
import { nightMaterial, Lamps } from "../core/mat.js";
import { Builder } from "../core/geo.js";
import { label, popIn } from "../core/fx.js";
import { Wire } from "../core/wire.js";
import { $, el, say, hot } from "../core/ui.js";
import { sfx } from "../core/sound.js";
import { FH, ROOM, neighborhood } from "./house.js";
import { TITLES, save, persist } from "./logic.js";
import { decode } from "./net.js";
import { FLOORS } from "./floors.js";
import { lessonBook } from "./sotay.js";

const canvas = $("#gl");
let stage;
try {
  if (/[?&]flat=1/.test(location.search)) throw new Error("flat");
  stage = createStage(canvas);
} catch (e) {
  canvas.remove();
  import("./flat.js").then((m) => m.start());
}
if (stage) start();

function start() {
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const N = FLOORS.length;
  const challenge = decode(new URLSearchParams(location.hash.slice(1)).get("t"));
  const city = neighborhood(N);
  stage.scene.add(city.root);
  const floors = [], powered = new Array(N).fill(0), hotLayer = $("#hots");
  let cur = challenge ? N - 1 : save.i | 0, pager, replayJob = 0;
  let sy = 1;
  const power = () => city.power((powered.reduce((a, v) => a + v, 0) + Object.keys(save.done).length) / (N * 2));

  FLOORS.forEach((build, i) => {
    const group = new THREE.Group(), mat = nightMaterial(), ticks = [], hots = [], labels = [], actors = [];
    stage.scene.add(group);
    const ctx = {
      i, group, mat, b: new Builder(), lamps: new Lamps(mat), reduce: stage.reduce, stage, challenge,
      actors, tick: (f) => ticks.push(f),
      say: (t) => { if (i === cur) say(t); },
      wire(segs, o) { const w = new Wire(group, segs, o); ticks.push((dt) => w.tick(stage.reduce ? dt * 0.35 : dt)); return w; },
      /* điểm trên màn hình (px) -> toạ độ trong phòng, trên mặt phẳng z cho trước; và ngược lại */
      pick(px, py, z) {
        ray.setFromCamera(ndc.set((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), stage.camera);
        plane.constant = -z * sy;
        const q = ray.ray.intersectPlane(plane, new THREE.Vector3());
        return q && [q.x, (q.y - group.position.y) / sy, z];
      },
      screen: (x, y, z) => stage.project(x, y * sy + group.position.y, z * sy),
      shot: () => ({ box: box(i), view: floors[i].api.view, zoom: floors[i].api.shotZoom || 0.93 }),
      hot(o) {
        const h = hot(o);
        hots.push(h);
        hotLayer.append(h.el);
        return h;
      },
      label(text, x, y, z, o) {
        const s = label(text, o);
        s.position.set(x, y, z);
        s.visible = false;
        group.add(s);
        const l = { sprite: s, base: s.userData.base, k: 0, want: 0, show(v) { this.want = v ? 1 : 0; } };
        labels.push(l);
        return l;
      },
      city(k, on) { powered[k] = on ? 1 : 0; power(); },
      solved() { power(); sfx.tick(); pager?.call(true); },
      nudge() { pager?.call(true); },
      goFloor: (k) => pager.go(k),
      replay,
      notes: () => book.open(0),
      reframe: () => frameNow(true),
    };
    const api = build(ctx);
    group.add(ctx.b.mesh(mat));
    floors.push({ group, mat, ctx, ticks, hots, labels, actors, api, y: -i * FH, off: 0, lift: 0 });
  });

  const LIFT = 6.2, SINK = 1.7;
  function box(i) {
    const f = floors[i], base = f.api.box || ROOM;
    /* màn ngang lớn (iPad, máy tính): chừa thêm phía dưới cho hai bạn ở hai cảnh bảng khỏi bị cắt chân */
    const low = i >= 5 && innerHeight >= 600 && innerWidth > innerHeight * 1.15 ? 1 : 0;
    return [base[0], (base[1] - low) * sy + f.y, base[2] * sy, base[3], base[4] * sy + f.y, base[5] * sy];
  }
  function frameNow(snap) {
    if (peeking) return stage.frame(peekBox(), snap, 0, 1, peeking.view || (peeking.box ? null : floors[peeking.floor].api.view));
    const a = floors[cur].api;
    stage.frame(box(cur), snap, a.extraBottom?.() || 0, a.zoom, a.view);
  }
  function show(i, quiet) {
    cur = i;
    if (!peeking) { save.i = i; persist(); }
    pager?.call(false);
    floors.forEach((f, k) => {
      f.lift = k < i ? LIFT : k > i ? -SINK : 0;
      f.actors.forEach((a) => (a.visible = k === i));
      f.hots.forEach((h) => (h.el.hidden = k !== i));
      if (quiet) f.off = f.lift;
    });
    frameNow(quiet);
    floors[i].api.enter?.();
    say(peeking ? "" : floors[i].api.cap());
    document.documentElement.dataset.floor = i + 1;
    floors[i].api.ui?.(!peeking);
    floors.forEach((f, k) => k !== i && f.api.ui?.(false));
  }

  /* sổ tay mượn chính cảnh thật làm hình minh hoạ, đóng sổ thì trả lại chỗ đang chơi */
  let peeking = null, backTo = 0;
  function peekBox() {
    const f = floors[peeking.floor], a = peeking.box || f.api.box || ROOM;
    return [a[0], a[1] * sy + f.y, a[2] * sy, a[3], a[4] * sy + f.y, a[5] * sy];
  }
  function peek(page, pane) {
    if (!peeking) backTo = cur;
    const was = peeking?.floor;
    peeking = page.floor === undefined ? { floor: was ?? backTo, box: null, view: null } : page;
    floors[7].api.restore?.();
    if (page.setup) page.setup(floors);
    stage.focus(pane);
    show(peeking.floor, true);
    /* khung sổ thấp: ẩn hai bạn nhỏ để không bị trang giấy cắt ngang người */
    floors.forEach((f) => f.actors.forEach((a) => a.userData.pet && (a.visible = false)));
    say("");
  }
  function unpeek() {
    floors[7].api.restore?.();
    peeking = null;
    stage.focus(null);
    show(backTo, true);
  }

  function replay(k, a, b) {
    const job = ++replayJob;
    pager.go(k);
    setTimeout(() => { if (job === replayJob && cur === k) floors[k].hots.forEach((h) => h.el.classList.remove("hint")); floors[k].api.set(a, b); }, stage.reduce ? 200 : 900);
    setTimeout(() => { if (job === replayJob && cur === k) { replayJob = 0; pager.go(5); } }, stage.reduce ? 1800 : 3100);
  }

  /* máy cao: phòng cao và sâu thêm chút, chữ nổi giữ nguyên dáng */
  stage.onResize(() => {
    sy = stage.stretch;
    /* phố kéo cao theo, nếu không nền phố nằm đè lên tầng dưới cùng */
    city.root.scale.y = sy;
    city.sky.scale.y = 1 / sy;
    floors.forEach((f, i) => {
      f.y = -i * FH * sy;
      f.group.scale.set(1, sy, sy);
      f.group.position.y = f.y + f.off;
      f.labels.forEach((l) => { l.sprite.userData.base = [l.base[0], l.base[1] / sy]; popIn(l.sprite, l.k); });
    });
  });
  stage.onTick((dt, t) => {
    floors.forEach((f, k) => {
      f.off += (f.lift - f.off) * (stage.reduce ? 1 : Math.min(1, dt * 5.5));
      f.group.position.y = f.y + f.off;
      f.mat.uniforms.uDim.value += ((k === cur ? 1 : 0.5) - f.mat.uniforms.uDim.value) * Math.min(1, dt * 6);
      f.group.visible = k >= cur - 1 && k <= cur + 1 && !(k < cur && f.off > LIFT - 0.05);
      if (!f.group.visible) return;
      f.mat.uniforms.uOrigin.value.set(0, f.group.position.y, 0);
      f.ctx.lamps.tick(dt);
      f.ticks.forEach((fn) => fn(dt, t));
      f.labels.forEach((l) => {
        l.sprite.material.visible = k === cur;
        if (l.k === l.want) return;
        l.k = l.want ? Math.min(1, l.k + dt * 3) : Math.max(0, l.k - dt * 5);
        popIn(l.sprite, stage.reduce ? l.want : l.k);
      });
    });
    const skyY = -cur * FH + 1.2;
    city.sky.position.y = skyY + (city.sky.position.y - skyY) * Math.exp(-dt * 3);
    city.tick(dt);
    place();
  });

  /* nút trong suốt bám theo vật */
  function place() {
    const f = floors[cur], y = f.group.position.y;
    for (const h of f.hots) {
      const at = typeof h.at === "function" ? h.at() : h.at;
      const wy = at[1] * sy + y, wz = at[2] * sy;
      const [px, py] = stage.project(at[0], wy, wz);
      const s = Math.max(46, h.size * stage.unit(at[0], wy, wz));
      h.el.style.transform = `translate(${(px - s / 2).toFixed(1)}px,${(py - s / 2).toFixed(1)}px)`;
      h.el.style.width = h.el.style.height = s.toFixed(0) + "px";
    }
  }

  const book = lessonBook({ show: peek, hide: unpeek });
  /* mở sổ đúng trang của cảnh đang đứng */
  book.from(() => [1, 2, 3, 4, 5, 6, 7, 7][cur]);

  pager = createPager({
    count: N, start: cur, titles: TITLES,
    onChange: (i, quiet) => show(i, quiet),
    onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => book.open(0),
    onSide: () => book.open([1, 2, 3, 4, 5, 6, 7, 7][cur]),
  });
  addEventListener("hashchange", () => location.reload());
  addEventListener("resize", () => frameNow(true));
  power();
  show(cur, true);
  /* mở màn: nhìn cả căn nhà tối rồi lao vào phòng */
  if (cur === 0 && !stage.reduce) {
    stage.frame([-6, -14, -3, 6, 5, 3], true);
    setTimeout(() => cur === 0 && frameNow(false), 650);
  }
  stage.run(!document.hidden);
  window.__luot = {
    stats: stage.stats, stage, pager, floors, get floor() { return cur; }, save,
    ready: true, book,
  };
}
