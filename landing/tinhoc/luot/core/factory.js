/* Khung chạy của một bài "nhà máy" (nhiều trạm xếp ngang, lật dọc): sân khấu, nút chạm đè lên vật, sổ tay, lưu cảnh.
   runFactory({ key, makers, titles, pageIds, step, bay(mat, i), snd, hush, audio(), share(api), book(stage), print, light(mat) })
   Trạm: make(ctx) -> { title, intro, box(tall), hots, layout?(tall), enter(), leave?(), tick?(dt,t), demo, state } */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { createStage } from "./stage.js";
import { createPager } from "./pager.js";
import { nightMaterial } from "./mat.js";
import { openSheet } from "./sheet.js";
import { $, el, say, hot } from "./ui.js";
import { tickTweens, setReduce } from "./kit-nha-may.js";

const VIEW = { yaw: 0.07, pitch: 0.26, lift: 0.18 };

export function runFactory(cfg) {
  const canvas = $("#gl");
  let stage;
  try { stage = createStage(canvas); } catch (e) {
    canvas.remove();
    say("Máy này không vẽ được 3D. Đọc bản ghi nhé.");
    openSheet("Ghi lại", (body) => (body.innerHTML = cfg.print));
    return;
  }
  setReduce(stage.reduce);
  const mat = nightMaterial();
  cfg.light(mat);
  const KEY = "th-luot-" + cfg.key, STEP = cfg.step, N = cfg.makers.length, stations = [];
  let save = { i: 0, p: {}, done: {} };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const hotLayer = $("#hots"), bar = $("#bar"), cap = $("#cap"), nav = $("#nav");
  const dare = /^#t=(\w[\w.-]*)$/.exec(location.hash);
  let cur = dare ? N - 1 : Math.max(0, Math.min(N - 1, save.i | 0)), seen = Math.max(cur, Math.min(N - 1, save.seen | 0)), job = 0, pager;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3();

  function actions(list) {
    bar.textContent = "";
    bar.hidden = !list.length;
    if (!list.length) return;
    bar.append(el("div", { class: "acts" }, list.map((a) => {
      const b = el("button", { type: "button", class: "act", "data-k": a.key, text: a.text, on: { click: a.fn } });
      if (a.label) b.setAttribute("aria-label", a.label);
      return b;
    })));
    reframe(false);
  }
  function make(i) {
    if (stations[i]) return stations[i];
    const group = cfg.bay(mat, i), inner = new THREE.Group();
    group.add(inner);
    stage.scene.add(group);
    const hots = [];
    const ctx = {
      mat, group: inner, stage, snd: cfg.snd, say, save, persist, bar, reduce: stage.reduce, dare: dare?.[1],
      token() { const me = job; return () => me === job; },
      done() {
        if (!save.done[i]) { save.done[i] = 1; persist(); cfg.snd("win"); }
        pager?.call(true);
      },
      hint: (on) => hots.forEach((h) => !on && h.el.classList.remove("hint")),
      hot({ w = 1, h = w, at, ...o }) {
        const x = hot({ ...o, at, size: w });
        x.w = w; x.h = h;
        x.el.classList.add("wide");
        x.el.hidden = true;
        hotLayer.append(x.el);
        hots.push(x);
        return x;
      },
      /* điểm chạm trên màn -> toạ độ trong trạm, trên mặt phẳng z */
      world(cx, cy, z) {
        ndc.set((cx / canvas.clientWidth) * 2 - 1, 1 - (cy / canvas.clientHeight) * 2);
        ray.setFromCamera(ndc, stage.camera);
        plane.set(new THREE.Vector3(0, 0, 1), -z);
        ray.ray.intersectPlane(plane, hit);
        return [hit.x - i * STEP, hit.y, z];
      },
      actions: (list) => i === cur && actions(list),
      reframe: (snap) => i === cur && reframe(snap),
    };
    const st = cfg.makers[i](ctx);
    st.ctx = ctx;
    st.group = group;
    st.all = hots;
    return (stations[i] = st);
  }
  const shown = () => stations.forEach((s, i) => s && (s.group.visible = i <= seen && Math.abs(i - cur) <= 1));
  const tallNow = () => innerHeight > innerWidth * 1.1;

  /* ô còn trống giữa câu dẫn và thanh nút */
  function rect() {
    const line = parseFloat(getComputedStyle(cap).fontSize) * 1.25, short = innerHeight < 500;
    const y = cap.offsetTop + Math.max(cap.offsetHeight, short ? line : line * 2) + 4;
    let low = nav.getBoundingClientRect().top - 4, x = 0, w = innerWidth;
    if (!bar.hidden) {
      if (short) { x = 150; w = innerWidth - 300; }
      else low = bar.getBoundingClientRect().top - 4;
    }
    return { x, y, w, h: Math.max(130, low - y) };
  }
  function reframe(snap) {
    const s = stations[cur];
    if (!s) return;
    const tall = tallNow();
    s.layout?.(tall);
    const b = s.box(tall).slice();
    b[0] += cur * STEP; b[3] += cur * STEP;
    stage.focus(rect());
    stage.frame(b, snap, 0, 1, tall ? VIEW : { ...VIEW, pitch: 0.18 });
  }
  function show(i, quiet) {
    pager?.call(false);
    job++;
    stations[cur]?.leave?.();
    stations[cur]?.all.forEach((h) => (h.el.hidden = true));
    cfg.hush();
    cur = i;
    seen = Math.max(seen, i);
    for (const k of [i - 1, i, i + 1]) if (k >= 0 && k <= seen) make(k);
    make(i);
    shown();
    bar.hidden = true;
    bar.textContent = "";
    const s = stations[i];
    s.all.forEach((h) => { h.el.hidden = false; h.el.classList.remove("hint"); });
    say(s.intro);
    s.layout?.(tallNow());
    s.enter();
    reframe(quiet);
    /* câu dẫn đổi sau 90ms, lúc đó mới biết nó mấy dòng */
    setTimeout(() => reframe(false), 160);
    document.documentElement.dataset.floor = i + 1;
    save.i = i;
    save.seen = seen;
    persist();
  }

  stage.onTick((dt, t) => {
    tickTweens(dt);
    /* đứng yên rồi thì trạm bên cạnh chỉ còn nền, không ló đồ vào khung */
    const calm = stage.settled();
    stations.forEach((o, k) => { if (o) o.ctx.group.visible = k === cur || !calm; });
    const s = stations[cur];
    if (!s) return;
    s.tick?.(dt, t);
    const ox = cur * STEP;
    for (const h of s.all) {
      if (h.el.hidden) continue;
      const [x, y, z] = h.at, [px, py] = stage.project(x + ox, y, z), u = stage.unit(x + ox, y, z);
      const w = Math.max(46, h.w * u), hh = Math.max(46, h.h * u);
      h.el.style.transform = `translate(${(px - w / 2).toFixed(1)}px,${(py - hh / 2).toFixed(1)}px)`;
      h.el.style.width = w.toFixed(0) + "px";
      h.el.style.height = hh.toFixed(0) + "px";
    }
  });

  const share = cfg.share({
    bar, stage, VIEW, say,
    st: () => stations[N - 1],
    box: (b) => { const c = b.slice(); c[0] += cur * STEP; c[3] += cur * STEP; return c; },
    reframe: () => reframe(true),
    notes: () => book.open(0),
  });
  const book = cfg.book(stage);
  book.from(() => cfg.pageIds[cur]);
  pager = createPager({
    count: N, start: cur, titles: cfg.titles,
    onChange: show,
    onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => book.open(0),
    onSide: () => book.open(cfg.pageIds[cur]),
  });
  /* trạm cuối gọi ctx.share() để hiện ba nút gửi bạn */
  make(N - 1).ctx.share = share;
  if (N - 1 !== cur) stations[N - 1].group.visible = false;
  addEventListener("resize", () => !book.isOpen && reframe(true));
  addEventListener("hashchange", () => location.reload());
  show(cur, true);
  document.fonts?.ready.then(() => reframe(true));
  stage.run(!document.hidden);
  window.__luot = { audio: cfg.audio, stats: stage.stats, stage, pager, book, save, stations,
    get floor() { return cur; }, get st() { return stations[cur]; }, ready: true };
}
