/* Cảnh 5: gõ một bài hát tùy ý, bấm phím xuống dòng thì Bit hát lại. Tiếng là nốt nhạc, không cần đọc chữ. */
import { panel, shape } from "../core/world.js";
import { table } from "../core/models-things.js";
import { isMuted } from "../../luot/core/sound.js";
import { board, COLOR } from "./phim.js";
import { CON } from "./thu.js";

const IDS = ["b", "c", "g", "m", "v", "h"], HZ = [523, 587, 659, 784, 880, 1047];
let ac = null;
function note(i) {
  if (isMuted()) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = "triangle";
    o.frequency.value = HZ[i];
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.4);
  } catch (e) {}
}

export function s5(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.65, -0.8, -0.9, 1.65, 5.2, 2.2] : [-3.7, -0.45, -0.8, 3.75, 2.7, 1.1], { yaw: 0, pitch: tall ? 0.28 : 0.24, lift: 0.08 }, true);
  ctx.add(table(tall ? 3.5 : 7.5, tall ? 3.2 : 1.8), 0, 0, tall ? 0.55 : 0.2);
  const song = ctx.mem("song", () => []);
  const C = tall ? [0, 4.3, -0.7] : [0, 1.85, -0.6];
  const staff = ctx.add(panel(tall ? 3.2 : 4.4, tall ? 1.6 : 1.2, null, { px: 140, alpha: false }), ...C);
  let now = -1, playing = false;
  const paint = () => staff.redraw((g, W, H) => {
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, H);
    for (let i = 1; i <= 5; i++) { g.fillStyle = "#c3d2ee"; g.fillRect(W * 0.04, H * i / 6, W * 0.92, H * 0.012); }
    song.slice(-10).forEach((n, k) => {
      const i = song.length > 10 ? song.length - 10 + k : k, x = W * (0.09 + k * 0.092), y = H * (0.82 - n * 0.125);
      const r = H * (i === now ? 0.15 : 0.1);
      g.fillStyle = COLOR[IDS[n]];
      g.beginPath(); g.ellipse(x, y, r, r * 0.8, -0.3, 0, 7); g.fill();
      g.strokeStyle = "#17305c"; g.lineWidth = H * 0.025; g.stroke();
      g.beginPath(); g.moveTo(x + r * 0.9, y - r * 0.2); g.lineTo(x + r * 0.9, y - H * 0.32); g.stroke();
    });
  });
  const pets = [], keys = board(ctx);
  const jump = (n) => ctx.tween(380, (k, raw) => (pets[n].o.position.y = pets[n].y + Math.sin(raw * Math.PI) * 0.3), (x) => x);
  async function play() {
    if (playing) return;
    if (song.length < 5) return ctx.say("them");
    playing = true;
    ctx.say("hat");
    await ctx.voiceDone();
    for (const [i, n] of song.slice(-10).entries()) {
      if (!ctx.alive()) return;
      now = song.length > 10 ? song.length - 10 + i : i;
      paint();
      note(n);
      jump(n);
      ctx.bit.jump();
      await ctx.sleep(420);
    }
    now = -1;
    paint();
    playing = false;
    ctx.done();
  }
  IDS.forEach((id, i) => {
    const x = tall ? ((i % 3) - 1) * 1.1 : (i - 3) * 1.08 - 0.2, y = tall ? (i < 3 ? 2.1 : 0.75) : 0, z = tall ? (i < 3 ? -0.5 : 0.5) : 0.3;
    const o = ctx.add(CON[id].make(), x, y + 0.62, z - 0.05);
    o.scale.setScalar(0.8);
    pets[i] = { o, y: y + 0.62 };
    keys.add(id, { x, y, z, h: 0.62, tall: 0.7, label: "Phím " + id.toUpperCase() + ", " + CON[id].label, press() {
      if (playing) return;
      song.push(i);
      if (song.length > 16) song.shift();
      note(i);
      jump(i);
      paint();
    } });
  });
  if (tall) ctx.add(shape((b) => { b.box(0, 1.05, 0, 3.4, 2.1, 0.7, "#f6cf9a", { r: 0.08 }); b.box(0, 0.37, 0.95, 3.4, 0.75, 0.75, "#f2c48c", { r: 0.08 }); }), 0, 0, -0.55);
  keys.add("xuong", { x: tall ? 0 : 3.2, z: tall ? 1.7 : 0.3, w: tall ? 2.2 : 0.98, h: tall ? 0.8 : 0.66, label: "Phím xuống dòng, nghe bài hát", press: play });
  paint();
  ctx.touch.add({ key: "khuong", obj: staff, r: 1, box: [tall ? 3.2 : 4.4, tall ? 1.6 : 1.2], label: "Khuông nhạc", bob: false, under: true, tap: () => ctx.squash(staff, 0.08) });
  ctx.say("s5");
  ctx.touch.hint(() => !playing && (song.length < 5 ? ["phim-" + IDS[(song.length * 2) % 6]] : ["phim-xuong"]));
}
