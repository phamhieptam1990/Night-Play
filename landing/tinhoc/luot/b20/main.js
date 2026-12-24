/* Bài 20: tám luống việc trên cùng một khu vườn. Mã hiện ra chạy bằng py.js, robot làm đúng từng bước. */
import { createStage } from "../core/stage.js";
import { createPager } from "../core/pager.js";
import { nightMaterial } from "../core/mat.js";
import { label } from "../core/fx.js";
import { $, el, say, hot } from "../core/ui.js";
import { sfx } from "../core/sound.js";
import { run, outcome } from "./py.js";
import { LEVELS, CELLS, CELL_OK, source } from "./levels.js";
import { makeGarden, cellAt, sideX, BOX } from "./garden.js";
import { createCode } from "./code.js";
import { setupShare } from "./share.js";
import { lessonBook } from "./sotay.js";

const VIEW = { yaw: 0.1, pitch: 0.95, lift: 0.8 };
const LIGHT = {
  dawn: [[0.72, 0.62, 0.62], [0.45, 0.3, 0.22]], morning: [[0.68, 0.72, 0.76], [0.45, 0.42, 0.34]], noon: [[0.74, 0.76, 0.76], [0.46, 0.42, 0.3]],
  afternoon: [[0.74, 0.68, 0.6], [0.48, 0.4, 0.24]], sunset: [[0.74, 0.58, 0.54], [0.52, 0.3, 0.16]], evening: [[0.62, 0.58, 0.74], [0.42, 0.3, 0.3]],
};
const KEY = "th-luot-b20";
let save = { i: 0, p: {}, done: {} };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

const canvas = $("#gl");
let stage;
try { stage = createStage(canvas); } catch (e) {
  canvas.remove();
  say("Máy này không vẽ được 3D. Thử máy khác nha.");
}
if (stage) start();

