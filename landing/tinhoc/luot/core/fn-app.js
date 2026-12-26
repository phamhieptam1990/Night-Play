/* Khung chạy một bài của xưởng máy hàm: cảnh, mã Python (chạy bằng py.js), chip đáy, sổ tay.
   levels: { id, title, sky, intro, params, ctl, code(p), src?(p), auto?, run?: [chữ nút, nhãn đọc], changed?(p) }
   cảnh: { group, box, view, hots, tools?, set(p, res), run(p, res, me) -> { ok, cap, out? } | null, tick } */
import { createStage } from "./stage.js";
import { createPager } from "./pager.js";
import { nightMaterial } from "./mat.js";
import { $, el, say, hot } from "./ui.js";
import { createCode } from "./code.js";
import { run } from "./py.js";
import { sfx } from "./sound.js";
import { setReduce, tickTweens } from "./kit-nha-may.js";

const LIGHT = {
  sunny: [[0.76, 0.76, 0.76], [0.48, 0.43, 0.3]], morning: [[0.72, 0.74, 0.77], [0.46, 0.43, 0.34]],
  cloudy: [[0.72, 0.75, 0.8], [0.34, 0.34, 0.34]], evening: [[0.68, 0.64, 0.74], [0.48, 0.36, 0.26]],
};
export const sourceOf = (lv, p) => (lv.src ? lv.src(p) : lv.code(p).map((l) => (typeof l === "string" ? l : l.text)).join("\n"))
  .replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m));

