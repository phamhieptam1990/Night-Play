/* Vật chạm: nút trong suốt bám theo vật 3D (≥ 64px). Kéo-thả hút gần; chạm-rồi-chạm luôn thay được kéo; bàn tay chỉ sau 4 giây đứng yên. */
import { THREE, group } from "./world.js";
import { FLOOR } from "./phong.js";
import { el } from "../../luot/core/ui.js";
import { sfx } from "../../luot/core/sound.js";
import { fly, ease, tween } from "../../luot/core/kit-nha-may.js";

const IDLE = 4000;

/* Vùng chạm không được đè lên nhau (ngón tay bé chạm mép không lạc sang vật bên cạnh): bớt mép chồng, mỗi nút vẫn ≥ 64px;
   hết chỗ bớt thì đẩy hai nút ra xa. Vật `under: true` (bảng nền để dán hình) được nằm dưới vật khác. */
function separate(boxes) {
  const over = (a, b, k) => Math.min(a[k][1], b[k][1]) - Math.max(a[k][0], b[k][0]);
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        if (a.it.under || b.it.under) continue;
        const ox = over(a, b, "x"), oy = over(a, b, "y");
        if (ox <= 3 || oy <= 3) continue;
        const k = ox < oy ? "x" : "y", cut = Math.min(ox, oy) - 2;
        const [lo, hi] = a[k][0] + a[k][1] <= b[k][0] + b[k][1] ? [a, b] : [b, a];
        const sl = Math.max(0, lo[k][1] - lo[k][0] - 64), sh = Math.max(0, hi[k][1] - hi[k][0] - 64);
        const tl = Math.min(sl, Math.max(cut / 2, cut - sh)), th = Math.min(sh, cut - tl), push = (cut - tl - th) / 2;
        lo[k] = [lo[k][0] - push, lo[k][1] - tl - push];
        hi[k] = [hi[k][0] + th + push, hi[k][1] + push];
      }
    }
  }
}