function start() {
  const mat = nightMaterial();
  const garden = makeGarden(stage.scene, mat, stage.reduce);
  const N = LEVELS.length, hotLayer = $("#hots"), bar = $("#bar");
  /* sổ tay dời khối mã vào trang giấy: giữ tham chiếu, đừng tìm lại theo id */
  const codeEl = $("#code"), runb = $("#runb"), homeEl = $("#home");
  const challenge = /#t=g(-?\d+)\.(-?\d+)\.(-?\d+)\.(\d)$/.exec(location.hash);
  let cur = challenge ? N - 1 : Math.min(N - 1, save.i | 0), p, lv, pager, job = 0, timer = 0, booked = null, spin = 0, share;
  let goal = null;
  if (challenge) {
    const [a, b, s, f] = challenge.slice(1).map(Number), res = run(`for i in range(${a}, ${b}, ${s}):\n    toi(i)\n    trong()`);
    const cells = Object.keys(outcome(res).planted).map(Number).sort((x, y) => x - y);
    if (!res.error && cells.length && cells.every(CELL_OK)) goal = { cells, f: f % 4 };
  }

  /* nhãn nổi i = ..., nốt nhạc */
  const tags = new Map();
  let tag = null, tagK = 0;
  function float(text, x, z, y = 1.5) {
    if (tag) garden.group.remove(tag);
    if (!tags.has(text)) tags.set(text, label(text, { size: 0.55, color: "#0f2e2a", halo: "rgba(255,255,255,1)" }));
    tag = tags.get(text);
    tag.position.set(x, y, z);
    tagK = 1.3;
    garden.group.add(tag);
  }

  const code = createCode({ cur: () => ({ lv, p }), change: (name, v) => { p[name] = v; keep(); schedule(); } });
  const keep = () => { if (!booked) { save.p[cur] = p; persist(); } };
  const kindsOf = (i) => (i === N - 1 && goal ? LEVELS[i].garden().map((k, c) => (goal.cells.includes(c) ? "bud" : k)) : LEVELS[i].garden());

  function rect() {
    const top = $("#top").getBoundingClientRect(), side = innerWidth > innerHeight && top.width < innerWidth * 0.7;
    const low = bar.hidden || innerHeight < 500 ? innerHeight - 70 : bar.getBoundingClientRect().top - 4;
    if (side) return { x: top.right, y: 56, w: innerWidth - top.right, h: low - 56 };
    const y = codeEl.getBoundingClientRect().bottom + 4;
    return { x: 0, y, w: innerWidth, h: Math.max(130, low - y) };
  }
  let bookPane = null;
  const tallCols = () => (innerHeight >= 700 && innerHeight / innerWidth >= 1.7 ? 3 : 4);
  function layout(c) {
    if (!garden.layout(c)) return;
    if (tag) garden.group.remove(tag);
    cellHots.forEach((h, i) => { const [x, z] = cellAt(i); h.at.splice(0, 3, x, 0.3, z); });
  }
  /* màn thấp mà chữ to: gộp nút, thu dòng mã (xem b20.css, share.js) */
  const tight = () => document.body.classList.toggle("tight",
    innerHeight > innerWidth && innerHeight < 700 && parseFloat(getComputedStyle(document.documentElement).fontSize) > 17);
  tight();
  function reframe(snap) {
    tight();
    layout(bookPane ? 4 : tallCols());
    stage.focus(bookPane || rect());
    stage.frame(BOX, snap, 0, 1, VIEW);
  }

  const cellHots = Array.from({ length: CELLS }, (_, i) => {
    const [x, z] = cellAt(i);
    const h = hot({ label: `Cây ở ô ${i}, chạm để tưới`, at: [x, 0.3, z], size: 0.6, key: "cell" + i, tap: () => byHand(i) });
    hotLayer.append(h.el);
    return h;
  });
  /* cảnh mở màn: mỗi lần chạm viết thêm một dòng */
  function byHand(i) {
    if (cur !== 0 || p.loop || garden.state(i).water) return;
    job++;
    garden.robot.go(...cellAt(i));
    garden.water(i, 1);
    sfx.tick();
    p.k++;
    keep();
    code.render();
    lineCount();
    cellHots.forEach((h) => h.el.classList.remove("hint"));
    say(lv.judge(null, p).cap);
    if (p.k >= 3) fold.hidden = false;
    reframe(false);
  }
  function lineCount() {
    /* tay viết từng dòng: chỉ giữ 4 dòng cuối cho khỏi che vườn */
    const all = [...codeEl.querySelector("#lines").children];
    all.slice(0, -4).forEach((r) => (r.hidden = true));
    code.vars(cur === 0 && !p.loop && p.k ? `đã viết ${p.k} dòng` : "");
  }
  const fold = el("button", { type: "button", id: "fold", "data-k": "fold", text: "Gom lại bằng for" });
  fold.onclick = () => {
    p.loop = 1;
    fold.hidden = true;
    keep();
    sfx.win();
    code.render();
    reframe(false);
    play();
  };
  $("#runrow").append(fold);
  runb.onclick = () => play();

  function schedule() {
    job++;
    clearTimeout(timer);
    timer = setTimeout(play, 550);
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, stage.reduce ? ms * 0.35 : ms));
  /* chạy mã (mặc định là mã đang hiện); trả kết quả nhìn thấy, hoặc null nếu bị ngắt giữa chừng */
  async function play(src, quiet) {
    clearTimeout(timer);
    const me = ++job, custom = typeof src === "string";
    const res = run(custom ? src : source(lv, p)), out = [], vars = {};
    let at = null;
    garden.reset();
    code.highlight(-1);
    const paint = () => {
      const v = Object.entries(vars).map(([k, x]) => `${k} = ${x}`).join("   ");
      const fruit = "S" in vars ? ` <b>${"●".repeat(Math.min(21, vars.S))}</b>` : "";
      code.vars(v + fruit + (out.length ? `   <span class="printed">in ra: ${out.join("")}</span>` : ""));
    };
    paint();
    await wait(250);
    for (const s of res.trace) {
      if (me !== job) return null;
      code.highlight(s.line);
      Object.assign(vars, s.vars);
      const a = s.act;
      let ms = 150;
      if (a?.name === "toi") {
        at = a.args[0];
        const inside = CELL_OK(at), [x, z] = inside ? cellAt(at) : [at < 0 ? -sideX() : sideX(), 1.3];
        const splash = !inside || garden.kind(at) === "pond";
        garden.robot.go(x, z, { wet: splash });
        if ("i" in vars) float(`i = ${vars.i}`, x, z);
        sfx.tick();
        ms = 360;
        if (splash) {
          await wait(330);
          if (me !== job) return null;
          garden.spray(x - 0.3, z, 30, 3, 2.2);
          sfx.off();
          ms = 650;
        }
      } else if (a?.name === "tuoi") {
        const l = a.args.length ? a.args[0] : 1;
        if (CELL_OK(at) && garden.kind(at) !== "pond") garden.water(at, l);
        if (lv.title.startsWith("Ủa") && CELL_OK(at)) float(`${l} lít`, ...cellAt(at));
        ms = 300;
      } else if (a?.name === "trong") { if (CELL_OK(at)) garden.plant(at); sfx.tick(); ms = 220; }
      else if (a?.name === "hat") { float("♪ la", ...cellAt(CELL_OK(at) ? at : 0), 1.9); sfx.meow(); ms = 450; }
      else if (a?.name === "print") { out.push(a.args.join(" ") + (a.end === "\n" ? " " : a.end)); ms = 300; }
      else if (a?.name === "assign" && a.args[0] === "S" && at !== null && s.vars.i === at) { garden.pick(at, at); ms = 320; }
      paint();
      await wait(ms);
    }
    if (me !== job) return null;
    code.highlight(-1);
    const o = outcome(res);
    if (!quiet) finish(o, res.error);
    return o;
  }
  function finish(o, error) {
    if (error) { say(error.startsWith("ValueError") ? "ValueError: bước không được là 0." : error); return; }
    let r = lv.judge(o, p);
    if (cur === N - 1 && goal && !booked) {
      const got = Object.keys(o.planted).map(Number).sort((x, y) => x - y);
      const ok = got.join() === goal.cells.join();
      r = { ok, cap: ok ? "Trúng y vườn của bạn! Đỉnh." : "Chưa khớp vườn bạn. Đổi số tiếp." };
    }
    say(r.cap);
    if (!r.ok) return;
    garden.robot.cheer();
    if (booked) return;
    if (!save.done[cur]) { save.done[cur] = 1; persist(); sfx.win(); }
    pager.call(true);
  }

  function setLevel(i) {
    job++;
    clearTimeout(timer);
    lv = LEVELS[i];
    p = { ...lv.params, ...save.p[i] };
    if (tag) garden.group.remove(tag);
    document.body.className = document.body.className.replace(/sky-\w+/, "sky-" + lv.sky);
    mat.uniforms.uAmb.value.setRGB(...LIGHT[lv.sky][0]);
    mat.uniforms.uSun.value.setRGB(...LIGHT[lv.sky][1]);
    garden.set(kindsOf(i));
    garden.color(p.f | 0);
    garden.robot.home();
    if (i === 0 && !p.loop) for (let c = 0; c < p.k; c++) garden.water(c, 1);
    code.highlight(-1);
    code.render();
    code.vars("");
    fold.hidden = !(i === 0 && !p.loop && p.k >= 3);
    runb.hidden = i === 0 && !p.loop;
    if (i === 0) lineCount();
    cellHots.forEach((h, c) => { h.el.hidden = i !== 0 || !!p.loop; h.el.classList.toggle("hint", i === 0 && !p.k && c === 5); });
    bar.hidden = i !== N - 1 || !!booked;
  }
  function show(i, quiet) {
    cur = i;
    save.i = i;
    persist();
    pager?.call(false);
    setLevel(i);
    say(i === N - 1 && goal ? "Vườn bạn đố: chỉnh range cho khớp." : lv.intro);
    spin = quiet || stage.reduce ? 0 : 0.7;
    reframe(quiet);
    document.documentElement.dataset.floor = i + 1;
  }

  stage.onTick((dt, t) => {
    spin *= Math.exp(-dt * 6);
    garden.group.rotation.y = spin;
    garden.tick(dt, t);
    if (tag && tagK > 0) {
      tagK -= dt * 0.7;
      tag.material.opacity = Math.min(1, tagK * 2);
      tag.visible = tagK > 0;
    }
    for (const h of cellHots) {
      if (h.el.hidden) continue;
      const [px, py] = stage.project(...h.at), s = Math.max(46, h.size * stage.unit(...h.at));
      h.el.style.transform = `translate(${(px - s / 2).toFixed(1)}px,${(py - s / 2).toFixed(1)}px)`;
      h.el.style.width = h.el.style.height = s.toFixed(0) + "px";
    }
  });

  share = setupShare({ stage, bar, garden, BOX, VIEW, get p() { return p; }, goal: () => goal, keep, reframe: () => reframe(true), layout, play, say,
    notes: () => book.open(0) });

  /* sổ tay mượn khu vườn và khối mã */
  const book = lessonBook({
    show(page, pane) {
      booked ||= { i: cur };
      bookPane = pane;
      const i = page.floor ?? booked.i;
      setLevel(i);
      cur = i;
      if (page.params) { Object.assign(p, page.params); code.render(); garden.set(kindsOf(i)); }
      cellHots.forEach((h) => (h.el.hidden = true));
      runb.hidden = false;
      fold.hidden = true;
      reframe(true);
    },
    hide() {
      const back = booked.i;
      booked = null;
      bookPane = null;
      homeEl.append(codeEl);
      show(back, true);
    },
    live: () => codeEl,
    play,
    setCode: (src) => code.show(src),
    reset: () => { job++; garden.reset(); },
    step: (i) => { garden.robot.go(...cellAt(i)); garden.water(i, 1); sfx.tick(); },
  });

  pager = createPager({
    count: N, start: cur, titles: LEVELS.map((l) => l.title),
    onChange: show,
    onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => book.open(0),
    onSide: () => book.open(cur + 1),
  });
  book.from(() => cur + 1);
  addEventListener("resize", () => !booked && reframe(true));
  addEventListener("hashchange", () => location.reload());
  show(cur, true);
  stage.run(!document.hidden);
  window.__luot = {
    get cols() { return tallCols(); }, stats: stage.stats, stage, pager, garden, book, save, get floor() { return cur; }, get params() { return p; }, get running() { return job; },
    ready: true,
  };
}
