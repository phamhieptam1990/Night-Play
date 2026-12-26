/* Bài 19: trạm tưới biết nghĩ. Bảy cảnh; mã hiện ra chạy bằng py.js, vật trong cảnh làm đúng theo vết chạy. */
import { createStage } from "../core/stage.js";
import { createPager } from "../core/pager.js";
import { nightMaterial } from "../core/mat.js";
import { $, el, say, hot } from "../core/ui.js";
import { createCode } from "../core/code.js";
import { run } from "../core/py.js";
import { LEVELS, HOST, source, view } from "./levels.js";
import { sfx, log, peak } from "./sfx.js";
import { lampScene, gateScene } from "./sc-lamps.js";
import { ifScene, indentScene } from "./sc-beds.js";
import { gateLine } from "./sc-gates.js";
import { meterScene } from "./sc-meter.js";
import { weekScene } from "./sc-week.js";
import { setupShare } from "./share.js";
import { openText } from "./sotay.js";
import { lessonBook } from "./so/index.js";

const MAKE = [lampScene, gateScene, ifScene, indentScene, gateLine, meterScene, weekScene];
const LIGHT = {
  sunny: [[0.76, 0.76, 0.76], [0.48, 0.43, 0.3]], morning: [[0.72, 0.74, 0.77], [0.46, 0.43, 0.34]],
  cloudy: [[0.72, 0.75, 0.8], [0.34, 0.34, 0.34]], rainy: [[0.62, 0.68, 0.8], [0.28, 0.3, 0.34]], evening: [[0.66, 0.6, 0.72], [0.48, 0.34, 0.24]],
};
const SKY = { "nắng": "sunny", "mưa": "rainy", "âm u": "cloudy" };
const KEY = "th-luot-b19";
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
  const challenge = /#t=w(\d)\.(\d)$/.exec(location.hash);
  let cur = challenge ? N - 1 : Math.min(N - 1, save.i | 0), p, lv, pager, scene, job = 0, running = false, timer = 0, share, hots = [], acted = false;
  const scenes = new Map();
  const goal = challenge ? { w: +challenge[1], n: Math.min(7, +challenge[2]) } : null;

  const env = {
    scene: stage.scene, mat, reduce: stage.reduce, sfx,
    p: () => p, lv: () => lv,
    change: (name, v) => { change(name, v); code.render(); },
    busy: () => running,
    live: (me) => me === job,
    line: (i) => code.highlight(i),
    wait: (ms) => new Promise((r) => setTimeout(r, stage.reduce ? ms * 0.35 : ms)),
  };
  const code = createCode({ fns: ["tuoi", "che", "cam_co", "round"], cur: () => ({ lv, p }), change });
  const keep = () => { save.p[cur] = p; persist(); };
  /* cảnh tuần: trời và độ ẩm do từng ngày đưa vào (levels.dayStep); ở đây chỉ thử cho khỏi lỗi cú pháp */
  const exec = () => run((lv.id === "week" ? 'troi = "nắng"\ndat = 40\n' : "") + source(lv, p), { host: HOST });

  function weather() {
    const sky = p.troi ? SKY[p.troi] : lv.sky;
    document.body.className = document.body.className.replace(/sky-\w+/, "sky-" + sky);
    mat.uniforms.uAmb.value.setRGB(...LIGHT[sky][0]);
    mat.uniforms.uSun.value.setRGB(...LIGHT[sky][1]);
  }
  /* đổi một chỗ trong mã: cảnh đổi ngay, lát sau máy chạy lại (cảnh tuần thì chờ bấm chạy) */
  function change(name, v) {
    p[name] = v;
    keep();
    acted = true;
    hots.forEach((h) => h.el.classList.remove("hint"));
    stop();
    weather();
    if (lv.id === "week") {
      bar.hidden = true;
      scene.set(p, exec());
      say(p.rain && name === "rain" ? "Thêm luật mưa. Thả tuần thử!" : "Luật mới. Thả tuần thử!");
      reframe(false);
      return;
    }
    timer = setTimeout(play, lv.id === "lamp" ? 250 : 650);
    if (lv.id === "lamp" || lv.id === "meter") scene.set(p, exec());
    if (name === "swap") sfx.swap();
  }
  function stop() {
    job++;
    running = false;
    clearTimeout(timer);
    code.highlight(-1);
    code.vars("");
  }
  async function play() {
    stop();
    const me = job, res = exec();
    if (res.error) return void say(res.error);
    running = true;
    const r = await scene.run(p, res, me);
    if (me !== job || !r) return;
    running = false;
    const out = res.output.trim().split("\n").filter(Boolean).join(" · ");
    if (lv.id === "week") finishWeek(r);
    else code.vars(out ? `<span class="printed">in ra: ${out}</span>` : "");
    /* khối mã vừa cao thêm một dòng: đóng khung lại kẻo cảnh chui xuống dưới */
    reframe(false);
    if (lv.id !== "week") say(r.cap);
    if (!r.ok) return;
    scene.robot.cheer();
    if (!save.done[cur]) { save.done[cur] = 1; persist(); sfx.done(); }
    pager.call(true);
  }
  function finishWeek(r) {
    let cap = r.cap;
    if (goal && p.w === goal.w) cap = r.happy > goal.n || r.happy === 7 ? `Thắng: ${r.happy}/7 ngày vui!` : `${r.happy}/7. Bạn mình được ${goal.n}. Thử nữa!`;
    say(cap);
    code.vars(`<span class="printed">${r.happy}/7 ngày vui · ${r.liters} lít</span>`);
    bar.hidden = false;
    reframe(false);
  }

  function rect() {
    const top = $("#top").getBoundingClientRect(), side = innerWidth > innerHeight && top.width < innerWidth * 0.7;
    const low = bar.hidden || innerHeight < 500 ? innerHeight - 70 : bar.getBoundingClientRect().top - 4;
    /* điện thoại ngang: nút khoe vườn đứng ở mép phải, cảnh nhường chỗ */
    const right = !bar.hidden && innerHeight < 500 ? innerWidth - bar.getBoundingClientRect().left + 4 : 0;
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
    /* mở link đố: tuần trời của bạn, luật thì tự đặt từ đầu */
    p = lv.id === "week" && goal ? { ...lv.params, w: goal.w } : { ...lv.params, ...save.p[i] };
    if (!scenes.has(i)) scenes.set(i, MAKE[i](env));
    if (scene) scene.group.visible = false;
    scene = scenes.get(i);
    scene.group.visible = true;
    weather();
    code.render();
    runb.textContent = lv.id === "week" ? "▶ 7 ngày" : "▶";
    document.body.classList.toggle("wk", lv.id === "week");
    runb.setAttribute("aria-label", lv.id === "week" ? "Thả bảy ngày theo luật" : "Chạy mã");
    bar.hidden = true;
    scene.set(p, exec());
    hots = scene.hots.map((h) => Object.assign(hot(h), { world: h }));
    if (acted) hots.forEach((h) => h.el.classList.remove("hint"));
    hotLayer.replaceChildren(...hots.map((h) => h.el));
  }
  function show(i, quiet) {
    cur = i;
    save.i = i;
    persist();
    pager?.call(!!save.done[i] && i < N - 1 ? true : false);
    setLevel(i);
    say(i === N - 1 && goal ? `Đố bạn: cây vui hơn ${goal.n}/7 ngày.` : lv.intro);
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

  runb.onclick = () => { acted = true; hots.forEach((h) => h.el.classList.remove("hint")); play(); };
  share = setupShare({ stage, bar, env, get p() { return p; }, get scene() { return scene; }, play, keep, reframe: () => reframe(true),
    week: () => env.change("w", (p.w + 1) % 3), own: () => { location.hash = ""; }, notes: () => book.open(0), goal: () => goal });

  const book = lessonBook(stage);
  const PAGE = ["bool", "logic", "if", "indent", "elif", "money", "branch"];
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
    get running() { return running; }, get days() { return scene.days; }, ready: true,
  };
}
