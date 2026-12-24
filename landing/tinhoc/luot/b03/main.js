/* Bài 3: một nhà máy lớn dần, mỗi trạm một chuyện. Vuốt đi lúc nào cũng được. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { createStage } from "../core/stage.js";
import { createPager } from "../core/pager.js";
import { nightMaterial } from "../core/mat.js";
import { $, say, hot, announce } from "../core/ui.js";
import { play as snd, hush, audioState } from "./audio.js";
import { tickTweens, setReduce } from "../core/kit-nha-may.js";
import { bay, STEP } from "./world.js";
import { station1 } from "./st1.js";
import { station2 } from "./st2.js";
import { station3 } from "./st3.js";
import { station4 } from "./st4.js";
import { station5 } from "./st5.js";
import { station6 } from "./st6.js";
import { station7 } from "./st7.js";
import { station8 } from "./st8.js";
import { setupShare } from "./share.js";
import { lessonBook } from "./sotay.js";
import { newBook } from "./so/index.js";

const MAKE = [station1, station2, station3, station4, station5, station6, station7, station8];
const TITLES = ["Hai với hai", "Bốn máy", "Số nguyên, số thực", "Chém chữ", "Mã ASCII", "Đèn bit", "Gửi tin", "Thẻ của em"];
/* sổ mới: cảnh đang đứng -> trang */
const PAGE = ["type", "groups", "num", "chars", "ascii", "bits", "unicode", "card"];
const VIEW = { yaw: 0.07, pitch: 0.3, lift: 0.18 };
const KEY = "th-luot-b03";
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
  setReduce(stage.reduce);
  const mat = nightMaterial();
  mat.uniforms.uAmb.value.setRGB(0.66, 0.7, 0.72);
  mat.uniforms.uSun.value.setRGB(0.46, 0.4, 0.3);
  const hotLayer = $("#hots"), bar = $("#bar"), namef = $("#namef"), cap = $("#cap"), nav = $("#nav");
  const N = MAKE.length, stations = [];
  const dare = /^#t=m([\d.]+)$/.exec(location.hash);
  let cur = dare ? N - 1 : Math.max(0, Math.min(N - 1, save.i | 0)), seen = Math.max(cur, save.seen | 0), job = 0, pager, booked = null, pane = null, spin = 0;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3();

  function make(i) {
    if (stations[i]) return stations[i];
    const group = bay(mat, i), inner = new THREE.Group();
    group.add(inner);
    stage.scene.add(group);
    const hots = [];
    let st = null;
    const ctx = {
      mat, group: inner, stage, snd, say, save, persist, bar, namef, reduce: stage.reduce, dare: dare?.[1],
      token() { const me = job; return () => me === job; },
      done() {
        if (booked !== null) return;
        if (!save.done[i]) { save.done[i] = 1; persist(); snd("win"); }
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
      world(cx, cy, z) {
        ndc.set((cx / canvas.clientWidth) * 2 - 1, 1 - (cy / canvas.clientHeight) * 2);
        ray.setFromCamera(ndc, stage.camera);
        plane.set(new THREE.Vector3(0, 0, 1), -z);
        ray.ray.intersectPlane(plane, hit);
        return [hit.x - i * STEP, hit.y, z];
      },
      reframe: (snap) => reframe(snap),
      share: () => share(),
      portrait: () => innerHeight > innerWidth,
    };
    st = MAKE[i](ctx);
    st.ctx = ctx;
    st.group = group;
    st.all = hots;
    return (stations[i] = st);
  }
  const share = setupShare({
    bar, stage, VIEW, say,
    st: () => stations[N - 1],
    box: (b) => { const c = b.slice(); c[0] += cur * STEP; c[3] += cur * STEP; return c; },
    reframe: () => reframe(true),
    notes: () => book.open(0),
  });
  const shown = () => stations.forEach((s, i) => s && (s.group.visible = i <= seen && Math.abs(i - cur) <= 1));
  const tallNow = () => (pane ? pane.h > pane.w * 0.85 : innerHeight > innerWidth * 1.1);

  /* ô còn trống giữa câu dẫn và thanh nút */
  function rect() {
    const line = parseFloat(getComputedStyle(cap).fontSize) * 1.25, short = innerHeight < 500;
    let y = cap.offsetTop + (short ? line : line * (innerWidth > innerHeight * 1.2 ? 1.3 : 2)) + 4;
    if (!namef.hidden) {
      namef.style.setProperty("--ny", y + "px");
      if (!short) y += namef.offsetHeight + 4;
    }
    let low = nav.getBoundingClientRect().top - 4, x = 0, w = innerWidth;
    if (!bar.hidden) {
      if (short) { x = 96; w = innerWidth - 232; }
      else low = bar.getBoundingClientRect().top - 2;
    }
    if (short && !namef.hidden) y += namef.offsetHeight;
    return { x, y, w, h: Math.max(130, low - y) };
  }
  function reframe(snap) {
    const s = stations[cur];
    if (!s) return;
    const tall = tallNow();
    s.layout?.(tall);
    const b = s.box(tall).slice();
    b[0] += cur * STEP; b[3] += cur * STEP;
    stage.focus(pane || rect());
    /* màn ngang nhìn thẳng hơn: bớt sàn, vật chính to hơn */
    stage.frame(b, snap, 0, 1, tall ? VIEW : { ...VIEW, pitch: 0.2 });
  }
  function setStation(i, quiet) {
    job++;
    stations[cur]?.leave?.();
    stations[cur]?.all.forEach((h) => (h.el.hidden = true));
    hush();
    cur = i;
    seen = Math.max(seen, i);
    for (const k of [i - 1, i, i + 1]) if (k >= 0 && k <= seen) make(k);
    make(i);
    shown();
    bar.hidden = true;
    bar.textContent = "";
    bar.className = "bar";
    namef.hidden = true;
    const s = stations[i];
    s.all.forEach((h) => { h.el.hidden = false; h.el.classList.remove("hint"); });
    say(s.intro);
    s.layout?.(tallNow());
    s.enter();
    reframe(quiet);
    document.documentElement.dataset.floor = i + 1;
  }
  function show(i, quiet) {
    pager?.call(false);
    setStation(i, quiet);
    save.i = i;
    save.seen = seen;
    persist();
  }

  stage.onTick((dt, t) => {
    tickTweens(dt);
    /* đứng yên rồi thì trạm bên cạnh chỉ còn nền xưởng, không ló đồ vào khung hay sau nút */
    const calm = stage.settled();
    stations.forEach((o, k) => {
      if (!o) return;
      o.ctx.group.visible = k === cur || !calm;
      if (!stage.reduce && o.group.visible) o.group.userData.gears.forEach((g, n) => (g.rotation.z += dt * (n ? -0.5 : 0.32)));
    });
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

  /* sổ tay: cảnh riêng (so/); ?flat=1 giữ sổ cũ, mượn chính trạm vừa chơi làm hình */
  const flat = /[?&]flat=1/.test(location.search);
  const book = !flat ? newBook(stage) : lessonBook({
    show(page, box) {
      if (booked === null) booked = cur;
      pane = box;
      setStation(page.floor ?? booked, true);
    },
    hide() {
      const back = booked;
      booked = null;
      pane = null;
      show(back, true);
    },
    st: () => stations[cur],
  });
  const here = () => (flat ? book.list.findIndex((p) => p.floor === cur) : PAGE[cur]);
  book.from(here);

  pager = createPager({
    count: N, start: cur, titles: TITLES,
    onChange: show,
    onDrag: (dy) => stage.setDrag(dy),
    onEnd: () => book.open(0),
    onSide: () => book.open(flat ? Math.max(0, here()) : here()),
  });
  addEventListener("resize", () => booked === null && reframe(true));
  addEventListener("hashchange", () => location.reload());
  show(cur, true);
  stage.run(!document.hidden);
  window.__luot = { audio: audioState, stats: stage.stats, stage, pager, book, save, stations, get floor() { return cur; }, get st() { return stations[cur]; }, ready: true };
}
