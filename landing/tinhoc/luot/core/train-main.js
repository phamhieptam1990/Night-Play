/* Bộ khung bài ga tàu: lật cảnh, khối mã, chạy bằng py.js, đóng khung theo màn. Bài chỉ đưa dữ liệu cảnh.
   startTrain({ key, levels, make: [hàm dựng cảnh], page: [id trang sổ], book(stage), openText, share?, goal? })
   Cảnh: { group, box, view, hots, tools, layout(), tick(dt, t), set(p, res), run(p, res, me) -> { ok, cap } | null, enter?() } */
import { createStage } from "./stage.js";
import { createPager } from "./pager.js";
import { nightMaterial } from "./mat.js";
import { $, el, say, hot } from "./ui.js";
import { createCode } from "./code.js";
import { run } from "./py.js";
import { setReduce, tickTweens } from "./kit-nha-may.js";
import { sfx, log, peak } from "../b19/sfx.js";

export const source = (lv, p) => lv.code(p).map((l) => (typeof l === "string" ? l : l.text).replace(/\{(\w+)\}/g, (m, k) => p[k])).join("\n");

export function startTrain(cfg) {
  const canvas = $("#gl");
  let stage;
  try { stage = createStage(canvas); } catch (e) {
    canvas.remove();
    say("Máy này không vẽ được 3D. Đọc bài bằng chữ nha.");
    const read = el("button", { type: "button", id: "read", "data-k": "read", text: "Đọc sổ tay" });
    read.onclick = cfg.openText;
    $("#top").append(read);
    return;
  }
  const LEVELS = cfg.levels, KEY = cfg.key, N = LEVELS.length;
  let save = { i: 0, p: {}, done: {} };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

  setReduce(stage.reduce);
  const mat = nightMaterial();
  const hotLayer = $("#hots"), bar = $("#bar"), codeEl = $("#code"), runb = $("#runb");
  const dare = cfg.dare?.(location.hash);
  let cur = dare ? N - 1 : Math.min(N - 1, save.i | 0), p, lv, pager, scene, job = 0, running = false, timer = 0, hots = [], acted = false, share;
  const scenes = new Map();

  const env = {
    scene: stage.scene, mat, reduce: stage.reduce, sfx, dare,
    p: () => p, lv: () => lv,
    unit: (x, y, z) => stage.unit(x, y, z), project: (x, y, z) => stage.project(x, y, z),
    change: (name, v) => { change(name, v); code.render(); },
    /* đổi tham số mà không tự chạy lại (cảnh tự diễn) */
    put(values) { unhint(); stop(); Object.assign(p, values); keep(); code.render(); },
    live: (me) => me === job,
    job: () => job,
    line: (i) => code.highlight(i),
    wait: (ms) => new Promise((r) => setTimeout(r, stage.reduce ? ms * 0.35 : ms)),
    say, play: () => { unhint(); play(); },
    stop: () => stop(),
    source: () => source(lv, p),
    exec: () => exec(),
    out(text) { code.vars(text ? `<span class="printed">${text}</span>` : ""); },
    done() { if (!save.done[cur]) { save.done[cur] = 1; persist(); sfx.done(); } pager.call(cur < N - 1); },
    reframe: () => reframe(false),
    hots: () => placeHots(),
  };
  const code = createCode({ cur: () => ({ lv, p }), change, fns: cfg.fns || ["insert", "remove", "append", "index"] });
  env.code = code;
  const keep = () => { save.p[cur] = p; persist(); };
  const exec = () => run(source(lv, p), { host: {} });
  const unhint = () => { acted = true; hots.forEach((h) => h.el.classList.remove("hint")); };

  /* đổi một chỗ trong mã: cảnh đổi ngay, lát sau máy chạy lại */
  function change(name, v) {
    p[name] = v;
    keep();
    unhint();
    stop();
    code.render();
    scene.set(p, exec());
    reframe(false);
    if (!lv.manual) timer = setTimeout(play, 500);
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
    scene.set(p, res);
    running = true;
    const r = await scene.run(p, res, me);
    if (me !== job) return;
    running = false;
    if (!r) return;
    env.out(r.out ?? (res.error ? `<b class="err">${res.error.split(":")[0]}</b>` : res.output.trim() ? "in ra: " + res.output.trim().split("\n").join(" · ") : ""));
    say(r.cap);
    reframe(false);
    if (r.ok) env.done();
  }

  function rect() {
    const top = $("#top").getBoundingClientRect(), side = innerWidth > innerHeight && top.width < innerWidth * 0.7;
    const low = bar.hidden ? innerHeight - 70 : bar.getBoundingClientRect().top - 4;
    if (side) return { x: top.right, y: 56, w: innerWidth - top.right, h: Math.max(100, low - 56) };
    const y = codeEl.getBoundingClientRect().bottom + 6;
    return { x: 0, y, w: innerWidth, h: Math.max(120, low - y) };
  }
  const tight = () => document.body.classList.toggle("tight",
    innerHeight > innerWidth && innerHeight < 700 && parseFloat(getComputedStyle(document.documentElement).fontSize) > 17);
  function reframe(snap) {
    if (document.body.classList.contains("so-on")) return;
    tight();
    scene.layout();
    const area = rect();
    stage.focus(area);
    stage.frame(scene.box, snap, 0, 1, scene.view);
  }

  function setLevel(i) {
    stop();
    lv = LEVELS[i];
    p = { ...lv.params, ...save.p[i] };
    if (dare && i === N - 1) Object.assign(p, dare);
    if (!scenes.has(i)) scenes.set(i, cfg.make[i](env));
    if (scene) scene.group.visible = false;
    scene = scenes.get(i);
    scene.group.visible = true;
    document.body.dataset.lv = lv.id;
    code.render();
    runb.hidden = !!lv.noRun;
    bar.replaceChildren();
    bar.hidden = !scene.tools;
    if (scene.tools) bar.append(scene.tools);
    scene.layout();
    scene.enter?.(p);
    scene.set(p, exec());
    placeHots();
  }
  /* dựng lại nút chạm khi cảnh đổi số toa */
  function placeHots() {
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
    say(i === N - 1 && dare && lv.dareIntro ? lv.dareIntro : lv.intro);
    reframe(quiet);
    document.documentElement.dataset.floor = i + 1;
  }

  const lamp = () => {
    mat.uniforms.uAmb.value.setRGB(...(dark.matches ? [0.6, 0.66, 0.82] : [0.76, 0.76, 0.76]));
    mat.uniforms.uSun.value.setRGB(...(dark.matches ? [0.42, 0.42, 0.46] : [0.48, 0.43, 0.3]));
  };
  const dark = matchMedia("(prefers-color-scheme: dark)");
  dark.addEventListener?.("change", lamp);
  lamp();

  stage.onTick((dt, t) => {
    if (document.body.classList.contains("so-on")) return;
    tickTweens(dt);
    scene.tick(dt, t);
    for (const h of hots) {
      const at = typeof h.at === "function" ? h.at() : h.at;
      const [px, py] = stage.project(...at), s = Math.max(46, h.size * stage.unit(...at));
      h.el.style.transform = `translate(${(px - s / 2).toFixed(1)}px,${(py - s / 2).toFixed(1)}px)`;
      h.el.style.width = h.el.style.height = s.toFixed(0) + "px";
    }
  });
  /* sổ tay dùng chung tween */
  stage.onTick((dt) => document.body.classList.contains("so-on") && tickTweens(dt));

  runb.onclick = env.play;
  const book = cfg.book(stage);
  share = cfg.share?.({ stage, bar, get scene() { return scene; }, play, reframe: () => reframe(true), notes: () => book.open(0),
    own: () => { location.hash = ""; }, goal: () => dare, p: () => p });
  env.share = () => share;
  pager = createPager({
    count: N, start: cur, titles: LEVELS.map((l) => l.title),
    onChange: show,
    onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => book.open(0),
    onSide: () => book.open(cfg.page[cur]),
  });
  book.from(() => cfg.page[cur]);
  addEventListener("resize", () => { reframe(true); placeHots(); });
  addEventListener("hashchange", () => location.reload());
  show(cur, true);
  stage.run(!document.hidden);
  window.__luot = {
    stats: stage.stats, stage, pager, book, save, snd: { log, peak }, get floor() { return cur + 1; }, get params() { return p; },
    get running() { return running; }, get train() { return scene.train?.values; }, ready: true,
  };
}