export function createTouch(world) {
  const host = el("div", { id: "hots" });
  document.body.append(host);
  const hand = el("div", { class: "hand", "aria-hidden": "true" });
  hand.hidden = true;
  document.body.append(hand);
  const items = new Map();
  let held = null, hintFn = null, lastTouch = performance.now();
  const P = new THREE.Vector3();
  addEventListener("pointerdown", () => { lastTouch = performance.now(); hand.hidden = true; }, { capture: true });
  addEventListener("keydown", () => { lastTouch = performance.now(); }, { capture: true });

  const center = (it) => {
    it.obj.updateWorldMatrix(true, false);
    P.set(...it.off).applyMatrix4(it.obj.matrixWorld);
    return P;
  };
  function screen(it) {
    const c = center(it), [x, y] = world.stage.project(c.x, c.y, c.z), u = world.stage.unit(c.x, c.y, c.z);
    /* box [rộng, cao]: vùng chạm chữ nhật lớn (tờ giấy vẽ, màn hình) */
    if (it.box) return { x, y, s: Math.max(64, it.box[0] * u), t: Math.max(64, it.box[1] * u) };
    const px = Math.min(260, Math.max(64, 2 * it.r * u));
    return { x, y, s: px, t: px };
  }
  function unhold(back = true) {
    const it = held;
    held = null;
    if (!it) return;
    it.el.classList.remove("held");
    if (back && items.has(it.key)) fly(it.obj, it.home, 320, 0.15);
  }
  function hold(it) {
    if (held === it) return unhold();
    unhold();
    held = it;
    it.el.classList.add("held");
    sfx.tick();
    fly(it.obj, [it.home[0], it.home[1] + 0.35, it.home[2]], 240, 0.1);
    it.pick?.();
  }
  async function give(it, target, dragged = false) {
    held = null;
    it.el.classList.remove("held");
    const ok = await it.drop(target.key, dragged);
    if (ok === false && items.has(it.key)) { sfx.off(); await fly(it.obj, it.home, 420, 0.7); }
  }
  function nearest(x, y, me) {
    let best = null, bd = 1e9;
    for (const t of items.values()) {
      if (t === me || !t.target) continue;
      const s = screen(t), d = Math.hypot(s.x - x, s.y - y);
      if (d < Math.max(90, s.s * 0.8) && d < bd) { best = t; bd = d; }
    }
    return best;
  }
  function wire(it) {
    const b = it.el;
    let start = null, moved = false, anchor = null;
    b.addEventListener("pointerdown", (e) => {
      start = [e.clientX, e.clientY];
      moved = false;
      if (it.drop || it.move) { try { b.setPointerCapture(e.pointerId); } catch (x) {} }
    });
    b.addEventListener("pointermove", (e) => {
      if (!start || !(it.drop || it.move)) return;
      if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 10) return;
      if (!moved) {
        moved = true;
        if (held !== it) unhold();
        held = it;
        anchor = it.obj.getWorldPosition(new THREE.Vector3());
        const c = center(it);
        anchor.sub(c);
        it.plane = c.clone();
        it.pick?.();
      }
      const w = world.under(e.clientX, e.clientY, it.plane);
      if (!w) return;
      if (it.move) return it.move(w, e);
      it.obj.position.copy(it.obj.parent.worldToLocal(w.add(anchor)));
      const t = nearest(e.clientX, e.clientY, it);
      for (const o of items.values()) o.el.classList.toggle("aim", o === t);
    });
    const end = (e) => {
      if (!start) return;
      start = null;
      if (!moved) return;
      held = null;
      for (const o of items.values()) o.el.classList.remove("aim");
      if (it.move) return it.moveEnd?.();
      const t = e.type === "pointercancel" ? null : nearest(e.clientX, e.clientY, it);
      if (t) give(it, t, true);
      else fly(it.obj, it.home, 380, 0.4);
    };
    b.addEventListener("pointerup", end);
    b.addEventListener("pointercancel", end);
    b.addEventListener("click", (e) => {
      if (moved && e.detail) { moved = false; return; }
      it.at = e.detail ? [e.clientX, e.clientY] : null;
      if (held && it.target && held !== it) return give(held, it);
      if (it.drop) return hold(it);
      unhold();
      it.tap?.();
    });
  }
  function tick(dt, t) {
    let i = 0;
    const boxes = [...items.values()].map((it) => {
      const s = screen(it);
      return { it, small: s.s < 110, x: [s.x - s.s / 2, s.x + s.s / 2], y: [s.y - s.t / 2, s.y + s.t / 2] };
    });
    separate(boxes);
    for (const { it, small, x, y } of boxes) {
      it.el.style.width = (x[1] - x[0]).toFixed(0) + "px";
      it.el.style.height = (y[1] - y[0]).toFixed(0) + "px";
      it.el.style.transform = `translate(${x[0].toFixed(1)}px,${y[0].toFixed(1)}px)`;
      it.el.style.zIndex = String(2 + (small ? 1 : 0));
      /* vật cần chạm tự nhún, so le nhau */
      const p = (t * 0.55 + i++ * 0.23) % 1;
      const k = it.bob && held !== it && !world.reduce && p < 0.28 ? Math.sin((p / 0.28) * Math.PI * 2) * 0.07 : 0;
      if (it.bob || it.bobbed) { it.obj.scale.set(it.base.x * (1 - k * 0.5), it.base.y * (1 + k), it.base.z); it.bobbed = it.bob; }
    }
    const idle = performance.now() - lastTouch > IDLE;
    const h = idle && hintFn?.();
    if (!h) return void (hand.hidden = true);
    const a = items.get(h[0]), z = h[1] && items.get(h[1]);
    if (!a) return void (hand.hidden = true);
    const p = screen(a), q = z ? screen(z) : null, ph = (t % 1.8) / 1.8;
    const m = q ? ease.io(Math.min(1, ph * 1.5)) : 0;
    const x = q ? p.x + (q.x - p.x) * m : p.x, y = q ? p.y + (q.y - p.y) * m : p.y + Math.sin(ph * Math.PI * 2) * 8;
    hand.hidden = false;
    hand.style.transform = `translate(${(x - 20).toFixed(0)}px,${(y - 4).toFixed(0)}px)`;
  }
  world.stage.onTick(tick);

  /* hình chiếu thật của từng vật chạm trên màn (robot kiểm: hai vật chạm được không che nhau) */
  const Q = new THREE.Vector3();
  function shapes() {
    const out = [];
    for (const it of items.values()) {
      /* bảng nền, chỗ nhận (đồ vốn được thả vào đó) và cặp cố ý lồng nhau (chong) thì không tính */
      if (it.under || it.target || it.chong) continue;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      it.obj.updateWorldMatrix(true, true);
      it.obj.traverseVisible((o) => {
        if (!o.isMesh || o.material.transparent) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const b = o.geometry.boundingBox;
        for (let i = 0; i < 8; i++) {
          Q.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld);
          const [x, y] = world.stage.project(Q.x, Q.y, Q.z);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      });
      if (x1 > x0) out.push({ key: it.key, obj: it.obj.uuid, box: [x0, y0, x1, y1] });
    }
    return out;
  }

  /* đáy thật của một vật (bỏ bóng và phần trong suốt) */
  const B = new THREE.Box3(), M = new THREE.Box3();
  function bottom(obj) {
    obj.updateWorldMatrix(true, true);
    B.makeEmpty();
    obj.traverseVisible((o) => { if (o.isMesh && !o.material.transparent) B.union(M.setFromObject(o, true)); });
    return B.min.y;
  }
  /* gốc của nhiều mô hình nằm ở tâm nên đáy lún dưới sàn vài phân: nhấc HÌNH bên trong (không đổi vị trí vật, các chuyển động vẫn đúng chỗ) */
  function lift(obj) {
    const d = FLOOR - bottom(obj);
    if (!(d > 0.003 && d < 0.15)) return;
    const a = obj.worldToLocal(new THREE.Vector3()), up = obj.worldToLocal(new THREE.Vector3(0, d, 0)).sub(a);
    if (obj.isMesh) obj.geometry.translate(up.x, up.y, up.z);
    for (const c of obj.children) c.position.add(up);
  }
  /* robot kiểm: không vật chạm nào bị sàn cắt; vật đang nhún đo ở dáng nghỉ */
  function lows() {
    return [...items.values()].map((it) => {
      const now = it.obj.scale.clone();
      if (it.bob || it.bobbed) it.obj.scale.copy(it.base);
      const y = bottom(it.obj);
      it.obj.scale.copy(now);
      return { key: it.key, y };
    });
  }

  return {
    /* o: { key, obj, label, r (bán kính thế giới), off [x,y,z] tâm chạm trong toạ độ vật, tap(), drop(khoáĐích) => false thì bay về,
       target: true nhận thả, move(điểm) kéo tự do, bob: tự nhún } */
    add(o) {
      const it = { r: 0.6, off: [0, 0, 0], bob: true, ...o };
      lift(it.obj);
      it.home = [it.obj.position.x, it.obj.position.y, it.obj.position.z];
      it.base = it.obj.scale.clone();
      it.el = el("button", { type: "button", class: "hot", "aria-label": it.label, "data-k": it.key });
      items.set(it.key, it);
      host.append(it.el);
      wire(it);
      return it;
    },
    get: (k) => items.get(k),
    off(k) {
      const it = items.get(k);
      if (!it) return;
      if (held === it) held = null;
      it.obj.scale.copy(it.base);
      it.el.remove();
      items.delete(k);
    },
    clear() {
      held = null;
      hintFn = null;
      hand.hidden = true;
      items.clear();
      host.textContent = "";
    },
    hint: (f) => (hintFn = f),
    rest() { lastTouch = performance.now(); hand.hidden = true; },
    screen: (k) => (items.has(k) ? screen(items.get(k)) : null),
    shapes,
    lows,
  };
}
/* nhóm bọc để vật vừa nhún (nhóm ngoài) vừa có hoạt hình riêng (nhóm trong) */
export function wrap(inner, x = 0, y = 0, z = 0) {
  const g = group(inner);
  g.position.set(x, y, z);
  return g;
}
export const spin = (o, turns = 1, ms = 600) => { const a = o.rotation.y; return tween(ms, (k) => (o.rotation.y = a + k * turns * Math.PI * 2)); };
