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
import { TITLES, save, persist, decode } from "./logic.js";
import { FLOORS } from "./floors.js";
import { openNotes } from "./notes.js";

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
  const N = FLOORS.length;
  const challenge = decode(new URLSearchParams(location.hash.slice(1)).get("t"));
  const city = neighborhood(N);
  stage.scene.add(city.root);
  const floors = [], powered = new Array(N).fill(0), hotLayer = $("#hots");
  let cur = challenge ? N - 1 : save.i | 0, pager, replayJob = 0;
  const power = () => city.power((powered.reduce((a, v) => a + v, 0) + Object.keys(save.done).length) / (N * 2));

  FLOORS.forEach((build, i) => {
    const group = new THREE.Group(), mat = nightMaterial(), ticks = [], hots = [], labels = [], actors = [];
    group.position.y = -i * FH;
    stage.scene.add(group);
    const ctx = {
      i, group, mat, b: new Builder(), lamps: new Lamps(mat), reduce: stage.reduce, stage, challenge,
      actors, tick: (f) => ticks.push(f),
      say: (t) => { if (i === cur) say(t); },
      wire(segs, o) { const w = new Wire(group, segs, o); ticks.push((dt) => w.tick(stage.reduce ? dt * 0.35 : dt)); return w; },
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
        const l = { sprite: s, k: 0, want: 0, show(v) { this.want = v ? 1 : 0; } };
        labels.push(l);
        return l;
      },
      city(k, on) { powered[k] = on ? 1 : 0; power(); },
      solved() { power(); sfx.tick(); pager?.call(true); },
      nudge() { pager?.call(true); },
      goFloor: (k) => pager.go(k),
      replay,
      notes: () => openNotes(pager),
      roomBox: () => box(i),
      reframe: () => frameNow(true),
    };
    const api = build(ctx);
    group.add(ctx.b.mesh(mat));
    floors.push({ group, mat, ctx, ticks, hots, labels, actors, api, y: -i * FH, off: 0, lift: 0 });
  });

  const LIFT = 6.2, SINK = 1.7;
  function box(i) {
    const f = floors[i], base = f.api.box || ROOM;
    const b = base.slice();
    b[1] += f.y; b[4] += f.y;
    return b;
  }
  function frameNow(snap) {
    const a = floors[cur].api;
    stage.frame(box(cur), snap, a.extraBottom?.() || 0, a.zoom);
  }
  function show(i, quiet) {
    cur = i;
    save.i = i;
    persist();
    pager?.call(false);
    floors.forEach((f, k) => {
      f.lift = k < i ? LIFT : k > i ? -SINK : 0;
      f.actors.forEach((a) => (a.visible = k === i));
      f.hots.forEach((h) => (h.el.hidden = k !== i));
      if (quiet) f.off = f.lift;
    });
    frameNow(quiet);
    floors[i].api.enter?.();
    say(floors[i].api.cap());
    document.documentElement.dataset.floor = i + 1;
    floors[i].api.ui?.(true);
    floors.forEach((f, k) => k !== i && f.api.ui?.(false));
  }

  function replay(k, a, b) {
    const job = ++replayJob;
    pager.go(k);
    setTimeout(() => { if (job === replayJob && cur === k) floors[k].hots.forEach((h) => h.el.classList.remove("hint")); floors[k].api.set(a, b); }, stage.reduce ? 200 : 900);
    setTimeout(() => { if (job === replayJob && cur === k) { replayJob = 0; pager.go(5); } }, stage.reduce ? 1800 : 3100);
  }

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
    city.sky.position.y = -cur * FH + 1.2 + (city.sky.position.y - (-cur * FH + 1.2)) * Math.exp(-dt * 3);
    city.tick(dt);
    place();
  });

  /* nút trong suốt bám theo vật */
  function place() {
    const f = floors[cur], y = f.group.position.y;
    for (const h of f.hots) {
      const at = typeof h.at === "function" ? h.at() : h.at;
      const [sx, sy] = stage.project(at[0], at[1] + y, at[2]);
      const s = Math.max(46, h.size * stage.unit(at[0], at[1] + y, at[2]));
      h.el.style.transform = `translate(${(sx - s / 2).toFixed(1)}px,${(sy - s / 2).toFixed(1)}px)`;
      h.el.style.width = h.el.style.height = s.toFixed(0) + "px";
    }
  }

  pager = createPager({
    count: N, start: cur, titles: TITLES,
    onChange: (i, quiet) => show(i, quiet),
    onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => openNotes(pager),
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
    ready: true,
  };
}
