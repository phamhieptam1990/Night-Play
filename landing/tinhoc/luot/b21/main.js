/* Bài 21: vòi tưới while. Tám cảnh; mã hiện ra chạy bằng py.js, vật trong cảnh làm đúng theo vết chạy. */
import { createStage } from "../core/stage.js";
import { createPager } from "../core/pager.js";
import { nightMaterial } from "../core/mat.js";
import { $, el, say, hot } from "../core/ui.js";
import { createCode } from "../core/code.js";
import { run } from "../core/py.js";
import { sfx, log, peak } from "../b19/sfx.js";
import { LEVELS, HOST, source, view, ORDERS } from "./levels.js";
import { handScene, askScene } from "./sc-water.js";
import { floodScene } from "./sc-flood.js";
import { breakScene } from "./sc-break.js";
import { goalScene } from "./sc-goal.js";
import { chrScene } from "./sc-chr.js";
import { raceScene } from "./sc-race.js";
import { setupShare } from "./share.js";
import { openText } from "./sotay.js";
import { lessonBook } from "./so/index.js";

const MAKE = [handScene, (env) => askScene(env, false), (env) => askScene(env, true), floodScene, breakScene, goalScene, chrScene, raceScene];
const LIGHT = {
  sunny: [[0.76, 0.76, 0.76], [0.48, 0.43, 0.3]], morning: [[0.72, 0.74, 0.77], [0.46, 0.43, 0.34]],
  cloudy: [[0.72, 0.75, 0.8], [0.34, 0.34, 0.34]], evening: [[0.66, 0.6, 0.72], [0.48, 0.34, 0.24]],
};
const PAGE = ["while", "check", "check", "forever", "break", "forwhile", "chr", "three"];
const KEY = "th-luot-b21";
let save = { i: 0, p: {}, done: {} };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

const canvas = $("#gl");
let stage;
try { stage = createStage(canvas); } catch (e) {
  canvas.remove();
  say("Máy này không vẽ được 3D. Đọc bài bằng chữ nha.");
  const read = el("button", { type: "button", id: "read", "data-k": "read", text: "Đọc sổ tay" });
  read.onclick = openText;
  $("#top").append(read);
}
if (stage) start();

