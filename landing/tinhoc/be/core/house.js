/* Căn nhà của Bit = màn chọn bài lớp 1: chạm phòng để vào, chạm món đồ để học. Dữ liệu: window.__lop1 (lop-1/config.js). */
import { $ } from "../../luot/core/ui.js";
import { sfx } from "../../luot/core/sound.js";
import { THREE, createWorld, disposeTree } from "./world.js";
import { createBit } from "./bit.js";
import { createTouch, wrap } from "./touch.js";
import { initVoice, say, unlock, hush, speaking, said } from "./voice.js";
import { frame, button, parentSheet } from "./chrome.js";
import { makeRoom, makeShell, ROOMS, RW, RH } from "./rooms.js";
import { lessonThing } from "./items.js";
import { load, lid } from "./progress.js";
import { LOI, BOME } from "./house-loi.js";

const C = window.__lop1;
/* #bNN (link từ cổng chọn lớp): sang thẳng bài */
const direct = /^#b(\d\d)$/.exec(location.hash);
if (direct && C.READY.includes(+direct[1])) location.replace(C.luot + "b" + direct[1] + "/");

const names = {};
C.topics.forEach((t) => t.lessons.forEach((l) => (names[lid(l.n)] = [l.t + ".", l.t])));
initVoice({ ...LOI, ...names });

const { canvas } = frame("Tin học lớp 1: Nhà của Bit. Chương trình làm quen do Học Vui biên soạn.");
const world = createWorld(canvas), bit = createBit(world), touch = createTouch(world);
bit.talks(speaking);
/* mái nhà cao: chữ cỡ lớn cần thêm chỗ phía trên */
world.setMode("house");
const back = button("back", "Về Tin học", "back", null, "/tinhoc/");
back.addEventListener("click", (e) => {
  if (!room) return;
  e.preventDefault();
  if (history.state?.in) history.back();
  else { history.replaceState(null, "", location.pathname); route(); }
});
document.body.append(back, button("parent", "Góc bố mẹ", "parent", () => parentSheet("Góc bố mẹ", BOME, "Tin học lớp 1: chương trình làm quen do Học Vui biên soạn.", true)));
const note = Object.assign(document.createElement("p"), { className: "note", textContent: "Chương trình làm quen do Học Vui biên soạn" });
document.body.append(note);

const shell = makeShell(), rooms = ROOMS.map((r, i) => makeRoom(i));
world.scene.add(shell, ...rooms);
let things = null, room = 0, started = false;
const done = () => load();

/* chỗ đặt món đồ trong phòng, theo số bài: [x, y, z] */
const SPOTS = {
  3: [[-1.05, 0, 0.55], [0, 1.0, -0.6], [1.05, 0, 0.55]],
  4: [[-0.85, 1.05, -0.65], [0.85, 1.05, -0.65], [-0.85, 0, 0.6], [0.85, 0, 0.6]],
  5: [[-0.78, 1.05, -0.65], [0.78, 1.05, -0.65], [-1.18, 0, 0.62], [0, 0, 0.7], [1.18, 0, 0.62]],
};
const state = (n) => (!C.READY.includes(n) ? "soon" : done()[lid(n)]?.done ? "done" : "ready");

