/* Căng tin ban ngày (tối: chiều muộn lên đèn): quầy, cô căng tin, em, hàng người, nhóm ba vai và chiếc máy lớn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { nightMaterial } from "../core/mat.js";
import { built, panel, blob, tickTweens, setReduce, tween, ease } from "../core/kit-nha-may.js";
import { person } from "../core/career-people.js";
import { SCREENS } from "./screen.js";
import { ROLES, TASKS } from "./rules.js";

const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";

export function makeWorld(stage) {
  setReduce(stage.reduce);
  const mat = nightMaterial(), back = nightMaterial(), root = new THREE.Group();
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const light = () => {
    const d = dark.matches;
    mat.uniforms.uAmb.value.setRGB(...(d ? [0.64, 0.66, 0.82] : [0.77, 0.77, 0.78]));
    mat.uniforms.uSun.value.setRGB(...(d ? [0.4, 0.36, 0.34] : [0.46, 0.42, 0.3]));
    back.uniforms.uAmb.value.setRGB(...(d ? [0.34, 0.38, 0.72] : [0.8, 0.8, 0.8]));
    back.uniforms.uSun.value.setRGB(...(d ? [0.16, 0.18, 0.3] : [0.34, 0.3, 0.22]));
    root.userData.sky?.(d);
  };
  stage.scene.add(root);

  /* tường, sàn, mái hiên, bảng món, cửa sổ: rộng quá khung để màn nào cũng kín */
  root.add(built(back, (b) => {
    b.box(0, 8, -2.6, 44, 22, 0.3, "#8fd6e8", { r: 0.02 });
    for (let i = -11; i <= 11; i++) b.box(i * 1.9, 8, -2.43, 0.7, 22, 0.02, "#a4e0ee", { r: 0.005 });
    b.box(0, 0.7, -2.4, 44, 1.8, 0.1, "#ffd98a", { r: 0.02 });
    b.box(0, -0.2, 3, 44, 0.3, 14, "#ffeecb", { r: 0.02 });
    for (let i = -10; i <= 10; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) b.box(i * 1.2, -0.04, -1.6 + j * 1.2, 1.2, 0.02, 1.2, "#f7c98b", { r: 0.005 });
    for (let i = -9; i <= 9; i++) {
      const c = i % 2 ? "#ffffff" : "#ff6f61";
      b.box(i * 0.72, 5.75, -1.7, 0.72, 0.16, 1.7, c, { r: 0.05, rx: 0.34, glow: 0.2 });
      b.cyl(i * 0.72, 5.43, -0.9, 0.36, 0.36, 0.1, c, { rx: Math.PI / 2, seg: 16, glow: 0.2 });
    }
    for (const x of [-5.2, 5.2]) {
      b.box(x, 3.5, -2.35, 2.6, 2.4, 0.16, "#ffffff", { r: 0.1 });
      b.box(x, 3.5, -2.25, 2.3, 2.1, 0.05, "#bfeaff", { r: 0.04, glow: 0.6 });
      b.ball(x - 0.5, 3.0, -2.22, 0.55, "#6fce6b", { kz: 0.1 });
      b.ball(x + 0.45, 2.8, -2.22, 0.42, "#8edc6f", { kz: 0.1 });
      b.box(x, 3.5, -2.2, 0.09, 2.1, 0.03, "#ffffff", { r: 0.01 });
    }
    for (let i = -6; i <= 6; i++) {
      b.ball(i * 1.5, 7.3 + Math.abs(i % 2) * 0.25, -2.3, 0.3, ["#ffcf3d", "#ff7a9c", "#7ddf9b", "#8a7cff"][(i + 8) % 4], { ky: 1.2, glow: 0.35 });
    }
  }));
  /* quầy */
  root.add(built(mat, (b) => {
    b.box(0, 0.52, -0.25, 6.4, 1.04, 0.9, "#2fb6a8", { r: 0.1 });
    for (let i = -3; i <= 3; i++) b.box(i * 0.9, 0.5, 0.22, 0.55, 0.66, 0.04, "#6fd8c6", { r: 0.02 });
    b.box(0, 1.1, -0.2, 6.6, 0.14, 1.1, "#fff1cf", { r: 0.05 });
    for (let i = 0; i < 3; i++) b.ball(1.75 + i * 0.3, 1.27, -0.25 + (i % 2) * 0.12, 0.2, "#f2a93b", { ky: 0.65, kx: 1.3 });
    for (let i = 0; i < 2; i++) { b.cyl(2.75 + i * 0.3, 1.4, -0.3, 0.12, 0.12, 0.45, "#ffffff", { glow: 0.3 }); b.cyl(2.75 + i * 0.3, 1.68, -0.3, 0.06, 0.06, 0.12, "#ff6f61"); }
  }));

  /* chiếc máy lớn: thân + màn hình vẽ lại được */
  const device = new THREE.Group();
  device.add(built(mat, (b) => {
    b.box(0, 0, -0.08, 2.5, 3.5, 0.18, "#3b4a86", { r: 0.09, glow: 0.1 });
    b.box(0, -1.83, 0, 1.3, 0.16, 0.5, "#8793c9", { r: 0.07 });
  }));
  const face = panel(2.3, 3.296, null, { px: 260.87, alpha: false });
  face.position.z = 0.03;
  device.add(face);
  device.position.set(0, 3.3, 0.05);
  const SIZE = 1.12;
  device.scale.setScalar(SIZE);
  root.add(device);

  const add = (p, x, y, z, s = 1) => { p.group.position.set(x, y, z); p.group.scale.setScalar(s); root.add(p.group); return p; };
  const co = add(person(mat, { shirt: "#ff7a9c", hair: "#4a3566", style: "bun", extra: ["cap", "apron"] }), -1.75, 0.6, -0.95, 1.12);
  const em = add(person(mat, { shirt: "#ffcf3d", pants: "#2f5f9e", hair: "#2b2f55", style: "spike" }), 1.72, 0, 0.8, 0.98);
  const queue = [["#8a7cff", "tail", "#5a2d52"], ["#57c96b", "short", "#2b2f55"], ["#ff9f43", "tail", "#31304f"], ["#4fb4ff", "spike", "#5b3a2a"]]
    .map(([shirt, style, hair], i) => add(person(mat, { shirt, style, hair }), [-2.15, -1.2, 1.05, 2.45][i], 0, [1.0, 1.75, 1.85, 1.35][i], 0.74));
  const team = {
    dev: add(person(mat, { shirt: "#17a2ad", hair: "#2b2f55", style: "short", extra: ["phones"] }), -1.6, 0, 0.9, 1.12),
    eng: add(person(mat, { shirt: "#8a5cf6", hair: "#5a2d52", style: "tail", extra: ["glasses"] }), 0, 0, 0.9, 1.12),
    pm: add(person(mat, { shirt: "#ff8a3d", hair: "#31304f", style: "short", extra: ["tie"] }), 1.6, 0, 0.9, 1.12),
  };
  const tags = Object.entries(team).map(([id, p]) => {
    const t = panel(1.46, 0.78, (g, W, H) => {
      g.fillStyle = ROLES[id].color;
      g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 30); g.fill();
      g.lineWidth = 8; g.strokeStyle = "#fff"; g.stroke();
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${H * 0.34}px ${F}`;
      ROLES[id].tag.forEach((s, i) => g.fillText(s, W / 2, H * (0.3 + i * 0.4), W - 30));
    }, { px: 180 });
    t.position.set(p.group.position.x, 0.42, 1.65);
    root.add(t);
    return t;
  });
  const board = panel(3.9, 1.7, null, { px: 180 });
  board.position.set(0, 3.55, 0.3);
  root.add(board);

  const smoke = new THREE.Group();
  smoke.add(built(mat, (b) => { for (const [x, y, r] of [[0, 0, 0.3], [0.34, 0.22, 0.24], [-0.3, 0.3, 0.2], [0.05, 0.55, 0.17]]) b.ball(x, y, 0, r, "#b9b4d4", { glow: 0.2 }); }));
  smoke.position.set(0.9, 4.85, 0.4);
  root.add(smoke);
  const floorShade = blob(3, 1.2, 0.22);
  floorShade.position.set(0, 0.0, 0.9);
  root.add(floorShade);

  let mode = "", shake = 0;
  root.userData.sky = () => {};
  dark.addEventListener?.("change", light);
  light();
  const all = [co, em, ...queue, ...Object.values(team)];
  stage.onTick((dt, t) => {
    if (document.body.classList.contains("so-on")) return;
    tickTweens(dt);
    all.forEach((p) => p.tick(t, dt, stage.reduce));
    shake = Math.max(0, shake - dt);
    device.rotation.z = stage.reduce || !shake ? 0 : Math.sin(t * 46) * 0.06 * Math.min(1, shake);
    if (smoke.visible && !stage.reduce) smoke.position.y = 4.85 + ((t * 0.5) % 0.6);
  });

  /* o: { screen: tên, data, co, em (tâm trạng), crowd: số người, crash, team: {mood..}, task: chữ, done } */
  function show(o = {}) {
    const isTeam = !!o.team;
    device.visible = !isTeam;
    co.group.visible = !isTeam;
    em.group.visible = !isTeam && !o.crowd;
    board.visible = isTeam;
    tags.forEach((t) => (t.visible = isTeam));
    for (const [id, p] of Object.entries(team)) { p.group.visible = isTeam; if (isTeam) p.mood(o.team[id] || "happy"); }
    queue.forEach((p, i) => { p.group.visible = !isTeam && i < (o.crowd || 0); p.mood(o.crowdMood || "happy"); });
    co.mood(o.co || "happy");
    em.mood(o.em || "happy");
    smoke.visible = !!o.crash;
    if (o.crash) shake = 1.6;
    if (isTeam) board.redraw((g, W, H) => taskBoard(g, W, H, o.task, o.kicker));
    else face.redraw((g, W, H) => { g.save(); g.scale(W / 600, H / 860); SCREENS[o.screen](g, 600, 860, o.data || {}); g.restore(); });
    const now = o.screen + (isTeam ? "team" : "");
    if (now !== mode) {
      mode = now;
      const obj = isTeam ? board : device;
      const full = isTeam ? 1 : SIZE;
      tween(420, (k) => obj.scale.setScalar(full * (0.82 + 0.18 * k)), ease.back);
    }
  }
  function taskBoard(g, W, H, task, kicker) {
    g.fillStyle = "#fffaf0";
    g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 40); g.fill();
    g.lineWidth = 12; g.strokeStyle = "#2456a6"; g.stroke();
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#56627d"; g.font = `800 ${H * 0.17}px ${F}`; g.fillText(kicker, W / 2, H * 0.24, W - 60);
    g.fillStyle = "#14243f"; g.font = `900 ${H * 0.24}px ${F}`; g.fillText(task, W / 2, H * 0.62, W - 50);
  }
  /* khung đóng cảnh: ô thấp thì chỉ ôm vật chính, ô cao thì lấy cả người và mái */
  const wide = [-2.08, 0.25, -0.5, 2.08, 5.35, 0.9], tight = [-1.5, 1.25, -0.1, 1.5, 5.25, 0.3];
  const teamBox = [-2.3, -0.15, 0.3, 2.3, 4.45, 1.7], teamLow = [-2.25, -0.1, 0.6, 2.25, 4.4, 1.7];
  const box = (isTeam) => (r) => (isTeam ? (r.h < r.w * 0.8 ? teamLow : teamBox) : r.h < r.w * 0.95 ? tight : wide);
  return { show, box, view: { yaw: 0.05, pitch: 0.17, lift: 0.05 }, mat, taskCount: TASKS.length };
}
