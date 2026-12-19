/* Widget "slidefx": thanh trượt xem hiệu ứng. Một hình lớn phía trên đổi theo 1-2 thanh trượt to (+ nút − + cho ngón tay); dòng đọc nêu thông số + dung lượng.
   Chế độ (params.modes, mặc định = các khoá có cấu hình): pixel (độ phân giải: ảnh vỡ ô), sample (tần số lấy mẫu + bit: sóng sin và điểm mẫu),
   compress (chất lượng nén: hạt khối), dpi (kích thước in: phóng 1 inch).
   params: { modes?, pixel?:{steps:[rộng px],start?,reach?:[..],bits?:24}, sample?:{freq:[kHz],bits?:[..],start?,startBits?,reach?:[kHz]},
             compress?:{steps:[%],start?,reach?:[..],size?:KB gốc}, dpi?:{steps:[dpi],start?,reach?,inches?:[w,h]}, src? }
   Sự kiện: value {mode,v,bits?}, reach {mode,v} (thanh trượt chính dừng đúng ngưỡng). Ảnh mẫu: engine/img/scene/fx/ (gen-tinhoc-fx-img.js). CSS: th-w-fx.css (lớp fx-*). */
(function () {
  var T = window.TH,
    h = T.h,
    S = T.svg,
    IMG = "/tinhoc/engine/img/scene/fx/",
    CW = 320,
    CH = 240;
  var META = {
    pixel: { label: "Độ phân giải", icon: "photo", src: "scene.svg" },
    sample: { label: "Lấy mẫu", icon: "wave" },
    compress: { label: "Nén ảnh", icon: "cube", src: "scene.svg" },
    dpi: { label: "Kích thước in", icon: "search", src: "flyer.svg" },
  };
  var cache = {};
  function loadImg(src, cb) {
    var c = cache[src];
    if (c && c.im) return cb(c.im);
    if (c) return c.q.push(cb);
    c = cache[src] = { q: [cb] };
    var im = new Image();
    im.onload = function () {
      c.im = im;
      c.q.forEach(function (f) { f(im); });
      c.q = [];
    };
    im.src = IMG + src;
  }
  function fmt(n, d) {
    return n.toFixed(d || 0).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function bytes(b) {
    return b < 1024 ? fmt(b) + " B" : b < 1048576 ? fmt(b / 1024, b < 10240 ? 1 : 0) + " KB" : fmt(b / 1048576, 1) + " MB";
  }
  /* chia ảnh nền 320x240 thành cols x rows ô, mỗi ô lấy màu trung bình (và gom mức màu nếu levels < 256) */
  function pixelate(ctx, d, cols, rows, levels) {
    ctx.clearRect(0, 0, CW, CH);
    for (var r = 0; r < rows; r++) {
      var y0 = Math.floor((r * CH) / rows),
        y1 = Math.max(y0 + 1, Math.floor(((r + 1) * CH) / rows));
      for (var c = 0; c < cols; c++) {
        var x0 = Math.floor((c * CW) / cols),
          x1 = Math.max(x0 + 1, Math.floor(((c + 1) * CW) / cols)),
          R = 0, G = 0, B = 0, n = 0,
          sx = Math.max(1, Math.floor((x1 - x0) / 3)),
          sy = Math.max(1, Math.floor((y1 - y0) / 3));
        for (var y = y0; y < y1; y += sy)
          for (var x = x0; x < x1; x += sx) {
            var i = (y * CW + x) * 4;
            R += d[i]; G += d[i + 1]; B += d[i + 2]; n++;
          }
        R /= n; G /= n; B /= n;
        if (levels < 256) {
          var q = 255 / (levels - 1);
          R = Math.round(R / q) * q; G = Math.round(G / q) * q; B = Math.round(B / q) * q;
        }
        ctx.fillStyle = "rgb(" + (R | 0) + "," + (G | 0) + "," + (B | 0) + ")";
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
    }
  }
  function at(a, v, last) {
    var i = a.indexOf(v);
    return i < 0 ? (last ? a.length - 1 : 0) : i;
  }
  /* ---- bốn chế độ: trả { sliders, reach, draw(vals,env), read(vals) } ---- */
  var MODES = {
    pixel: function (c) {
      var st = c.steps || [4, 8, 16, 32, 64, 128], bits = c.bits || 24;
      return {
        sliders: [{ key: "v", label: "Độ phân giải", steps: st, idx: at(st, c.start, true), fmt: function (v) { return v + " px ngang"; } }],
        reach: c.reach || [st[0], st[st.length - 1]],
        draw: function (v, env) {
          if (env.base) pixelate(env.ctx, env.base, v.v, Math.max(1, Math.round((v.v * CH) / CW)), 256);
        },
        read: function (v) {
          var rows = Math.max(1, Math.round((v.v * CH) / CW)), n = v.v * rows;
          return {
            val: "**" + v.v + " × " + rows + "** điểm ảnh",
            sub: v.v <= 16 ? "Ô quá to nên ảnh vỡ, khó nhận ra" : v.v <= 64 ? "Nhận ra hình nhưng còn thô" : "Đủ ô nên ảnh mịn",
            size: bytes((n * bits) / 8),
            sub2: fmt(n) + " điểm × " + bits + " bit",
          };
        },
      };
    },
    compress: function (c) {
      var st = c.steps || [5, 20, 40, 60, 80, 100], full = c.size || 240;
      return {
        sliders: [{ key: "v", label: "Chất lượng", steps: st, idx: at(st, c.start, true), fmt: function (v) { return v + "%"; } }],
        reach: c.reach || [st[0], st[st.length - 1]],
        draw: function (v, env) {
          if (!env.base) return;
          var q = v.v, b = q >= 100 ? 1 : q >= 80 ? 2 : q >= 60 ? 4 : q >= 40 ? 6 : q >= 20 ? 10 : 16;
          pixelate(env.ctx, env.base, Math.ceil(CW / b), Math.ceil(CH / b), q >= 80 ? 256 : q >= 60 ? 32 : q >= 40 ? 14 : q >= 20 ? 7 : 4);
        },
        read: function (v) {
          var kb = full * (0.04 + 0.96 * Math.pow(v.v / 100, 1.7));
          return {
            val: "Chất lượng **" + v.v + "%**",
            sub: v.v >= 80 ? "Gần như giống ảnh gốc" : v.v >= 40 ? "Thấy rõ khối vuông, màu bị gộp" : "Hạt khối to, mất nhiều chi tiết",
            size: bytes(kb * 1024),
            sub2: "nhỏ hơn gốc " + Math.round(100 - (kb / full) * 100) + "%",
          };
        },
      };
    },
    dpi: function (c) {
      var st = c.steps || [72, 150, 300, 600], inch = c.inches || [4, 6];
      return {
        sliders: [{ key: "v", label: "Độ phân giải in", steps: st, idx: at(st, c.start, true), fmt: function (v) { return v + " dpi"; } }],
        reach: c.reach || [st[0], st[st.length - 1]],
        crop: { x: 0.04, y: 0.08, w: 1 / inch[0] },
        draw: function (v, env) {
          var w = Math.max(4, Math.round(v.v));
          if (env.base) pixelate(env.ctx, env.base, w, Math.round((w * CH) / CW), 256);
        },
        read: function (v) {
          var w = Math.round(inch[0] * v.v), hh = Math.round(inch[1] * v.v);
          return {
            val: "**" + v.v + " dpi**, tờ " + inch[0] + "×" + inch[1] + " inch",
            sub: v.v < 100 ? "Phóng 1 inch: chữ răng cưa" : v.v < 200 ? "Phóng 1 inch: tạm được" : v.v < 400 ? "Phóng 1 inch: nét sắc" : "Phóng 1 inch: rất mịn",
            size: fmt(w) + " × " + fmt(hh) + " px",
            sub2: fmt((w * hh) / 1e6, 1) + " triệu điểm",
          };
        },
      };
    },
    sample: function (c) {
      var fr = c.freq || [1, 2, 4, 8, 16, 44.1], bt = c.bits || null;
      var sl = [{ key: "v", label: "Mẫu/giây", steps: fr, idx: at(fr, c.start, true), fmt: function (v) { return fmt(v, v % 1 ? 1 : 0) + " kHz"; } }];
      if (bt) sl.push({ key: "bits", label: "Bit/mẫu", steps: bt, idx: at(bt, c.startBits, true), fmt: function (v) { return v + " bit"; } });
      return {
        sliders: sl,
        reach: c.reach || [fr[fr.length - 1]],
        svg: true,
        draw: function (v, env) {
          var g = env.svg, f = v.v, bits = v.bits || 16, n = Math.max(1, Math.round(f * 2)), L = Math.pow(2, bits), W = 200, H = 150, M = 10;
          var X = function (t) { return M + (t / 2) * (W - 2 * M); }, Y = function (a) { return H / 2 - a * (H / 2 - M); };
          var qz = function (a) { return Math.round(((a + 1) / 2) * (L - 1)) / (L - 1) * 2 - 1; };
          while (g.firstChild) g.removeChild(g.firstChild);
          g.appendChild(S("line", { class: "fx-zero", x1: M, x2: W - M, y1: H / 2, y2: H / 2 }));
          if (L <= 16) for (var k = 0; k < L; k++) g.appendChild(S("line", { class: "fx-lv", x1: M, x2: W - M, y1: Y((k / (L - 1)) * 2 - 1), y2: Y((k / (L - 1)) * 2 - 1) }));
          var d = "";
          for (var i = 0; i <= 120; i++) d += (i ? "L" : "M") + X(i / 60).toFixed(1) + "," + Y(Math.sin(i / 60 * 2 * Math.PI)).toFixed(1);
          g.appendChild(S("path", { class: "fx-orig", d: d }));
          var pts = [], p = "";
          for (var j = 0; j <= n; j++) {
            var t = Math.min(2, (2 * j) / n), a = qz(Math.sin(t * 2 * Math.PI));
            pts.push([X(t), Y(a)]);
            p += (j ? "L" : "M") + X(t).toFixed(1) + "," + Y(a).toFixed(1);
          }
          g.appendChild(S("path", { class: "fx-rec", d: p }));
          if (n <= 40)
            pts.forEach(function (q) {
              g.appendChild(S("line", { class: "fx-stem", x1: q[0], x2: q[0], y1: H / 2, y2: q[1] }));
              g.appendChild(S("circle", { class: "fx-dot", cx: q[0], cy: q[1], r: 4 }));
            });
        },
        read: function (v) {
          var bits = v.bits || 16, bps = v.v * 1000 * bits / 8;
          return {
            val: "**" + fmt(v.v, v.v % 1 ? 1 : 0) + " kHz** · **" + bits + " bit**",
            sub: v.v <= 1 ? "Mẫu quá thưa nên sóng thành đường phẳng"
              : v.v < 8 ? "Mẫu thưa, sóng méo nhiều"
              : v.v < 40 ? "Sóng khá giống bản gốc"
              : "Sóng mịn như đĩa CD",
            size: bytes(bps) + "/giây",
            sub2: fmt(v.v * 1000) + " mẫu × " + bits + " bit",
          };
        },
      };
    },
  };
  T.widget("slidefx", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      keys = (p.modes || ["pixel", "sample", "compress", "dpi"]).filter(function (k) { return MODES[k] && (p[k] || p.modes); }),
      gone = false,
      cur = null,
      defs = {},
      vals = {},
      env = { ctx: null, base: null, svg: null, mode: null };
    if (!keys.length) keys = ["pixel"];
    var cnv = h("canvas", { class: "fx-cnv", width: CW, height: CH, role: "img" });
    env.ctx = cnv.getContext("2d");
    var svg = S("svg", { class: "fx-svg", viewBox: "0 0 200 150", role: "img", preserveAspectRatio: "xMidYMid meet" });
    env.svg = svg;
    var fig = h("div", { class: "fx-fig" }, cnv, svg);
    var cap = h("span", { class: "fx-cap" }, T.icon("search", 16), h("span", { text: "Phóng 1 inch" }));
    var valE = h("div", { class: "fx-val" }),
      subE = h("div", { class: "fx-sub" }),
      sub2E = h("div", { class: "fx-sub fx-sub2" }),
      sizeE = h("span", { class: "fx-size" }),
      read = h("div", { class: "thw-read fx-read", role: "status", "aria-live": "polite" }, valE, subE, sub2E, sizeE);
    var ctl = h("div", { class: "fx-ctl" });
    var segE = keys.length > 1 ? h("div", { class: "thw-seg fx-seg", role: "radiogroup", "aria-label": "Chọn hiệu ứng" }) : null;
    var segB = {};
    var root = h("div", { class: "thw fx" }, p.prompt ? h("div", { class: "fx-q" }, T.kw(p.prompt)) : null, h("div", { class: "fx-main" }, h("div", { class: "fx-fw" }, fig, cap), read, ctl));
    host.appendChild(root);
    function setRead(r) {
      valE.textContent = "";
      T.kw(r.val).forEach(function (n) { valE.append(n); });
      subE.textContent = r.sub;
      sub2E.textContent = r.sub2 || "";
      sizeE.title = r.sub2 || "";
      sizeE.textContent = "";
      sizeE.append(T.icon("database", 16), h("b", { text: r.size }));
      var plain = r.val.replace(/\*\*/g, "") + ". " + r.sub + ". " + r.size;
      cnv.setAttribute("aria-label", plain);
      svg.setAttribute("aria-label", plain);
    }
    function render() {
      var d = defs[cur];
      d.draw(vals[cur], env);
      setRead(d.read(vals[cur]));
    }
    function addSlider(def, m) {
      var idx = Math.max(0, def.steps.indexOf(vals[m][def.key])), last = def.steps.length - 1, v = vals[m];
      var rng = h("input", { type: "range", class: "thw-range fx-rng", min: 0, max: last, step: 1, value: idx, "aria-label": def.label });
      var minus = h("button", { class: "thw-key fx-pm", type: "button", "aria-label": def.label + ": giảm", on: { click: function () { go(idx - 1); } } }, "−");
      var plus = h("button", { class: "thw-key fx-pm", type: "button", "aria-label": def.label + ": tăng", on: { click: function () { go(idx + 1); } } }, "+");
      var lab = h("span", { class: "fx-lab", text: def.label }), now = h("span", { class: "fx-now" });
      function sync() {
        idx = Math.max(0, Math.min(last, idx));
        rng.value = idx;
        v[def.key] = def.steps[idx];
        now.textContent = def.fmt(def.steps[idx]);
        rng.setAttribute("aria-valuetext", def.label + " " + now.textContent);
        minus.disabled = idx === 0;
        plus.disabled = idx === last;
      }
      function go(i) {
        idx = i;
        sync();
        render();
        var o = { mode: m, v: v.v };
        if (v.bits != null) o.bits = v.bits;
        emit("value", o);
        if (defs[m].reach.indexOf(v.v) >= 0) emit("reach", o);
      }
      rng.addEventListener("input", function () { go(parseInt(rng.value, 10)); });
      sync();
      /* nhiều chế độ: nút chọn chế độ (chỉ icon) nằm ở cột nhãn của thanh đầu, đỡ tốn một hàng */
      var first = !ctl.firstChild && segE;
      ctl.appendChild(h("div", { class: "fx-row" + (first ? " sg" : "") }, first ? segE : h("div", { class: "fx-lh" }, lab, now), h("div", { class: "fx-trk" }, minus, rng, plus)));
    }
    function show(m) {
      cur = m;
      env.mode = m;
      var d = defs[m], meta = META[m];
      keys.forEach(function (k) { if (segB[k]) segB[k].setAttribute("aria-checked", String(k === m)); });
      cnv.hidden = !!d.svg;
      svg.hidden = !d.svg;
      cap.hidden = m !== "dpi";
      root.setAttribute("data-fx", m);
      root.classList.toggle("fx-2", d.sliders.length > 1);
      ctl.textContent = "";
      d.sliders.forEach(function (s) { addSlider(s, m); });
      env.base = null;
      if (meta.src) {
        render();
        loadImg(meta.src, function (im) {
          if (gone || cur !== m) return;
          var b = document.createElement("canvas"), x = b.getContext("2d");
          b.width = CW; b.height = CH;
          var c = d.crop, W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
          if (c) x.drawImage(im, c.x * W, c.y * H, c.w * W, c.w * W * (CH / CW), 0, 0, CW, CH);
          else x.drawImage(im, 0, 0, CW, CH);
          env.base = x.getImageData(0, 0, CW, CH).data;
          render();
        });
      } else render();
    }
    keys.forEach(function (k) {
      var c = p[k] || {}, m = META[k];
      defs[k] = MODES[k](c);
      vals[k] = {};
      defs[k].sliders.forEach(function (s) { vals[k][s.key] = s.steps[s.idx]; });
      if (segE) {
        var b = h("button", { class: "thw-key th-ib", type: "button", role: "radio", "aria-label": m.label, title: m.label, on: { click: function () { show(k); } } },
          T.icon(m.icon, 20), h("span", { class: "th-lbl", text: m.label }));
        segB[k] = b;
        segE.appendChild(b);
      }
    });
    show(keys[0]);
    return {
      destroy: function () {
        gone = true;
        if (root.parentNode) root.parentNode.removeChild(root);
      },
    };
  });
})();