function show(i) {
  room = i;
  hush();
  touch.clear();
  if (things) disposeTree(things);
  things = new THREE.Group();
  world.scene.add(things);
  shell.visible = !i;
  note.hidden = !!i;
  back.setAttribute("aria-label", i ? "Về cả căn nhà" : "Về Tin học");
  rooms.forEach((r, k) => (r.visible = !i || k === i - 1));
  /* đồ trong mọi phòng; ở cả nhà chỉ để ngắm, vào phòng mới chạm được */
  C.topics.forEach((t, k) => {
    if (i && k !== i - 1) return;
    const at = ROOMS[k], spots = SPOTS[t.lessons.length];
    t.lessons.forEach((l, j) => {
      const [x, y, z] = spots[j], st = state(l.n), g = wrap(lessonThing(l.n, st), at.x + x, at.y + y, z);
      things.add(g);
      if (y > 0) {
        const shelf = wrap(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.62), new THREE.MeshBasicMaterial({ color: "#b7784a" })), at.x + x, at.y + y - 0.05, z);
        things.add(shelf);
      }
      if (!i) return;
      touch.add({
        key: lid(l.n), obj: g, r: 0.52, off: [0, 0.42, 0], bob: st !== "soon" || j === 0,
        label: l.t + (st === "soon" ? " (sắp có)" : st === "done" ? " (đã chơi)" : ""),
        tap() {
          if (st === "soon") {
            say("sapco");
            sfx.tick();
            bit.mood("happy", 1200);
            const it = touch.get(lid(l.n));
            it.bob = false;
            g.scale.copy(it.base);
            return tweenShake(g);
          }
          say(lid(l.n));
          sfx.power();
          bit.cheer();
          setTimeout(() => (location.href = C.luot + lid(l.n) + "/"), 900);
        },
      });
    });
  });
  if (!i) {
    C.topics.forEach((t, k) => {
      const hit = wrap(new THREE.Group(), ROOMS[k].x, ROOMS[k].y, 0.9);
      things.add(hit);
      touch.add({
        key: "p" + t.n, obj: hit, r: RW * 0.4, off: [0, RH / 2, 0], bob: false, label: "Vào " + t.room,
        tap() { sfx.swoosh(); history.pushState({ in: 1 }, "", "#p" + t.n); route(); },
      });
    });
    const next = C.topics.find((t) => t.lessons.some((l) => state(l.n) === "ready")) || C.topics[0];
    touch.hint(() => ["p" + next.n]);
    world.frame([-4.05, -0.4, -0.6, 4.05, 7.35, 1.1], { yaw: 0, pitch: 0.16, lift: 0.06 });
  } else {
    const at = ROOMS[i - 1], t = C.topics[i - 1], l = t.lessons.find((x) => state(x.n) === "ready");
    touch.hint(() => l && [lid(l.n)]);
    world.frame([at.x - 1.75, at.y - 0.2, -0.9, at.x + 1.75, at.y + RH - 0.1, 0.9], { yaw: 0, pitch: 0.3, lift: 0.16 });
  }
  if (started) say(i ? "p" + i : "chao");
  document.documentElement.dataset.room = i;
}
function tweenShake(g) {
  const t0 = performance.now();
  (function step() {
    const k = (performance.now() - t0) / 700;
    g.rotation.z = k < 1 ? Math.sin(k * 26) * (1 - k) * 0.22 : 0;
    if (k < 1 && g.parent) requestAnimationFrame(step);
  })();
}
function route() {
  const b = /^#b(\d\d)$/.exec(location.hash);
  if (b && C.READY.includes(+b[1])) return location.replace(C.luot + "b" + b[1] + "/");
  const m = /^#p([1-4])$/.exec(location.hash);
  show(m ? +m[1] : 0);
}
addEventListener("popstate", route);
addEventListener("hashchange", route);
addEventListener("pointerdown", () => {
  if (started) return;
  started = true;
  unlock();
  /* cú chạm đầu vào chỗ trống thì chào; chạm vào phòng/đồ thì chỗ đó tự nói */
  setTimeout(() => { if (!said.length) say(room ? "p" + room : "chao"); }, 60);
}, { capture: true });
/* quay lại từ bài (bfcache): vẽ lại theo tiến độ mới */
addEventListener("pageshow", (e) => e.persisted && route());
route();
world.frame(null, null, true);
$("#cap").textContent = LOI[room ? "p" + room : "chao"][1];
$("#cap").classList.add("in");
bit.wave(2600);
world.stage.run(!document.hidden);
window.__nha = { ready: true, get room() { return room; }, said, stats: world.stage.stats, touch };