function start() {
  const mat = nightMaterial(), N = LEVELS.length;
  const hotLayer = $("#hots"), bar = $("#bar"), codeEl = $("#code"), runb = $("#runb");
  const dare = /#t=r([abc]{3})$/.exec(location.hash);
  const goal = dare && ORDERS.includes(dare[1]) ? dare[1] : "";
  let cur = goal ? N - 1 : Math.min(N - 1, save.i | 0), p, lv, pager, scene, job = 0, running = false, timer = 0, share, hots = [], acted = false;
  const scenes = new Map();

  const env = {
    scene: stage.scene, mat, reduce: stage.reduce, sfx,
    p: () => p, lv: () => lv,
    unit: (x, y, z) => stage.unit(x, y, z),
    change: (name, v) => { change(name, v); code.render(); },
    live: (me) => me === job,
    line: (i) => code.highlight(i),
    wait: (ms) => new Promise((r) => setTimeout(r, stage.reduce ? ms * 0.35 : ms)),
    say, play: () => { unhint(); play(); },
    bar: (on) => { bar.hidden = !on; reframe(false); },
  };
  const code = createCode({ cur: () => ({ lv, p }), change, fns: ["chr"] });
  env.code = code;
  const keep = () => { save.p[cur] = p; persist(); };
  const exec = () => run(source(lv, p), { host: HOST });
  const unhint = () => { acted = true; hots.forEach((h) => h.el.classList.remove("hint")); };

  /* đổi một chỗ trong mã: cảnh đổi ngay, lát sau máy chạy lại (cảnh bấm tay thì chờ bấm chạy) */
  function change(name, v) {
    p[name] = v;
    keep();
    unhint();
    stop();
    code.render();
    if (lv.manual) {
      scene.set(p, exec());
      if (lv.id === "race") { bar.replaceChildren(scene.tools); bar.hidden = false; }
      say(lv.id === "hand" ? `Gáo to ${p.g}. Đoán xem cần mấy gáo?`
        : lv.id === "flood" ? (p.off ? "Gỡ rồi. Bấm chạy, tay sẵn sàng!" : "Gắn lại rồi. Chạy thử.")
          : p.ord.length < 3 ? `Đã xếp ${p.ord.length}/3 khối.` : "Đủ ba khối. Đoán ô dừng, bấm Đua!");
      return reframe(false);
    }
    timer = setTimeout(play, 700);
  }
  function stop() {
    job++;
    running = false;
    clearTimeout(timer);
    code.highlight(-1);
    code.vars("");
  }
  async function play() {
    if (scene.busyNow?.()) return;
    stop();
    if (lv.id === "race" && p.ord.length < 3) return void say("Xếp đủ ba khối đã.");
    const me = job, res = exec();
    if (res.error && !lv.errors) return void say(res.error);
    running = true;
    if (lv.id === "race") { bar.hidden = true; reframe(false); }
    const r = await scene.run(p, res, me);
    if (me !== job || !r) return;
    running = false;
    const out = r.out ?? (res.output.trim() ? "in ra: " + res.output.trim().split("\n").join(" · ") : "");
    code.vars(out ? `<span class="printed">${out}</span>` : "");
    say(r.cap);
    if (lv.id === "race") showShare();
    /* khối mã vừa cao thêm một dòng: đóng khung lại kẻo cảnh chui xuống dưới */
    reframe(false);
    if (!r.ok) return;
    scene.robot.cheer();
    if (!save.done[cur]) { save.done[cur] = 1; persist(); sfx.done(); }
    pager.call(cur < N - 1);
  }
  function showShare() {
    bar.replaceChildren(scene.tools, share.fill());
    bar.hidden = false;
  }

  function rect() {
    const top = $("#top").getBoundingClientRect(), side = innerWidth > innerHeight && top.width < innerWidth * 0.7;
    const low = bar.hidden || innerHeight < 500 ? innerHeight - 70 : bar.getBoundingClientRect().top - 4;
    /* điện thoại ngang: thanh nút đứng ở mép phải, cảnh nhường chỗ */
    const b = bar.getBoundingClientRect();
    const right = !bar.hidden && innerHeight < 500 && b.left > innerWidth / 2 ? innerWidth - b.left + 4 : 0;
    if (side) return { x: top.right, y: 56, w: innerWidth - top.right - right, h: low - 56 };
    const y = codeEl.getBoundingClientRect().bottom + 6;
    return { x: 0, y, w: innerWidth, h: Math.max(130, low - y) };
  }
  const tight = () => document.body.classList.toggle("tight",
    innerHeight > innerWidth && innerHeight < 700 && parseFloat(getComputedStyle(document.documentElement).fontSize) > 17);
  function reframe(snap) {
    if (document.body.classList.contains("so-on")) return;
    tight();
    const area = rect();
    scene.layout?.(area);
    stage.focus(area);
    stage.frame(scene.box, snap, 0, 1, scene.view);
  }

  const shortScreen = () => innerHeight > innerWidth && innerHeight < 620;
  function setLevel(i) {
    stop();
    lv = LEVELS[i];
    view.short = shortScreen();
    p = { ...lv.params, ...save.p[i] };
    if (lv.id === "race" && goal) p.ord = goal;
    if (!scenes.has(i)) scenes.set(i, MAKE[i](env));
    if (scene) scene.group.visible = false;
    scene = scenes.get(i);
    scene.group.visible = true;
    document.body.className = document.body.className.replace(/sky-\w+/, "sky-" + lv.sky);
    for (const c of LEVELS.map((l) => l.id)) document.body.classList.toggle("lv-" + c, lv.id === c);
    mat.uniforms.uAmb.value.setRGB(...LIGHT[lv.sky][0]);
    mat.uniforms.uSun.value.setRGB(...LIGHT[lv.sky][1]);
    code.render();
    const [mark, what] = { hand: ["Tưới", "Tưới một gáo"], race: ["Đua", "Cho robot chạy đường đua"] }[lv.id] || ["▶", "Chạy mã"];
    runb.textContent = mark;
    runb.setAttribute("aria-label", what);
    bar.replaceChildren();
    bar.hidden = !scene.tools || !!scene.quiet;
    if (scene.tools) bar.append(scene.tools);
    scene.enter?.();
    scene.set(p, exec());
    hots = scene.hots.map((h) => Object.assign(hot(h), { world: h }));
    if (acted) hots.forEach((h) => h.el.classList.remove("hint"));
    hotLayer.replaceChildren(...hots.map((h) => h.el));
  }
  function show(i, quiet) {
    cur = i;
    save.i = i;
    persist();
    pager?.call(!!save.done[i] && i < N - 1);
    setLevel(i);
    say(i === N - 1 && goal ? "Đố: robot dừng ở ô mấy? Đoán rồi Đua!" : lv.intro);
    reframe(quiet);
    document.documentElement.dataset.floor = i + 1;
  }

  stage.onTick((dt, t) => {
    if (document.body.classList.contains("so-on")) return;
    scene.tick(dt, t);
    for (const h of hots) {
      const at = typeof h.at === "function" ? h.at() : h.at;
      const [px, py] = stage.project(...at), s = Math.max(46, h.size * stage.unit(...at));
      h.el.style.transform = `translate(${(px - s / 2).toFixed(1)}px,${(py - s / 2).toFixed(1)}px)`;
      h.el.style.width = h.el.style.height = s.toFixed(0) + "px";
    }
  });

  runb.onclick = env.play;
  const book = lessonBook(stage);
  share = setupShare({ stage, bar, get scene() { return scene; }, play, reframe: () => reframe(true), notes: () => book.open(0),
    own: () => { location.hash = ""; }, goal: () => goal, ord: () => p.ord });
  pager = createPager({
    count: N, start: cur, titles: LEVELS.map((l) => l.title),
    onChange: show,
    onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => book.open(0),
    onSide: () => book.open(PAGE[cur]),
  });
  book.from(() => PAGE[cur]);
  addEventListener("resize", () => {
    if (view.short !== shortScreen()) { view.short = !view.short; code.render(); }
    reframe(true);
  });
  addEventListener("hashchange", () => location.reload());
  show(cur, true);
  stage.run(!document.hidden);
  window.__luot = {
    stats: stage.stats, stage, pager, book, save, snd: { log, peak }, get floor() { return cur + 1; }, get params() { return p; },
    get running() { return running; }, ready: true,
  };
}
