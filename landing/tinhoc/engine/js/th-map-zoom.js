/* Zoom + kéo cho bản đồ vũ trụ: TH.mapZoom(view, world, { onChange(z) }) → { by(f), reset(anim), z() }.
   Chỉ đổi transform translate/scale của `world` (không vẽ lại), giới hạn 1×–4×. Chụm 2 ngón, kéo 1 ngón (khi đã phóng), chạm đúp, cuộn chuột / Ctrl+cuộn / pinch trackpad,
   phím + - 0 và mũi tên; chưa phóng thì kéo nền trống / xoay 2 ngón / phím mũi tên gọi o.rot(dAz, dTilt) (o.canRot() cho phép xoay góc nhìn). Biến --z đặt trên `view` để chip nhãn đảo tỉ lệ (đọc được ở mọi mức). Kéo/chụm quá 8px thì chặn click kế tiếp (không vào nhầm hành tinh). */
(function () {
  var T = window.TH, MAX = 4, MOVE = 8;
  T.mapZoom = function (view, world, o) {
    var z = 1, tx = 0, ty = 0, ptr = {}, st = null, blk = false, lastTap = 0, lastTapAt = 0, touchAt = 0, enabled = true;
    function box() {
      var r = view.getBoundingClientRect(), sf = r.width / (view.clientWidth || 1) || 1;
      return { l: r.left, t: r.top, sf: sf, w: view.clientWidth, h: view.clientHeight };
    }
    function apply(anim) {
      var b = box();
      tx = Math.min(0, Math.max(b.w - b.w * z, tx));
      ty = Math.min(0, Math.max(b.h - b.h * z, ty));
      world.classList.toggle("th-mz-anim", !!anim);
      world.style.transform = z === 1 && !tx && !ty ? "" : "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + z.toFixed(3) + ")";
      view.style.setProperty("--z", z.toFixed(3));
      view.classList.toggle("th-zoomed", z > 1.01);
      if (o && o.onChange) o.onChange(z);
    }
    function at(nz, cx, cy, anim) {
      nz = Math.max(1, Math.min(MAX, nz));
      var k = nz / z;
      tx = cx - (cx - tx) * k;
      ty = cy - (cy - ty) * k;
      z = nz;
      apply(anim);
    }
    function canRot() { return !!(o && o.rot && o.canRot && o.canRot()); }
    function loc(e, b) { return { x: (e.clientX - b.l) / b.sf, y: (e.clientY - b.t) / b.sf }; }
    function ids() { return Object.keys(ptr); }
    function pinchInfo(b) {
      var a = ptr[ids()[0]], c = ptr[ids()[1]];
      return { ang: Math.atan2(c.y - a.y, c.x - a.x), d: Math.hypot(a.x - c.x, a.y - c.y) || 1, x: ((a.x + c.x) / 2 - b.l) / b.sf, y: ((a.y + c.y) / 2 - b.t) / b.sf };
    }
    view.addEventListener("pointerdown", function (e) {
      if (!enabled || e.target.closest(".th-mzoom")) return;
      ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
      var b = box();
      if (ids().length === 1) st = { x0: e.clientX, y0: e.clientY, tx0: tx, ty0: ty, moved: false, pinch: false, tgt: e.target, lx: e.clientX, ly: e.clientY, bg: !e.target.closest(".th-pl") };
      else if (ids().length === 2) {
        var p = pinchInfo(b);
        st = { pinch: true, d: p.d, x: p.x, y: p.y, ang: p.ang, moved: true };
        blk = true;
      }
    });
    view.addEventListener("pointermove", function (e) {
      if (!st || !ptr[e.pointerId]) return;
      ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
      var b = box();
      if (st.pinch && ids().length >= 2) {
        var p = pinchInfo(b);
        tx += p.x - st.x;
        ty += p.y - st.y;
        if (z <= 1.01 && canRot() && Math.abs(p.ang - st.ang) < 1.5) o.rot(p.ang - st.ang, 0);
        at(z * (p.d / st.d), p.x, p.y, false);
        st.d = p.d; st.x = p.x; st.y = p.y; st.ang = p.ang;
      } else if (!st.pinch) {
        var dx = (e.clientX - st.x0) / b.sf, dy = (e.clientY - st.y0) / b.sf;
        if (!st.moved && Math.hypot(dx, dy) > MOVE) {
          st.moved = true;
          blk = true;
          if (z > 1.01) try { view.setPointerCapture(e.pointerId); } catch (x) {}
        }
        if (st.moved && z > 1.01) { tx = st.tx0 + dx; ty = st.ty0 + dy; apply(false); }
        else if (st.moved && st.bg && canRot()) { o.rot((e.clientX - st.lx) / b.sf * 0.011, (e.clientY - st.ly) / b.sf * 0.004); st.lx = e.clientX; st.ly = e.clientY; }
      }
    });
    function up(e) {
      if (!ptr[e.pointerId]) return;
      delete ptr[e.pointerId];
      var n = ids().length, was = st;
      if (n === 1) { var k = ids()[0]; st = { x0: ptr[k].x, y0: ptr[k].y, tx0: tx, ty0: ty, moved: true, pinch: false }; return; }
      if (n > 1) return;
      st = null;
      if (was && (was.moved || was.pinch)) setTimeout(function () { blk = false; }, 80);
      else if (e.pointerType !== "mouse" && was && !(was.tgt && was.tgt.closest && was.tgt.closest(".th-pl"))) {
        var now = Date.now(), b = box(), p = loc(e, b);
        touchAt = now;
        if (now - lastTapAt < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) { lastTapAt = 0; z > 1.05 ? at(1, 0, 0, true) : at(2.4, p.x, p.y, true); }
        else { lastTapAt = now; lastTap = p; }
      }
    }
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", function (e) { up(e); st = null; ptr = {}; setTimeout(function () { blk = false; }, 80); });
    view.addEventListener("click", function (e) { if (blk) { e.stopPropagation(); e.preventDefault(); } }, true);
    view.addEventListener("dblclick", function (e) {
      if (!enabled || Date.now() - touchAt < 700 || e.target.closest(".th-pl,.th-mzoom")) return;
      var b = box(), p = loc(e, b);
      z > 1.05 ? at(1, 0, 0, true) : at(2.4, p.x, p.y, true);
    });
    view.addEventListener("wheel", function (e) {
      if (!enabled) return;
      e.preventDefault();
      var b = box(), p = loc(e, b), dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      at(z * Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0018)), p.x, p.y, false);
    }, { passive: false });
    view.addEventListener("keydown", function (e) {
      if (!enabled || e.ctrlKey || e.metaKey || e.altKey) return;
      var b = box(), k = e.key, step = 48;
      if (k === "+" || k === "=") at(z * 1.4, b.w / 2, b.h / 2, true);
      else if (k === "-" || k === "_") at(z / 1.4, b.w / 2, b.h / 2, true);
      else if (k === "0") at(1, 0, 0, true);
      else if (z <= 1.01 && canRot() && /^Arrow/.test(k)) o.rot(k === "ArrowLeft" ? -0.2 : k === "ArrowRight" ? 0.2 : 0, k === "ArrowUp" ? -0.06 : k === "ArrowDown" ? 0.06 : 0);
      else if (z > 1.01 && /^Arrow/.test(k)) {
        tx += k === "ArrowLeft" ? step : k === "ArrowRight" ? -step : 0;
        ty += k === "ArrowUp" ? step : k === "ArrowDown" ? -step : 0;
        apply(true);
      } else return;
      e.preventDefault();
    });
    return {
      by: function (f) { var b = box(); at(z * f, b.w / 2, b.h / 2, true); },
      reset: function (anim) { z = 1; tx = ty = 0; apply(anim); },
      z: function () { return z; },
      enable: function (v) { enabled = v; if (!v) this.reset(false); },
    };
  };
})();
