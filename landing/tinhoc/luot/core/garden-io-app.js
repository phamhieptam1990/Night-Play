/* Khung chạy chung của bài 16 và 18 (vườn robot vào ra): sân khấu, lật cảnh, khối mã, thanh đáy, sổ tay, chia sẻ.
   Bài đưa: levels, make (mỗi cảnh một hàm (env) => cảnh), pageOf, lessonBook, openText, share, host.
   level: { id, title, sky, params, ctl, code(p), intro, auto?, norun?, ask?(p), inputs?(p),
            note?(p): mã không phải Python: không chạy, dòng dưới khung mã ghi câu này }.
   Cảnh: { group, box, view, hots, tools?, set(p, res), enter?(), run?(p, res, me) -> {ok, cap, out?}, layout?(vùng), card?, tick, robot } */
import { createStage } from "./stage.js";
import { createPager } from "./pager.js";
import { nightMaterial } from "./mat.js";
import { $, el, say, hot } from "./ui.js";
import { createCode } from "./code.js";
import { run } from "./py.js";
import { sfx, log, peak } from "../b19/sfx.js";
import { setupShare } from "./garden-io-share.js";

const LIGHT = {
  sunny: [[0.76, 0.76, 0.76], [0.48, 0.43, 0.3]], morning: [[0.72, 0.74, 0.77], [0.46, 0.43, 0.34]],
  cloudy: [[0.72, 0.75, 0.8], [0.34, 0.34, 0.34]], evening: [[0.66, 0.6, 0.72], [0.48, 0.34, 0.24]],
};

export function createIoApp(app) {
  const canvas = $("#gl");
  let stage;
  try { stage = createStage(canvas); } catch (e) {
    canvas.remove();
    say("Máy này không vẽ được 3D. Đọc bài bằng chữ nha.");
    const read = el("button", { type: "button", id: "read", "data-k": "read", text: "Đọc sổ tay" });
    read.onclick = app.openText;
    $("#top").append(read);
  }
  if (stage) start(app, stage);
}

