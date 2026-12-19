/* Widget "vecedit": mô phỏng đồ hoạ vectơ kiểu Inkscape (B12, B14, B15). SVG thuần, chạm + nút to, không cần kéo tinh/hover/phím tắt.
   params: { tools?: ["zoom","layers","nodes","textpath","export"] (một công cụ thì không hiện thanh chọn),
     zoom?: { max?: 8, px?: 16, focus?: [62,30] }, layers?: { items?: [{id,name,c,cx,cy,r}] },
     nodes?: { pts?: [[x,y,0=góc]...] (toạ độ 0-100) }, textpath?: { text?, path?: "wave|arc|circle|line", offset? },
     export?: { w?: 600, ratio?: [3,2], sizes?: [100,300,800,1600], svgKB?: 2 } }
   Sự kiện: zoom {z, px}, layer {act, order, top, hidden}, node {act,i,n,ntype,x,y}, textpath {act,path,text,offset}, export {w,h,px,bytes}, value {tool,...}.
   Bộ máy: js/th-vec-ui.js (trợ giúp) + js/th-vec-nodes.js (nodes, textpath). CSS: th-w-vec.css (tiền tố ve-) + chung th-w-common/-2. */
(function () {
  var T = window.TH,
    h = T.h,
    S = T.svg,
    V = T.vec,
    LB = { zoom: "Phóng", layers: "Lớp", nodes: "Điểm neo", textpath: "Chữ", export: "Xuất PNG" };
  function big(n) { return Math.round(n).toLocaleString("vi-VN"); }
  function size(b) { return b >= 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " MB" : b >= 1024 ? big(b / 1024) + " KB" : big(b) + " byte"; }
  var ART = [["circle", 50, 50, 34, "#e5484d"], ["circle", 50, 50, 14, "#ffc53d"]], BAR = [18, 82, 82, 18];
  function artAt(x, y) {
    var dx = BAR[2] - BAR[0], dy = BAR[3] - BAR[1], t = V.clamp(((x - BAR[0]) * dx + (y - BAR[1]) * dy) / (dx * dx + dy * dy), 0, 1);
    if (Math.hypot(x - (BAR[0] + t * dx), y - (BAR[1] + t * dy)) < 3.6) return "#3b82f6";
    for (var i = ART.length - 1; i >= 0; i--) if (Math.hypot(x - ART[i][1], y - ART[i][2]) < ART[i][3]) return ART[i][4];
    return "#f4f1e8";
  }
  function rgb(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function artAvg(x0, y0, cs) { /* màu trung bình 4×4 điểm mẫu trong một điểm ảnh (như máy ảnh thật: viền mềm, không răng cưa cứng) */
    var t = [0, 0, 0], n = 4;
    for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) { var c = rgb(artAt(x0 + (i + 0.5) * cs / n, y0 + (j + 0.5) * cs / n)); t[0] += c[0]; t[1] += c[1]; t[2] += c[2]; }
    return "rgb(" + t.map(function (v) { return Math.round(v / (n * n)); }).join(",") + ")";
  }
  function drawBm(svg, N) { var cs = 100 / N; for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) svg.append(S("rect", { x: i * cs, y: j * cs, width: cs + 0.02, height: cs + 0.02, fill: artAvg(i * cs, j * cs, cs) })); }
  function drawVc(svg) {
    svg.append(S("rect", { width: 100, height: 100, fill: "#f4f1e8" }));
    ART.forEach(function (a) { svg.append(S("circle", { cx: a[1], cy: a[2], r: a[3], fill: a[4] })); });
    svg.append(S("line", { x1: BAR[0], y1: BAR[1], x2: BAR[2], y2: BAR[3], stroke: "#3b82f6", "stroke-width": 7.2, "stroke-linecap": "round" }));
  }
  /* ô thu nhỏ cả bức ảnh (ở mọi mức phóng giống hệt nhau) + khung chỉ vùng đang xem: cho thấy đây là CÙNG một hình */
  function mini(draw, N) {
    var svg = S("svg", { class: "ve-mini", viewBox: "0 0 100 100", "aria-hidden": "true" }), fr = S("rect", { class: "ve-mini-fr", fill: "none", "stroke-width": 7, x: 0, y: 0, width: 100, height: 100 });
    if (draw === drawBm) svg.setAttribute("shape-rendering", "crispEdges");
    draw(svg, N); svg.append(fr); return { svg: svg, fr: fr };
  }
  /* ---- phóng to: bitmap vỡ hạt, vectơ vẫn nét ---- */
  function zoom(body, cfg, ctx) {
    var N = cfg.px || 16, max = cfg.max || 8, z = 1, f = (cfg.focus || [62, 30]).slice();
    function view() { var s = 100 / z, x = V.clamp(f[0] - s / 2, 0, 100 - s), y = V.clamp(f[1] - s / 2, 0, 100 - s); return x + " " + y + " " + s + " " + s; }
    function frame(cls, label, aria) {
      var svg = S("svg", { class: "ve-svg thw-svg ve-zsvg " + cls, viewBox: "0 0 100 100", role: "img", "aria-label": aria, preserveAspectRatio: "xMidYMid meet" });
      svg.addEventListener("pointerdown", function (e) { var p = V.pt(svg, e); f = [p.x, p.y]; draw(true); });
      return h("div", { class: "ve-zbox" }, svg, h("span", { class: "ve-chip", text: label }));
    }
    var bm = frame("ve-bm", "Bitmap", "Ảnh bitmap " + N + " nhân " + N + " điểm ảnh"), vc = frame("ve-vc", "Vectơ", "Ảnh vectơ");
    var bs = bm.firstChild, vs = vc.firstChild;
    bs.setAttribute("shape-rendering", "crispEdges");
    drawBm(bs, N); drawVc(vs);
    var mb = mini(drawBm, N), mv = mini(function (sv) { drawVc(sv); }, N);
    bm.append(h("span", { class: "ve-mwrap" }, mb.svg)); vc.append(h("span", { class: "ve-mwrap" }, mv.svg));
    var zl = h("b", { class: "ve-zl" }), read = h("div", { class: "thw-box thw-read ve-read", role: "status", "aria-live": "polite" });
    var rng = V.range("Mức phóng to, từ 1 đến " + max + " lần", 1, max, 0.5, 1, function (v) { z = v; draw(true); });
    body.append(h("div", { class: "ve-zwrap" }, bm, vc), h("div", { class: "ve-zrow" }, h("span", { class: "thw-lab", text: "Phóng" }), rng, zl), read);
    function draw(ev) {
      var v = view(), q = v.split(" "); bs.setAttribute("viewBox", v); vs.setAttribute("viewBox", v);
      [mb.fr, mv.fr].forEach(function (r) { r.setAttribute("x", q[0]); r.setAttribute("y", q[1]); r.setAttribute("width", q[2]); r.setAttribute("height", q[3]); r.style.opacity = z > 1 ? 1 : 0; });
      var blk = Math.round(z * 10) / 10; zl.textContent = "×" + String(blk).replace(".", ",");
      read.textContent = "Bitmap " + N + "×" + N + " = " + big(N * N) + " điểm ảnh. " +
        (z > 2 ? "Phóng ×" + String(blk).replace(".", ",") + ": bitmap vỡ thành khối vuông, vectơ vẫn nét." : "Hai ảnh là CÙNG một hình, chỉ khác cách lưu. Kéo thanh phóng to để so.");
      if (ev) { ctx.emit("zoom", { z: z, px: N }); ctx.emit("value", { tool: "zoom", z: z }); }
    }
    draw();
  }
  /* ---- xếp lớp: chọn lớp, nút Lên/Xuống/Ẩn-Hiện ---- */
  function layers(body, cfg, ctx) {
    var L = (cfg.items || [{ id: "melon", name: "Dưa hấu", c: "#3fa34d", cx: 38, cy: 52, r: 32 }, { id: "orange", name: "Cam", c: "#ff9a2e", cx: 64, cy: 44, r: 26 }, {
      id: "lemon", name: "Chanh", c: "#f5d90a", cx: 56, cy: 74, r: 18 }]).map(function (x) { return Object.assign({ on: true }, x); });
    var sel = L.length - 1, svg = S("svg", { class: "ve-svg thw-svg ve-lsvg", viewBox: "0 0 100 100", role: "img", "aria-label": "Các đối tượng chồng lên nhau" }), g = S("g", {});
    svg.append(g);
    var list = h("div", { class: "ve-llist", role: "radiogroup", "aria-label": "Chọn lớp" }), read = h("div", { class: "thw-box thw-read ve-read", role: "status", "aria-live": "polite" });
    var eye = V.key("Ẩn", "Ẩn hoặc hiện lớp", function () { L[sel].on = !L[sel].on; draw("hide"); });
    var ctl = h("div", { class: "ve-lops" }, V.key("▲ Lên", "Đưa lớp lên trên", function () { mv(1); }), V.key("▼ Xuống", "Đưa lớp xuống dưới", function () { mv(-1); }), eye);
    function mv(d) { var k = sel + d; if (k < 0 || k >= L.length) { read.textContent = d > 0 ? "Lớp này đã ở trên cùng." : "Lớp này đã ở dưới cùng."; return;
      } var t = L[sel]; L[sel] = L[k]; L[k] = t; sel = k; draw("move"); }
    body.append(h("div", { class: "ve-lbox" }, svg, h("div", { class: "ve-lside" }, list, ctl)), read);
    function covered(i) { /* lớp i bị lớp cao hơn (đang hiện) che: 0 không, 1 một phần, 2 hết */
      var a = L[i], r = 0;
      for (var k = i + 1; k < L.length; k++) { var b = L[k]; if (!b.on) continue; var d = Math.hypot(a.cx - b.cx, a.cy - b.cy); if (d + a.r <= b.r) return 2; if (d < a.r + b.r) r = 1; }
      return r;
    }
    function draw(act) {
      g.textContent = ""; list.textContent = "";
      L.forEach(function (x, i) { if (x.on) g.append(S("circle", { cx: x.cx, cy: x.cy, r: x.r, fill: x.c, stroke: "rgba(0,0,0,.55)", "stroke-width": 1.2 })); });
      var s = L[sel]; if (s.on) g.append(S("circle", { cx: s.cx, cy: s.cy, r: s.r + 2.5, fill: "none", class: "ve-selring" }));
      for (var i = L.length - 1; i >= 0; i--) (function (i) {
        var x = L[i];
        list.append(h("button", { class: "thw-key ve-lyr", type: "button", role: "radio", "aria-checked": String(i === sel),
          "aria-label": x.name + (x.on ? "" : " (đang ẩn)") + ", lớp " + (L.length - i) + " từ trên",
          on: { click: function () { sel = i; draw("select"); } } }, h("i", { class: "ve-sw", style: "background:" + x.c }), h("span", { class: "ve-ln", text: x.name }),
            x.on ? null : h("span", { class: "ve-hid", text: "ẩn" })));
      })(i);
      eye.textContent = s.on ? "Ẩn" : "Hiện";
      var top = null; for (var k = L.length - 1; k >= 0; k--) if (L[k].on) { top = L[k]; break; }
      var part = [], hide = [];
      L.forEach(function (x, i) { if (x.on) { var c = covered(i); if (c === 1) part.push(x.name); if (c === 2) hide.push(x.name); } });
      var msg = top ? "Trên cùng: " + top.name + "." : "Tất cả đang ẩn.";
      if (part.length) msg += " Bị che một phần: " + part.join(", ") + ".";
      if (hide.length) msg += " Bị che hết: " + hide.join(", ") + ".";
      read.textContent = msg;
      if (act) { var d = { act: act, order: L.map(function (x) { return x.id || x.name; }), top: top ? top.id || top.name : null, hidden: L.filter(function (x) {
        return !x.on; }).map(function (x) { return x.id || x.name; }) }; ctx.emit("layer", d); ctx.emit("value", { tool: "layers", top: d.top }); }
    }
    draw();
  }
  /* ---- xuất PNG theo px ---- */
  function expo(body, cfg, ctx) {
    var w = cfg.w || 600, ra = cfg.ratio || [3, 2], sizes = cfg.sizes || [100, 300, 800, 1600], kb = cfg.svgKB || 2;
    var seg = V.seg("Kích thước gợi ý", sizes.map(function (s) { return [String(s), String(s)]; }), String(w), function (k) { set(+k); });
    var inp = h("input", { type: "number", min: 16, max: 8000, step: 10, value: w, "aria-label": "Chiều rộng ảnh xuất, đơn vị px", inputmode: "numeric", on: {
      input: function () { var v = +inp.value; if (v >= 1 && v <= 8000) set(v, true); } } });
    var dim = h("div", { class: "thw-big ve-dim" }), px = h("div", { class: "thw-read ve-px" }), sz = h("div", { class: "thw-read ve-sz" });
    var prev = h("div", { class: "ve-prev", "aria-hidden": "true" }, h("i", {}));
    body.append(h("div", { class: "ve-xrow" }, h("label", { class: "thw-field" }, h("span", { text: "Rộng" }), inp, h("span", { text: "px" })), seg), h("div", {
      class: "thw-box ve-xbox" }, prev, h("div", { class: "ve-xtx" }, dim, px, sz)));
    function set(v, typed) { w = Math.round(v); if (!typed) inp.value = w; seg.set(String(w)); draw(true); }
    function draw(ev) {
      var hh = Math.round(w * ra[1] / ra[0]), n = w * hh, by = n * 3, f = Math.min(1, Math.sqrt(n / (1600 * Math.round(1600 * ra[1] / ra[0]))));
      dim.textContent = w + " × " + hh + " px"; px.textContent = "= " + big(n) + " điểm ảnh (rộng × cao)";
      sz.textContent = "≈ " + size(by) + " chưa nén (3 byte/điểm). Vectơ SVG vẫn khoảng " + kb + " KB.";
      prev.firstChild.style.width = Math.max(10, f * 100) + "%"; prev.firstChild.style.aspectRatio = ra[0] + " / " + ra[1];
      if (ev) { ctx.emit("export", { w: w, h: hh, px: n, bytes: by }); ctx.emit("value", { tool: "export", w: w }); }
    }
    draw();
  }
  T.widget("vecedit", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {}, tools = (p.tools || ["zoom", "layers", "nodes", "textpath", "export"]).filter(function (t) { return LB[t]; }), cur;
    var body = h("div", { class: "ve-body" }), segEl = tools.length > 1 ? V.seg("Công cụ", tools.map(function (t) { return [t, LB[t]]; }), tools[0], function (t) { setTool(t); }) : null;
    host.append(h("div", { class: "thw ve" }, segEl, body));
    var FN = { zoom: zoom, layers: layers, nodes: V.nodes, textpath: V.textpath, export: expo };
    function setTool(t) { cur = t; body.textContent = ""; body.className = "ve-body ve-" + t; FN[t](body, p[t] || {}, { emit: emit }); if (segEl) segEl.set(t); }
    setTool(tools[0]);
    return { destroy: function () { host.textContent = ""; } };
  });
})();