export function startFnLesson({ id, levels, makes, pageOf, book: makeBook, openText, fns = [], share: makeShare, dare }) {
  const KEY = "th-luot-" + id;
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
    return;
  }
  setReduce(stage.reduce);
  const mat = nightMaterial(), N = levels.length;
  const hotLayer = $("#hots"), bar = $("#bar"), codeEl = $("#code"), runb = $("#runb");
  let cur = dare ? dare.level : Math.min(N - 1, save.i | 0), p, lv, pager, scene, job = 0, running = false, timer = 0, share, hots = [], acted = false;
  const scenes = new Map();
  const env = {
    scene: stage.scene, mat, reduce: stage.reduce, sfx, say, dare,
    p: () => p, lv: () => lv,
    change: (name, v) => change(name, v),
    live: (me) => me === job,
    line: (i) => code.highlight(i),
    wait: (ms) => new Promise((r) => setTimeout(r, stage.reduce ? ms * 0.35 : ms)),
    play: () => { unhint(); play(); },
    exec: () => exec(),
    done: () => finish(),
    refit: () => reframe(false),
  };
  const code = createCode({ cur: () => ({ lv, p }), change, fns });
  env.code = code;
  const keep = () => { save.p[cur] = p; persist(); };
  const exec = () => run(sourceOf(lv, p), { host: {} });
  const unhint = () => { acted = true; hots.forEach((h) => h.el.classList.remove("hint")); };

  function stop() {
    job++;
    running = false;
    clearTimeout(timer);
    code.highlight(-1);
    code.vars("");
  }
  /* đổi một chỗ trong mã (chip trong mã hoặc thanh đáy): cảnh đổi ngay; cảnh tự chạy thì chạy lại liền */
  function change(name, v) {
    p[name] = v;
    keep();
    unhint();
    stop();
    code.render();
    scene.set(p, exec());
    if (lv.auto) timer = setTimeout(play, 450);
    else say(lv.changed?.(p) ?? lv.intro);
    reframe(false);
  }
  function finish() {
    if (!save.done[cur]) { save.done[cur] = 1; persist(); sfx.win(); }
    pager.call(cur < N - 1);
  }
  async function play() {
    stop();
    const me = job, res = exec();
    running = true;
    const r = await scene.run(p, res, me);
    if (me !== job) return;
    running = false;
    if (!r) return;
    const printed = res.output.trim().split("\n").join(" · ");
    const out = r.out ?? (res.error ? `<span class="err">${res.error.split(":")[0]}</span>` : printed && "in ra: " + printed);
    code.vars(out ? `<span class="printed">${out}</span>` : "");
    say(r.cap);
    if (r.share && share) { bar.replaceChildren(...(scene.tools ? [scene.tools] : []), share.fill()); bar.hidden = false; }
    reframe(false);
    if (r.ok) finish();
  }
  function rect() {
    const top = $("#top").getBoundingClientRect(), side = innerWidth > innerHeight && top.width < innerWidth * 0.7;
    const low = bar.hidden || innerHeight < 500 ? innerHeight - 70 : bar.getBoundingClientRect().top - 4;
    const b = bar.getBoundingClientRect();
    const right = !bar.hidden && innerHeight < 500 && b.left > innerWidth / 2 ? innerWidth - b.left + 4 : 0;
    if (side) return { x: top.right, y: 56, w: innerWidth - top.right - right, h: low - 56 };
    const y = codeEl.getBoundingClientRect().bottom + 6;
    return { x: 0, y, w: innerWidth, h: Math.max(130, low - y) };
  }
  function reframe(snap) {
    if (document.body.classList.contains("so-on")) return;
    const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
    document.body.classList.toggle("tight", innerHeight > innerWidth && innerHeight < 700 && fs > 17);
    stage.focus(rect());
    stage.frame(scene.box, snap, 0, 1, scene.view);
  }
  function setLevel(i) {
    stop();
    lv = levels[i];
    p = { ...lv.params, ...save.p[i], ...(dare && dare.level === i ? dare.params : {}) };
    if (!scenes.has(i)) scenes.set(i, makes[i](env));
    if (scene) scene.group.visible = false;
    scene = scenes.get(i);
    scene.group.visible = true;
    document.body.className = document.body.className.replace(/sky-\w+/, "sky-" + lv.sky);
    for (const l of levels) document.body.classList.toggle("lv-" + l.id, lv.id === l.id);
    mat.uniforms.uAmb.value.setRGB(...LIGHT[lv.sky][0]);
    mat.uniforms.uSun.value.setRGB(...LIGHT[lv.sky][1]);
    code.render();
    const [mark, what] = lv.run || ["▶", "Chạy mã"];
    runb.textContent = mark;
    runb.setAttribute("aria-label", what);
    bar.replaceChildren();
    bar.hidden = !scene.tools;
    if (scene.tools) bar.append(scene.tools);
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
    say(dare && dare.level === i ? dare.cap : lv.intro);
    reframe(quiet);
    document.documentElement.dataset.floor = i + 1;
  }
  stage.onTick((dt, t) => {
    if (document.body.classList.contains("so-on")) return;
    tickTweens(dt);
    scene.tick(dt, t);
    for (const h of hots) {
      const [px, py] = stage.project(...h.at), s = Math.max(46, h.size * stage.unit(...h.at));
      h.el.style.transform = `translate(${(px - s / 2).toFixed(1)}px,${(py - s / 2).toFixed(1)}px)`;
      h.el.style.width = h.el.style.height = s.toFixed(0) + "px";
    }
  });
  runb.onclick = env.play;
  const book = makeBook(stage);
  share = makeShare?.({ stage, env, bar, get scene() { return scene; }, play, reframe: () => reframe(true), notes: () => book.open(0) });
  pager = createPager({
    count: N, start: cur, titles: levels.map((l) => l.title), onChange: show, onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => book.open(0), onSide: () => book.open(pageOf[cur]),
  });
  book.from(() => pageOf[cur]);
  addEventListener("resize", () => reframe(true));
  addEventListener("hashchange", () => location.reload());
  show(cur, true);
  stage.run(!document.hidden);
  window.__luot = {
    stats: stage.stats, stage, pager, book, save, get floor() { return cur + 1; }, get params() { return p; },
    get running() { return running; }, ready: true,
  };
}