function start(app, stage) {
  const LEVELS = app.levels, N = LEVELS.length, KEY = "th-luot-" + app.id;
  let save = { i: 0, p: {}, done: {} };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const mat = nightMaterial();
  const hotLayer = $("#hots"), bar = $("#bar"), codeEl = $("#code"), runb = $("#runb");
  const dare = () => location.hash === "#t=" + app.dare;
  let cur = dare() ? N - 1 : Math.min(N - 1, save.i | 0), p, lv, pager, scene, job = 0, share, hots = [], acted = false, timer = 0, running = false;
  const scenes = new Map();

  function stop() {
    job++;
    running = false;
    clearTimeout(timer);
    code.highlight(-1);
    code.vars("");
  }
  const env = {
    scene: stage.scene, mat, reduce: stage.reduce, sfx, say,
    p: () => p, lv: () => lv, unit: (x, y, z) => stage.unit(x, y, z),
    change: (name, v) => { change(name, v); code.render(); },
    live: (me) => me === job,
    /* cảnh tự làm việc theo tay người chơi (không qua nút chạy) */
    begin: () => { unhint(); stop(); return job; },
    job: () => job,
    line: (i) => code.highlight(i),
    wait: (ms) => new Promise((r) => setTimeout(r, stage.reduce ? ms * 0.35 : ms)),
    done: (r) => finish(r),
    play: () => { unhint(); play(); },
    reframe: () => reframe(false),
    save: () => persist(),
  };
  const code = createCode({ cur: () => ({ lv, p }), change });
  const keep = () => { save.p[cur] = p; persist(); };
  const source = () => lv.code(p).map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => p[k]) : l.text)).join("\n");
  env.source = source;
  const exec = () => (lv.ask?.(p) || lv.note?.(p) ? null : run(source(), { host: app.host || {}, inputs: lv.inputs?.(p) || [] }));
  const unhint = () => { acted = true; hots.forEach((h) => h.el.classList.remove("hint")); };

  /* đổi một chỗ trong mã: cảnh đổi ngay; cảnh tự chạy (auto) thì lát sau máy chạy lại */
  function change(name, v) {
    p[name] = v;
    keep();
    unhint();
    stop();
    share.hide();
    scene.set(p, exec());
    if (lv.auto) timer = setTimeout(play, 500);
    else say(lv.ready || "Đổi rồi. Bấm chạy để xem.");
    reframe(false);
  }
  async function play() {
    stop();
    share.hide();
    const me = job, res = exec();
    running = true;
    const r = await scene.run?.(p, res, me);
    if (me !== job || !r) return;
    const note = lv.note?.(p), out = r.out ?? res?.output.trim().split("\n").filter(Boolean).join(" · ");
    const bad = res?.error?.split(":")[0];
    const line = note ? esc(note) : out ? `in ra: ${esc(out)}` : "";
    code.vars(bad ? `<span class="printed err">${bad}</span>` : line ? `<span class="printed">${line}</span>` : "");
    finish(r);
  }
  function finish(r) {
    running = false;
    say(r.cap);
    if (r.ok && scene.card) share.show();
    reframe(false);
    if (!r.ok) return;
    scene.robot.cheer();
    if (!save.done[cur]) { save.done[cur] = 1; persist(); sfx.done(); }
    if (cur < N - 1) pager.call(true);
  }

  function rect() {
    const top = $("#top").getBoundingClientRect(), side = innerWidth > innerHeight && top.width < innerWidth * 0.7;
    const low = bar.hidden || innerHeight < 500 ? innerHeight - 70 : bar.getBoundingClientRect().top - 4;
    /* điện thoại ngang: thanh nút đứng ở mép phải, cảnh nhường chỗ */
    const b = bar.getBoundingClientRect();
    const right = !bar.hidden && innerHeight < 500 && b.left > innerWidth / 2 ? innerWidth - b.left + 4 : 0;
    if (side) return { x: top.right, y: 56, w: innerWidth - top.right - right, h: low - 56 };
    const y = (codeEl.hidden ? $("#cap").getBoundingClientRect().bottom : codeEl.getBoundingClientRect().bottom) + 6;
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

  function setLevel(i) {
    stop();
    lv = LEVELS[i];
    p = { ...lv.params, ...save.p[i] };
    if (!scenes.has(i)) scenes.set(i, app.make[i](env));
    if (scene) scene.group.visible = false;
    scene = scenes.get(i);
    scene.group.visible = true;
    document.body.className = document.body.className.replace(/sky-\w+/, "sky-" + lv.sky).replace(/ ?lv-\w+/g, "") + " lv-" + lv.id;
    mat.uniforms.uAmb.value.setRGB(...LIGHT[lv.sky][0]);
    mat.uniforms.uSun.value.setRGB(...LIGHT[lv.sky][1]);
    codeEl.hidden = !lv.code(p).length;
    code.render();
    runb.hidden = !!lv.norun;
    share.hide();
    bar.replaceChildren();
    bar.hidden = !scene.tools;
    if (scene.tools) bar.append(scene.tools);
    scene.enter?.(p);
    scene.set(p, exec());
    hots = (scene.hots || []).map((h) => Object.assign(hot(h), { world: h }));
    if (acted) hots.forEach((h) => h.el.classList.remove("hint"));
    hotLayer.replaceChildren(...hots.map((h) => h.el));
  }
  function show(i, quiet) {
    cur = i;
    save.i = i;
    persist();
    pager?.call(!!save.done[i] && i < N - 1);
    setLevel(i);
    say(i === N - 1 && dare() ? app.dareIntro : lv.intro);
    reframe(quiet);
    /* cảnh cho thấy kết quả ngay khi bước vào */
    if (lv.autostart) timer = setTimeout(play, 700);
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

  runb.onclick = () => env.play();
  const book = app.lessonBook(stage);
  share = setupShare({ stage, bar, app, get scene() { return scene; }, play, reframe: () => reframe(true), notes: () => book.open(0) });
  pager = createPager({
    count: N, start: cur, titles: LEVELS.map((l) => l.title),
    onChange: show,
    onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => book.open(0),
    onSide: () => book.open(app.pageOf[cur]),
  });
  book.from(() => app.pageOf[cur]);
  addEventListener("resize", () => reframe(true));
  addEventListener("hashchange", () => location.reload());
  show(cur, true);
  document.fonts?.ready.then(() => reframe(true));
  stage.run(!document.hidden);
  window.__luot = {
    stats: stage.stats, stage, pager, book, save, snd: { log, peak }, get floor() { return cur + 1; }, get params() { return p; },
    get running() { return running; }, get scene() { return scene; }, ready: true,
  };
}
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
