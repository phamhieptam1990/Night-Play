/* Bài 17: kho giỏ. Bảy cảnh; mã hiện ra chạy bằng py.js, vật trong cảnh làm đúng theo vết chạy. */
import { createStage } from "../core/stage.js";
import { createPager } from "../core/pager.js";
import { nightMaterial } from "../core/mat.js";
import { $, el, say, hot } from "../core/ui.js";
import { createCode } from "../core/code.js";
import { run } from "../core/py.js";
import { sfx, log, peak } from "../b19/sfx.js";
import { LEVELS, HOST, source, view } from "./levels.js";
import { varScene, calcScene } from "./sc-var.js";
import { swapScene } from "./sc-swap.js";
import { nameScene } from "./sc-name.js";
import { timeScene } from "./sc-time.js";
import { opsScene } from "./sc-ops.js";
import { cardScene } from "./sc-card.js";
import { setupShare } from "./share.js";
import { openText } from "./sotay.js";
import { lessonBook } from "./so/index.js";

const MAKE = [varScene, calcScene, swapScene, nameScene, timeScene, opsScene, cardScene];
const LIGHT = {
  sunny: [[0.76, 0.76, 0.76], [0.48, 0.43, 0.3]], morning: [[0.72, 0.74, 0.77], [0.46, 0.43, 0.34]],
  cloudy: [[0.72, 0.75, 0.8], [0.34, 0.34, 0.34]], evening: [[0.66, 0.6, 0.72], [0.48, 0.34, 0.24]],
};
const PAGE = ["var", "assign", "swap", "name", "divmod", "ops", "var"];
const KEY = "th-luot-b17";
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
  const dare = /#t=c(\d\d)$/.exec(location.hash);
  const goal = dare && LEVELS[N - 1].ctl.tuoi.options.includes(+dare[1]) ? +dare[1] : 0;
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
  };
  const code = createCode({ cur: () => ({ lv, p }), change });
  const keep = () => { save.p[cur] = p; persist(); };
  const exec = () => run(source(lv, p), { host: HOST });
  const unhint = () => { acted = true; hots.forEach((h) => h.el.classList.remove("hint")); };

  /* đổi một chỗ trong mã: cảnh đổi ngay, lát sau máy chạy lại (treo bảng tên và làm thẻ thì chờ bấm chạy) */
  function change(name, v) {
    p[name] = v;
    keep();
    unhint();
    stop();
    if (lv.id === "name" || lv.id === "card") {
      if (lv.id === "card") bar.hidden = true;
      scene.set(p, exec());
      say(lv.id === "card" ? "Đổi rồi. Bấm chạy để in thẻ." : p.name ? `Bấm Treo để thử tên ${p.name}.` : lv.intro);
      return reframe(false);
    }
    timer = setTimeout(play, lv.id === "var" ? 150 : 700);
    if (name === "way") sfx.swap();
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
    if (lv.id === "name" && !p.name) return void say("Chạm khối chữ để ghép tên đã.");
    const me = job, res = exec();
    if (res.error && !lv.errors) return void say(res.error);
    running = true;
    const r = await scene.run(p, res, me);
    if (me !== job || !r) return;
    running = false;
    const out = res.output.trim().split("\n").filter(Boolean).join(" · ");
    code.vars(res.error ? `<span class="printed err">${res.error.split(":")[0]}</span>` : out ? `<span class="printed">in ra: ${out}</span>` : "");
    say(r.cap);
    if (lv.id === "card") showShare();
    /* khối mã vừa cao thêm một dòng: đóng khung lại kẻo cảnh chui xuống dưới */
    reframe(false);
    if (!r.ok) return;
    scene.robot.cheer();
    if (!save.done[cur]) { save.done[cur] = 1; persist(); sfx.done(); }
    pager.call(true);
  }
  function showShare() {
    bar.replaceChildren();
    share.fill();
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
    if (lv.id === "card" && goal) p.tuoi = goal;
    if (!scenes.has(i)) scenes.set(i, MAKE[i](env));
    if (scene) scene.group.visible = false;
    scene = scenes.get(i);
    scene.group.visible = true;
    document.body.className = document.body.className.replace(/sky-\w+/, "sky-" + lv.sky);
    for (const c of ["name", "card"]) document.body.classList.toggle("lv-" + c, lv.id === c);
    mat.uniforms.uAmb.value.setRGB(...LIGHT[lv.sky][0]);
    mat.uniforms.uSun.value.setRGB(...LIGHT[lv.sky][1]);
    code.render();
    runb.textContent = lv.id === "name" ? "Treo" : "▶";
    runb.setAttribute("aria-label", lv.id === "name" ? "Treo bảng tên lên giỏ" : "Chạy mã");
    bar.replaceChildren();
    bar.hidden = !scene.tools;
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
    say(i === N - 1 && goal ? `Đố: ${goal} tuổi là bao nhiêu giây?` : lv.intro);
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

  runb.onclick = () => { unhint(); play(); };
  const book = lessonBook(stage);
  share = setupShare({ stage, bar, get scene() { return scene; }, play, reframe: () => reframe(true), notes: () => book.open(0),
    own: () => { location.hash = ""; }, goal: () => goal });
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
