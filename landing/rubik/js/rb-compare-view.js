/* rb-compare-view.js - phần 3D của màn so sánh: MỘT renderer, hai khối trong một cảnh, mỗi ô vẽ bằng scissor (ẩn khối kia), cùng góc nhìn.
 * Khối dùng chung vật liệu/kiểu khối với khối chính; mỗi bên có trạng thái riêng và diễn được lời giải của mình.
 * API: createCompareView(canvas) -> { load(sides, {ori}), layout(rects), rotate(dx, dy), play(i), reset(i), stop(), state(i), playing(i), render(), info() } | ném lỗi nếu không có WebGL. */
import * as THREE from 'three';
import { buildCube, geoParams } from './rb-cubies.js';
import { createEnv } from './rb-env.js';
import { createGlass } from './rb-lesson-glass.js';
import { createMarks } from './rb-lesson-marks.js';
import { keysFor } from './rb-piece.js';

const MOVE_S = 0.42, FOV = 28, R = 2.75;

export function createCompareView(canvas) {
  const RB = window.RB, S = RB.state, N = RB.notation, main = RB.scene, mats = main.mats;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), env = createEnv(renderer, scene), camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const glass = createGlass(mats), view = { yaw: -0.12, pitch: 0 };
  const units = [0, 1].map(() => {
    const cube = buildCube(mats), layer = new THREE.Group(), core = glass.core().clone(); cube.group.add(layer, core);
    scene.add(cube.group);
    return { cube, layer, core, marks: createMarks(cube), state: S.SOLVED, start: S.SOLVED, keys: null, spec: null, queue: [], cur: null, done: false };
  });
  let rects = [null, null], raf = 0, last = 0, onDone = null;
  function style() {   // theo kiểu khối/bộ màu/theme đang dùng ở khối chính
    const s = RB.cubeStyle ? RB.cubeStyle.get() : null, k = main.cube.cubies[0].stickers[0].mesh.scale.x;
    const theme = document.documentElement.getAttribute('data-rb-theme') === 'light' ? 'light' : 'dark';
    env.setTheme(theme); renderer.toneMappingExposure = main.renderer.toneMappingExposure; glass.rebuild();
    units.forEach((u) => { if (s) u.cube.restyle(geoParams(s.kind, s.round, s.gap)); u.cube.cubies.forEach((c) => c.stickers.forEach((st) => st.mesh.scale.set(k, k, 1))); });
  }
  function paint(u) {
    const on = !RB.lessonGlass || RB.lessonGlass.get();
    glass.paint(u.cube, u.state, u.keys, on); u.core.visible = on && !!u.keys;
    if (!on) u.marks.hide(); else if (!u.cur) u.marks.show(u.state, u.spec); else { u.marks.show(u.state, null); u.marks.hideMoving(); }
  }
  function begin(u) {
    const move = u.queue.shift(); if (!move) { u.cur = null; u.done = true; paint(u); if (onDone) onDone(units.indexOf(u)); return; }
    const p = N.split(move), def = S.def(p.face), axis = new THREE.Vector3(...S.NORMAL[def.n]);
    const moving = u.cube.cubies.filter((c) => def.layers.some((l) => Math.abs(c.pos[0] * axis.x + c.pos[1] * axis.y + c.pos[2] * axis.z - l) < 1e-3));
    u.cur = { move, axis, moving, t: 0, angle: p.turns === 1 ? -Math.PI / 2 : p.turns === 2 ? -Math.PI : Math.PI / 2 };
    paint(u); moving.forEach((c) => u.layer.add(c.group));
  }
  function end(u) {
    const l = u.cur; l.moving.forEach((c) => u.cube.group.add(c.group)); u.layer.quaternion.identity(); u.state = S.applyMove(u.state, l.move); begin(u);
  }
  function step(u, dt) {
    const l = u.cur; if (!l) return false;
    l.t = main.reduce ? 1 : Math.min(1, l.t + dt / MOVE_S);
    u.layer.quaternion.setFromAxisAngle(l.axis, l.angle * (l.t * l.t * (3 - 2 * l.t)));
    if (l.t >= 1) end(u);
    return true;
  }
  function draw() {
    const H = canvas.clientHeight, box = canvas.getBoundingClientRect();
    renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
    units.forEach((u, i) => {
      const r = rects[i]; if (!r || r.width < 2 || r.height < 2) return;
      units.forEach((x) => { x.cube.group.visible = x === u; });
      const x = r.left - box.left, y = H - (r.top - box.top) - r.height, aspect = r.width / r.height;
      camera.aspect = aspect; camera.updateProjectionMatrix();
      const d = R / (Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * Math.min(1, aspect) * 1.06), az = 0.56, el = 0.52;
      camera.position.set(d * Math.cos(el) * Math.sin(az), d * Math.sin(el), d * Math.cos(el) * Math.cos(az)); camera.lookAt(0, 0, 0);
      u.cube.group.rotation.set(view.pitch, view.yaw, 0, 'XYZ');
      renderer.setViewport(x, y, r.width, r.height); renderer.setScissor(x, y, r.width, r.height); renderer.render(scene, camera);
    });
  }
  function frame(ts) {
    raf = 0; const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts;
    let busy = false; units.forEach((u) => { busy = step(u, dt) || busy; });
    draw(); if (busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  const render = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function halt(u) {
    if (u.cur) { u.cur.moving.forEach((c) => u.cube.group.add(c.group)); u.layer.quaternion.identity(); u.cur = null; }
    u.queue = [];
  }
  function reset(i) { const u = units[i]; halt(u); u.state = u.start; u.done = false; paint(u); render(); }
  return {
    load(sides, o = {}) {
      style();
      sides.forEach((sd, i) => {
        const u = units[i]; halt(u); u.start = S.applySeq(S.SOLVED, 'z2 ' + N.format(N.invert(N.parse(sd.solve)))); u.solve = N.parse(sd.solve);
        u.keys = keysFor(u.start, sd.track, true); u.spec = { pieces: sd.mark, ori: !!o.ori }; reset(i);
      });
    },
    layout(r) {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); rects = r; draw();
    },
    rotate(dx, dy) { view.yaw += dx * 0.01; view.pitch = Math.max(-0.75, Math.min(0.75, view.pitch + dy * 0.01)); render(); },
    play(i) { const u = units[i]; halt(u); u.state = u.start; u.done = false; u.queue = u.solve.slice(); begin(u); render(); },
    reset, stop() { units.forEach(halt); if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; },
    onDone(f) { onDone = f; }, state: (i) => units[i].state, playing: (i) => !!units[i].cur, render, redraw() { style(); units.forEach(paint); render(); },
    info: () => ({ yaw: view.yaw, pitch: view.pitch, rects, calls: renderer.info.render.calls })
  };
}
